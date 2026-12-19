import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clientIpFromForwardedFor,
  handleCreateLead,
  handleMetalPrices,
  handleRecordEvent,
  handleSalaryPercentile,
  resetRateLimits,
} from "../handlers";

const validLead = {
  email: "reader@example.com",
  calculator: "salary",
  intent: "newsletter",
  source: "salary-tax-tips",
};

beforeEach(() => {
  resetRateLimits();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("handleCreateLead", () => {
  it("accepts a valid sign-up", async () => {
    const r = await handleCreateLead({ body: validLead, ip: "1.1.1.1", userAgent: "vitest" });
    expect(r.status).toBe(201);
    expect(r.body).toMatchObject({ ok: true });
  });

  it.each([
    ["missing email", { ...validLead, email: undefined }],
    ["bad email", { ...validLead, email: "nope" }],
    ["unknown calculator", { ...validLead, calculator: "bitcoin" }],
    ["unknown intent", { ...validLead, intent: "spam" }],
    ["no body", undefined],
  ])("rejects %s with 400", async (_name, body) => {
    expect((await handleCreateLead({ body, ip: "2.2.2.2" })).status).toBe(400);
  });

  it("rate-limits one IP but not another", async () => {
    for (let i = 0; i < 20; i++) await handleCreateLead({ body: validLead, ip: "3.3.3.3" });
    expect((await handleCreateLead({ body: validLead, ip: "3.3.3.3" })).status).toBe(429);
    expect((await handleCreateLead({ body: validLead, ip: "4.4.4.4" })).status).toBe(201);
  });

  it("refuses (503) on Vercel when no database is configured instead of losing the lead", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("DATABASE_URL", "");
    const r = await handleCreateLead({ body: validLead, ip: "5.5.5.5" });
    expect(r.status).toBe(503);
  });
});

describe("handleRecordEvent", () => {
  it("records a valid event with 204", async () => {
    const r = await handleRecordEvent({ body: { calculator: "salary", event: "calculator_complete" }, ip: "6.6.6.6" });
    expect(r).toEqual({ status: 204 });
  });

  it("rejects an invalid event with 400", async () => {
    expect((await handleRecordEvent({ body: { calculator: "salary" }, ip: "7.7.7.7" })).status).toBe(400);
  });
});

describe("handleSalaryPercentile", () => {
  it("reports unavailable (not an error) when there is too little data, and is cacheable", async () => {
    const r = await handleSalaryPercentile();
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ available: false });
    expect(r.headers?.["Cache-Control"]).toContain("s-maxage=3600");
  });
});

describe("handleMetalPrices", () => {
  const json = (data: unknown) => Promise.resolve({ json: () => Promise.resolve(data) }) as unknown as Promise<Response>;

  it("returns gold and silver per gram in the requested currency", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) =>
        url.includes("goldprice.org")
          ? json({ items: [{ xauPrice: 3110.35, xagPrice: 31.1035 }] })
          : json({ rates: { MYR: 4 } }),
      ),
    );
    const r = await handleMetalPrices("MYR");
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ goldPerGram: 400, silverPerGram: 4, currency: "MYR", source: "GoldPrice.org" });
    vi.unstubAllGlobals();
  });

  it("defaults to MYR and falls back to Yahoo when the primary source fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => {
        if (url.includes("goldprice.org")) return Promise.reject(new Error("down"));
        if (url.includes("SI%3DF")) return json({ chart: { result: [{ meta: { regularMarketPrice: 31.1035 } }] } });
        if (url.includes("GC%3DF")) return json({ chart: { result: [{ meta: { regularMarketPrice: 3110.35 } }] } });
        return json({ rates: { MYR: 4 } });
      }),
    );
    const r = await handleMetalPrices(null);
    expect(r.body).toMatchObject({ goldPerGram: 400, currency: "MYR", source: "Yahoo Finance" });
    vi.unstubAllGlobals();
  });

  it("returns 500 when no source works", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("offline"))));
    expect((await handleMetalPrices("MYR")).status).toBe(500);
    vi.unstubAllGlobals();
  });
});

describe("clientIpFromForwardedFor", () => {
  it("uses the first hop", () => {
    expect(clientIpFromForwardedFor("9.9.9.9, 10.0.0.1")).toBe("9.9.9.9");
    expect(clientIpFromForwardedFor(["8.8.8.8"])).toBe("8.8.8.8");
    expect(clientIpFromForwardedFor(null)).toBeUndefined();
  });
});
