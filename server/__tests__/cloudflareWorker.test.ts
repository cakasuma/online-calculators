import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker, { type Env } from "../../worker/index";
import { resetRateLimits } from "../apiCore";
import { createFakeD1 } from "./fakeD1";

// Exercises the real Worker entry (Request -> Response) against real SQLite,
// i.e. what the browser hits at /api/* on Cloudflare.

let env: Env & { DB: ReturnType<typeof createFakeD1> };
const assetsFetch = vi.fn(async () => new Response("asset", { status: 200 }));

const req = (url: string, init: RequestInit & { json?: unknown } = {}) =>
  new Request(`https://hellokalku.cakasuma.workers.dev${url}`, {
    ...init,
    headers: { "content-type": "application/json", "cf-connecting-ip": "9.9.9.9", ...(init.headers ?? {}) },
    body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
  });

beforeEach(() => {
  resetRateLimits();
  env = { DB: createFakeD1(), ASSETS: { fetch: assetsFetch } };
  assetsFetch.mockClear();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

const lead = { email: "reader@example.com", calculator: "salary", intent: "newsletter", source: "salary-tax-tips" };

describe("Cloudflare Worker /api/leads", () => {
  it("stores the sign-up in D1 and returns 201", async () => {
    const res = await worker.fetch(req("/api/leads", { method: "POST", json: { ...lead, utm: { utm_source: "x" } } }), env);
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ ok: true, id: 1 });
    const row = await env.DB.prepare("SELECT email, calculator, intent, utm FROM leads").first<Record<string, unknown>>();
    expect(row).toMatchObject({ email: "reader@example.com", calculator: "salary", intent: "newsletter" });
    expect(JSON.parse(String(row?.utm))).toEqual({ utm_source: "x" });
  });

  it("rejects bad input with 400 and malformed JSON without crashing", async () => {
    expect((await worker.fetch(req("/api/leads", { method: "POST", json: { ...lead, email: "nope" } }), env)).status).toBe(400);
    expect((await worker.fetch(req("/api/leads", { method: "POST", body: "{not json" }), env)).status).toBe(400);
  });

  it("answers GET with 405 and an Allow header", async () => {
    const res = await worker.fetch(req("/api/leads"), env);
    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toBe("POST");
  });

  it("rate-limits by cf-connecting-ip", async () => {
    for (let i = 0; i < 20; i++) await worker.fetch(req("/api/leads", { method: "POST", json: lead }), env);
    expect((await worker.fetch(req("/api/leads", { method: "POST", json: lead }), env)).status).toBe(429);
  });
});

describe("Cloudflare Worker /api/events and /api/salary-percentile", () => {
  it("records an event with 204", async () => {
    const res = await worker.fetch(req("/api/events", { method: "POST", json: { calculator: "salary", event: "calculator_complete", payload: { monthlySalary: 5000 } } }), env);
    expect(res.status).toBe(204);
    expect(await env.DB.prepare("SELECT count(*) AS n FROM calculation_events").first()).toEqual({ n: 1 });
  });

  it("reports unavailable below 20 samples, then percentiles, ignoring junk rows", async () => {
    let res = await worker.fetch(req("/api/salary-percentile"), env);
    expect(await res.json()).toEqual({ available: false });
    expect(res.headers.get("cache-control")).toContain("s-maxage=3600");

    const now = Date.now();
    for (let i = 1; i <= 20; i++) {
      env.DB.exec(`INSERT INTO calculation_events (calculator, event, payload, created_at) VALUES ('salary','calculator_complete','{"monthlySalary": ${i * 1000}}', ${now})`);
    }
    // junk: string salary, wrong event, too old, non-JSON payload
    env.DB.exec(`INSERT INTO calculation_events (calculator, event, payload, created_at) VALUES
      ('salary','calculator_complete','{"monthlySalary": "9999"}', ${now}),
      ('salary','calculator_start','{"monthlySalary": 1}', ${now}),
      ('salary','calculator_complete','{"monthlySalary": 1}', ${now - 400 * 86_400_000}),
      ('salary','calculator_complete','not json', ${now})`);

    res = await worker.fetch(req("/api/salary-percentile"), env);
    const body = (await res.json()) as { available: boolean; sampleSize: number; breakpoints: { p: number; value: number }[] };
    expect(body.available).toBe(true);
    expect(body.sampleSize).toBe(20);
    expect(body.breakpoints.find((b) => b.p === 50)?.value).toBe(10500);
  });
});

describe("Cloudflare Worker routing", () => {
  it("returns JSON 404 for unknown /api paths", async () => {
    const res = await worker.fetch(req("/api/nope"), env);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Not found" });
  });

  it("hands every non-API path to static assets", async () => {
    await worker.fetch(req("/en/salary"), env);
    expect(assetsFetch).toHaveBeenCalledTimes(1);
  });

  it("serves metal prices through the shared handler", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 500 })));
    const res = await worker.fetch(req("/api/metal-prices?currency=MYR"), env);
    expect([200, 500]).toContain(res.status);
    expect(res.headers.get("content-type")).toContain("application/json");
    vi.unstubAllGlobals();
  });
});
