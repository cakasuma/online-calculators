import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildHeaders, buildRedirects, vercelPatternToCloudflare } from "../../script/cloudflare-assets";

const vercel = JSON.parse(readFileSync(path.resolve(import.meta.dirname, "../../vercel.json"), "utf8"));

describe("vercel.json -> Cloudflare _redirects/_headers", () => {
  it("expands locale alternations and splats", () => {
    expect(vercelPatternToCloudflare("/:locale(en|ms|id)/currency-converter/:pair")).toEqual([
      "/en/currency-converter/:pair",
      "/ms/currency-converter/:pair",
      "/id/currency-converter/:pair",
    ]);
    expect(vercelPatternToCloudflare("/embed/(.*)")).toEqual(["/embed/*"]);
  });

  it("carries every path redirect from vercel.json and skips the host-based www one", () => {
    const out = buildRedirects(vercel);
    expect(out).toContain("/ /en 308\n");
    expect(out).toContain("/salary /en/salary 308\n");
    expect(out).not.toContain("www.");
    const pathRedirects = vercel.redirects
      .filter((r: { has?: unknown[] }) => !r.has?.length)
      .reduce((n: number, r: { source: string }) => n + vercelPatternToCloudflare(r.source).length, 0);
    expect(out.trim().split("\n")).toHaveLength(pathRedirects);
  });

  it("sends Malay and Indonesian guide URLs to the English article", () => {
    const out = buildRedirects(vercel);
    expect(out).toContain("/ms/blog/:slug /en/blog/:slug 308\n");
    expect(out).toContain("/id/blog/:slug /en/blog/:slug 308\n");
  });

  it("carries the noindex and embed headers", () => {
    const out = buildHeaders(vercel);
    expect(out).toContain("/ms/currency-converter/:pair\n  X-Robots-Tag: noindex, follow");
    expect(out).toContain("/embed/*\n  X-Frame-Options: ALLOWALL");
    expect(out).toContain("/embed.js\n  Cache-Control: public, max-age=3600, s-maxage=86400");
  });
});
