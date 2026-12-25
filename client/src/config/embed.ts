// Embeddable calculators for property agents, financial planners and takaful
// agents. A partner pastes the snippet from /for-agents on their own site; the
// script at /embed.js turns it into an iframe that loads /embed/<widget>.
//
// Everyone gets the free version, which always links back to HelloKalku (the
// backlink is what HelloKalku gets in return). A paying partner (RM49 a month)
// is listed in EMBED_PARTNERS by their ref code: their name shows on the
// calculator and visitors get a WhatsApp button that sends the partner the
// numbers they just worked out. There is no payment code here on purpose:
// partners are added by hand once they have paid.

import type { Locale } from "@/lib/i18n";
import { SITE_ORIGIN } from "./seo";

export type EmbedWidget = "home-loan" | "asb";
export type EmbedLocale = Extract<Locale, "en" | "ms">;

export const EMBED_WIDGETS: Record<EmbedWidget, {
  /** Calculator key used for analytics events and leads. */
  calculator: "housing" | "asb";
  /** Full calculator page the "powered by" link points to (no locale prefix). */
  fullPath: string;
  title: Record<EmbedLocale, string>;
  /** Text of the plain link the snippet carries, so the host page credits HelloKalku. */
  linkText: Record<EmbedLocale, string>;
}> = {
  "home-loan": {
    calculator: "housing",
    fullPath: "/housing-loan",
    title: { en: "Home loan calculator", ms: "Kalkulator pinjaman rumah" },
    linkText: { en: "Home loan calculator by HelloKalku", ms: "Kalkulator pinjaman rumah oleh HelloKalku" },
  },
  asb: {
    calculator: "asb",
    fullPath: "/asb-dividend",
    title: { en: "ASB dividend calculator", ms: "Kalkulator dividen ASB" },
    linkText: { en: "ASB dividend calculator by HelloKalku", ms: "Kalkulator dividen ASB oleh HelloKalku" },
  },
};

export const EMBED_WIDGET_KEYS = Object.keys(EMBED_WIDGETS) as EmbedWidget[];

export function isEmbedWidget(value: unknown): value is EmbedWidget {
  return typeof value === "string" && (EMBED_WIDGET_KEYS as string[]).includes(value);
}

export interface EmbedPartner {
  /** Shown on the calculator, e.g. "Aina Rahman, REN 12345". */
  name: string;
  /** Business WhatsApp number in international form, digits only, e.g. "60123456789". */
  whatsapp?: string;
}

/**
 * Paying partners by ref code. Add a partner here only after they have paid
 * and agreed to have their name and business WhatsApp number shown.
 */
export const EMBED_PARTNERS: Record<string, EmbedPartner> = {};

/**
 * Shown on /for-agents so agents can see the partner version. It has no
 * number on purpose: the button is drawn but goes nowhere.
 */
export const DEMO_PARTNER: Record<EmbedLocale, EmbedPartner> = {
  en: { name: "Sample Agent" },
  ms: { name: "Ejen Contoh" },
};

/** A ref code is 2–40 letters, digits or dashes; anything else is dropped. */
export function sanitizeRef(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const ref = raw.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9-]{1,39}$/.test(ref) ? ref : undefined;
}

export function embedLocale(raw: unknown): EmbedLocale {
  return raw === "en" ? "en" : "ms";
}

export function partnerFor(ref: string | undefined, partners: Record<string, EmbedPartner> = EMBED_PARTNERS): EmbedPartner | undefined {
  return ref ? partners[ref] : undefined;
}

/** Digits only, 8–15 long (E.164 without the plus), or undefined. */
export function sanitizeWhatsapp(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : undefined;
}

export function whatsappUrl(number: string, text: string): string | undefined {
  const digits = sanitizeWhatsapp(number);
  if (!digits) return undefined;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function embedFrameUrl(widget: EmbedWidget, opts: { ref?: string; lang?: EmbedLocale } = {}): string {
  const params = new URLSearchParams();
  const ref = sanitizeRef(opts.ref);
  if (ref) params.set("ref", ref);
  params.set("lang", opts.lang ?? "ms");
  return `${SITE_ORIGIN}/embed/${widget}?${params.toString()}`;
}

/** The full calculator page, tagged so visits from embeds show up in analytics. */
export function poweredByUrl(widget: EmbedWidget, lang: EmbedLocale, ref?: string): string {
  const params = new URLSearchParams({ utm_source: "embed", utm_medium: "widget", utm_campaign: widget });
  const safeRef = sanitizeRef(ref);
  if (safeRef) params.set("utm_content", safeRef);
  return `${SITE_ORIGIN}/${lang}${EMBED_WIDGETS[widget].fullPath}?${params.toString()}`;
}

/**
 * The two lines a partner pastes into their page. The link inside the div is
 * what search engines see; embed.js puts the calculator above it.
 */
export function embedSnippet(widget: EmbedWidget, opts: { ref?: string; lang?: EmbedLocale } = {}): string {
  const lang = opts.lang ?? "ms";
  const ref = sanitizeRef(opts.ref);
  const attrs = [`data-hellokalku="${widget}"`, `data-lang="${lang}"`];
  if (ref) attrs.push(`data-ref="${ref}"`);
  const link = `<a href="${SITE_ORIGIN}/${lang}${EMBED_WIDGETS[widget].fullPath}">${EMBED_WIDGETS[widget].linkText[lang]}</a>`;
  return `<div ${attrs.join(" ")}>${link}</div>\n<script src="${SITE_ORIGIN}/embed.js" async></script>`;
}
