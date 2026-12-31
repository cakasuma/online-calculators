import type { Locale } from "../lib/i18n";
import type { RouteSeoEntry, RouteSlug } from "./seo";
import { blogArticles } from "./blog";
import { calculatorContent } from "./content";
import { companyPages, privacySections, termsSections } from "./legal";
import { tools } from "./tools";
import { forAgentsCopy, forAgentsText } from "./forAgents";

export const MIN_INDEXABLE_WORDS = 300;

/**
 * Pages kept out of Google's index on purpose, whatever their word count.
 * Each entry says why, so a later change doesn't unhide them by accident.
 */
export const NOINDEX_REASONS: Partial<Record<RouteSlug, Partial<Record<Locale, string>>>> = {
  faraid: {
    id: "Follows Malaysian Syariah court practice; Indonesia applies the Kompilasi Hukum Islam, so ranking it for Indonesian searchers would mislead them.",
  },
  zakat: {
    id: "Uses the ringgit nisab of Malaysian state zakat bodies; Indonesian zakat follows BAZNAS rules in rupiah.",
  },
  wasiat: {
    id: "Covers Malaysian wasiat enactments and trust companies, which don't apply in Indonesia.",
  },
  asb: {
    id: "ASB is open only to Malaysian Bumiputera investors, so an Indonesian page has no audience to rank for.",
  },
  yearend: {
    id: "Covers Malaysian LHDN reliefs for YA 2026; Indonesian taxpayers follow DJP rules, so the page has no Indonesian audience.",
  },
  zakatincome: {
    id: "Covers Malaysian state zakat bodies and their ringgit nisab; Indonesian zakat penghasilan follows BAZNAS rules, so the page has no Indonesian audience.",
  },
  bonus: {
    id: "Uses Malaysian EPF and LHDN YA 2027 rates; Indonesian bonuses (THR) follow different rules, so the page has no Indonesian audience.",
  },
  savings: {
    id: "Its return presets are Malaysian FD board rates and ASB, which Indonesian savers can't use; the page has no Indonesian long-form copy.",
  },
  agents: {
    id: "Sells calculators for Malaysian property and takaful agents; the Indonesian URL would only repeat the English copy.",
  },
  privacy: {
    ms: "The policy text is English only, so this URL duplicates /en/privacy.",
    id: "The policy text is English only, so this URL duplicates /en/privacy.",
  },
  terms: {
    ms: "The terms text is English only, so this URL duplicates /en/terms.",
    id: "The terms text is English only, so this URL duplicates /en/terms.",
  },
};

export function noindexReason(route: RouteSeoEntry, locale: Locale): string | undefined {
  return NOINDEX_REASONS[route.slug]?.[locale];
}

function words(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function commonLinkText(): string {
  return [
    "Free calculators",
    ...tools.map((tool) => tool.name),
    "Guides",
    ...blogArticles.map((article) => article.title),
    "About HelloKalku Contact Privacy policy Terms of use",
    "English Bahasa Malaysia Bahasa Indonesia",
    "Site operator amammustofa.com",
  ].join(" ");
}

export function routeVisibleWordCount(route: RouteSeoEntry, locale: Locale): number {
  const copy = route.copy[locale] ?? route.copy.en;
  const common = commonLinkText();

  if (route.slug === "home") {
    return words([
      copy.heading,
      copy.tagline,
      "HelloKalku provides free, private tools for practical decisions and learning in Malaysia.",
      ...tools.flatMap((tool) => [tool.name, tool.description]),
      ...blogArticles.flatMap((article) => [article.title, article.description]),
      common,
    ].join(" "));
  }
  if (route.slug === "blog") {
    return words([
      copy.heading,
      copy.tagline,
      ...blogArticles.flatMap((article) => [article.title, article.description]),
      common,
    ].join(" "));
  }
  if (route.slug === "privacy" || route.slug === "terms") {
    const sections = route.slug === "privacy" ? privacySections : termsSections;
    const intro = route.slug === "privacy"
      ? "HelloKalku is committed to protecting your privacy. We do not store your calculator inputs with your identity, use anonymous analytics, and may show Google AdSense ads."
      : "Please read these Terms of Use carefully before using HelloKalku. By using this site you agree to these terms.";
    return words([route.slug, intro, ...sections.flatMap((section) => [section.heading, section.body]), common].join(" "));
  }
  if (route.slug === "agents") {
    return words([...forAgentsText(forAgentsCopy[locale]), common].join(" "));
  }
  if (route.slug === "about" || route.slug === "contact") {
    return words([
      companyPages[route.slug][locale].title,
      ...companyPages[route.slug][locale].paragraphs,
      "amammustofa.com",
      common,
    ].join(" "));
  }

  const content = calculatorContent[route.slug]?.[locale];
  if (!content) return words([copy.heading, copy.tagline, common].join(" "));
  return words([
    copy.heading,
    copy.tagline,
    content.intro,
    content.howItWorks.heading,
    ...content.howItWorks.paragraphs,
    content.formula?.heading,
    ...(content.formula?.paragraphs ?? []),
    content.rateTable?.heading,
    content.rateTable?.caption,
    ...(content.rateTable?.columns ?? []),
    ...(content.rateTable?.rows.flat() ?? []),
    content.rateTable?.note,
    content.examples?.length ? "Worked examples Result" : "",
    ...(content.examples?.flatMap((example) => [example.title, ...example.given, example.result]) ?? []),
    content.faq.length ? "Frequently asked questions" : "",
    ...content.faq.flatMap((item) => [item.question, item.answer]),
    common,
  ].filter(Boolean).join(" "));
}

export function isRouteIndexable(route: RouteSeoEntry, locale: Locale): boolean {
  // Currency pair pages are thin and auto-generated: keep them reachable but out of the index.
  if (route.slug.startsWith("fx-")) return false;
  if (noindexReason(route, locale)) return false;
  return routeVisibleWordCount(route, locale) >= MIN_INDEXABLE_WORDS;
}
