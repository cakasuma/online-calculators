import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimits } from "../handlers";
import * as leads from "../../api/leads";
import * as events from "../../api/events";
import * as percentile from "../../api/salary-percentile";

// These exercise the real Vercel Function entry points (Web Request → Response),
// i.e. exactly what the browser hits at /api/* in production.

const post = (url: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`https://hellokalku.com${url}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

beforeEach(() => {
  resetRateLimits();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/leads (Vercel Function)", () => {
  const body = { email: "reader@example.com", calculator: "salary", intent: "newsletter", source: "salary-tax-tips" };

  it("saves the sign-up the 'Send me tax-saving tips' form sends", async () => {
    const res = await leads.POST(post("/api/leads", body, { "x-forwarded-for": "1.2.3.4" }));
    expect(res.status).toBe(201);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(await res.json()).toMatchObject({ ok: true });
  });

  it("returns 400 for malformed JSON instead of crashing", async () => {
    const res = await leads.POST(post("/api/leads", "{not json", { "x-forwarded-for": "1.2.3.5" }));
    expect(res.status).toBe(400);
  });

  it("returns 503 on Vercel with no DATABASE_URL, so the form shows an error rather than a false success", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("DATABASE_URL", "");
    const res = await leads.POST(post("/api/leads", body, { "x-forwarded-for": "1.2.3.6" }));
    expect(res.status).toBe(503);
  });

  it("only exposes POST (Vercel answers other methods with 405)", () => {
    expect(Object.keys(leads).sort()).toEqual(["POST"]);
  });
});

describe("POST /api/events (Vercel Function)", () => {
  it("returns 204 with no body", async () => {
    const res = await events.POST(post("/api/events", { calculator: "tax", event: "cta_view" }, { "x-forwarded-for": "2.2.2.2" }));
    expect(res.status).toBe(204);
    expect(await res.text()).toBe("");
  });
});

describe("GET /api/salary-percentile (Vercel Function)", () => {
  it("returns JSON with cache headers", async () => {
    const res = await percentile.GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("s-maxage=3600");
    expect(await res.json()).toEqual({ available: false });
  });
});

describe("deployment config", () => {
  const root = path.resolve(import.meta.dirname, "../..");
  const vercel = JSON.parse(readFileSync(path.join(root, "vercel.json"), "utf8"));

  it("every client-called /api route has a function file in /api", () => {
    const files = readdirSync(path.join(root, "api")).map((f) => f.replace(/\.ts$/, ""));
    for (const route of ["leads", "events", "salary-percentile", "metal-prices"]) {
      expect(files, `/api/${route}`).toContain(route);
    }
  });

  it("the old calculator.amammustofa.com link still forwards to hellokalku.com", () => {
    const rule = vercel.redirects.find((r: { has?: { value: string }[] }) =>
      r.has?.some((h) => h.value === "calculator.amammustofa.com"),
    );
    expect(rule).toMatchObject({
      source: "/:path*",
      destination: "https://hellokalku.com/:path*",
      permanent: true,
    });
    // It must come before the path redirects so "/" goes to hellokalku.com, not /en on the old host.
    expect(vercel.redirects.indexOf(rule)).toBeLessThan(
      vercel.redirects.findIndex((r: { source: string; has?: unknown[] }) => r.source === "/" && !r.has),
    );
  });

  it("the catch-all 404 rewrite does not match /api/*", () => {
    const catchAll = vercel.rewrites.find((r: { destination: string }) => r.destination === "/404");
    // Vercel anchors the source; emulate with ^…$ against the request path.
    const matches = (source: string, p: string) => new RegExp(`^${source}$`).test(p);

    // The pre-fix pattern swallowed API calls — this is why every submit failed.
    const oldSource = "/((?!404$)(?!.*\\.).*)";
    expect(matches(oldSource, "/api/leads")).toBe(true);

    expect(matches(catchAll.source, "/api/leads")).toBe(false);
    expect(matches(catchAll.source, "/api/metal-prices")).toBe(false);
    expect(matches(catchAll.source, "/en/some-missing-page")).toBe(true); // real unknown pages still 404
    expect(matches(catchAll.source, "/apiary")).toBe(true); // only the /api/ prefix is exempt
  });
});
