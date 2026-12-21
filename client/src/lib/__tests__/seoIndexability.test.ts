import { describe, expect, it } from "vitest";
import { routes } from "@/config/seo";
import { calculatorContent } from "@/config/content";
import { isRouteIndexable, MIN_INDEXABLE_WORDS, noindexReason, routeVisibleWordCount } from "@/config/seoIndexability";
import type { Locale } from "@/lib/i18n";

const LOCALES: Locale[] = ["en", "ms", "id"];
const route = (slug: string) => {
  const r = routes.find((x) => x.slug === slug);
  if (!r) throw new Error(`missing route ${slug}`);
  return r;
};

describe("which pages Google may index", () => {
  it("indexes the Malay versions of every calculator and guide page", () => {
    for (const slug of ["normal", "scientific", "faraid", "zakat", "wasiat", "salary", "tax", "epf"]) {
      expect(isRouteIndexable(route(slug), "ms"), slug).toBe(true);
    }
  });

  it("indexes the Indonesian basic and scientific calculators", () => {
    expect(isRouteIndexable(route("normal"), "id")).toBe(true);
    expect(isRouteIndexable(route("scientific"), "id")).toBe(true);
  });

  it("keeps Malaysia-only Islamic finance pages and untranslated legal pages out, with a reason", () => {
    for (const [slug, locale] of [["faraid", "id"], ["zakat", "id"], ["wasiat", "id"], ["privacy", "ms"], ["terms", "id"]] as const) {
      expect(isRouteIndexable(route(slug), locale), `${locale} ${slug}`).toBe(false);
      expect(noindexReason(route(slug), locale)).toBeTruthy();
    }
    expect(isRouteIndexable(route("privacy"), "en")).toBe(true);
  });

  it("leaves no prerendered page hidden by the word-count rule alone", () => {
    for (const r of routes) {
      if (!r.prerender || r.slug.startsWith("fx-")) continue;
      for (const locale of LOCALES) {
        if (noindexReason(r, locale)) continue;
        expect(routeVisibleWordCount(r, locale), `${locale}${r.path}`).toBeGreaterThanOrEqual(MIN_INDEXABLE_WORDS);
      }
    }
  });

  it("writes the newly indexed Malay pages in Malay, not Indonesian", () => {
    // Words that are Indonesian spellings and were in the old Malay copy.
    const indonesianOnly = /\b(standar|kewajiban|pengacara|perusahaan|tersinkron|derajat|konstanta|Bisakah)\b/;
    for (const slug of ["normal", "scientific", "faraid", "zakat", "wasiat"] as const) {
      const ms = calculatorContent[slug]?.ms;
      expect(ms, slug).toBeDefined();
      const text = JSON.stringify(ms);
      expect(text.match(indonesianOnly)?.[0], slug).toBeUndefined();
    }
  });
});
