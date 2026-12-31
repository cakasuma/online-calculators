import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { routes, SITE_ORIGIN, canonicalUrl } from "@/config/seo";
import { blogArticles } from "@/config/blog";
import { isRouteIndexable } from "@/config/seoIndexability";
import type { Locale } from "@/lib/i18n";

const LOCALES: Locale[] = ["en", "ms", "id"];

// The committed fallback sitemap (client/public/sitemap.xml) must list exactly
// the pages Google may index. When it drifted, it still listed ~140 currency
// pair pages that send noindex, which Search Console reports as an error.
// Fix a failure here with: npx tsx script/generate-sitemap.ts
describe("committed fallback sitemap", () => {
  const xml = fs.readFileSync(path.resolve(__dirname, "../../../public/sitemap.xml"), "utf8");
  const listed = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();

  const expected = [
    ...routes
      .filter((route) => route.prerender)
      .flatMap((route) => LOCALES.filter((locale) => isRouteIndexable(route, locale)).map((locale) => canonicalUrl(locale, route.path))),
    ...blogArticles.map((article) => `${SITE_ORIGIN}/en/blog/${article.slug}`),
  ].sort();

  it("lists every indexable page and nothing that sends noindex", () => {
    expect(listed).toEqual(expected);
  });

  it("never lists a currency pair page", () => {
    expect(listed.some((url) => /\/currency-converter\/.+/.test(url))).toBe(false);
  });
});
