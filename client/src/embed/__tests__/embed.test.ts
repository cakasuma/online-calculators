import { describe, expect, it } from "vitest";
import {
  embedFrameUrl,
  embedSnippet,
  partnerFor,
  poweredByUrl,
  sanitizeRef,
  sanitizeWhatsapp,
  whatsappUrl,
  embedLocale,
  isEmbedWidget,
} from "@/config/embed";
import {
  asbEmbed,
  homeLoanEmbed,
  homeLoanWhatsappText,
  HOME_LOAN_EMBED_DEFAULTS,
  EMBED_DSR_GUIDE,
} from "../embedMath";
import { calculateHousingLoan, HOUSING_LOAN_DEFAULTS } from "@/lib/housingLoan";

describe("embed config", () => {
  it("accepts only short lowercase ref codes", () => {
    expect(sanitizeRef("Aina-REN123")).toBe("aina-ren123");
    expect(sanitizeRef("a")).toBeUndefined();
    expect(sanitizeRef("bad ref")).toBeUndefined();
    expect(sanitizeRef("<script>")).toBeUndefined();
    expect(sanitizeRef("x".repeat(41))).toBeUndefined();
    expect(sanitizeRef(undefined)).toBeUndefined();
  });

  it("defaults the language to Malay", () => {
    expect(embedLocale("en")).toBe("en");
    expect(embedLocale("id")).toBe("ms");
    expect(embedLocale(null)).toBe("ms");
  });

  it("knows its widgets", () => {
    expect(isEmbedWidget("home-loan")).toBe(true);
    expect(isEmbedWidget("asb")).toBe(true);
    expect(isEmbedWidget("salary")).toBe(false);
  });

  it("builds the frame and powered-by links", () => {
    expect(embedFrameUrl("home-loan", { ref: "aina", lang: "en" })).toBe("https://hellokalku.com/embed/home-loan?ref=aina&lang=en");
    expect(embedFrameUrl("asb")).toBe("https://hellokalku.com/embed/asb?lang=ms");
    expect(poweredByUrl("home-loan", "ms", "aina")).toBe(
      "https://hellokalku.com/ms/housing-loan?utm_source=embed&utm_medium=widget&utm_campaign=home-loan&utm_content=aina",
    );
  });

  it("writes a two-line snippet with the ref only when it is valid", () => {
    expect(embedSnippet("home-loan", { ref: "aina" })).toBe(
      '<div data-hellokalku="home-loan" data-lang="ms" data-ref="aina"><a href="https://hellokalku.com/ms/housing-loan">Kalkulator pinjaman rumah oleh HelloKalku</a></div>\n<script src="https://hellokalku.com/embed.js" async></script>',
    );
    expect(embedSnippet("asb", { ref: "no good", lang: "en" })).not.toContain("data-ref");
  });

  it("looks up paying partners by ref", () => {
    const partners = { aina: { name: "Aina", whatsapp: "60123456789" } };
    expect(partnerFor("aina", partners)?.name).toBe("Aina");
    expect(partnerFor("other", partners)).toBeUndefined();
    expect(partnerFor(undefined, partners)).toBeUndefined();
  });

  it("cleans WhatsApp numbers", () => {
    expect(sanitizeWhatsapp("+60 12-345 6789")).toBe("60123456789");
    expect(sanitizeWhatsapp("123")).toBeUndefined();
    expect(whatsappUrl("+60123456789", "Hai & hello")).toBe("https://wa.me/60123456789?text=Hai%20%26%20hello");
    expect(whatsappUrl("abc", "x")).toBeUndefined();
  });
});

describe("home loan embed", () => {
  it("matches the full housing loan engine", () => {
    const r = homeLoanEmbed(HOME_LOAN_EMBED_DEFAULTS);
    const full = calculateHousingLoan({ ...HOUSING_LOAN_DEFAULTS, price: 500_000, marginPct: 90, rate: 4, tenureYears: 35 });
    expect(r.monthly).toBeCloseTo(full.monthlyInstallment, 6);
    expect(r.loanAmount).toBe(450_000);
    expect(r.downPayment).toBe(50_000);
    expect(r.upfrontCash).toBeCloseTo(full.netCashRequired, 6);
    expect(r.incomeNeeded).toBeCloseTo(full.monthlyInstallment / EMBED_DSR_GUIDE, 6);
    // RM450,000 at 4% over 35 years is about RM1,992 a month.
    expect(Math.round(r.monthly)).toBe(1992);
  });

  it("drops stamp duty for a first home up to RM500,000", () => {
    const notFirst = homeLoanEmbed({ ...HOME_LOAN_EMBED_DEFAULTS, firstHome: false });
    const first = homeLoanEmbed({ ...HOME_LOAN_EMBED_DEFAULTS, firstHome: true });
    expect(first.firstHomeExempt).toBe(true);
    expect(first.upfrontCash).toBeLessThan(notFirst.upfrontCash);
    expect(first.monthly).toBeCloseTo(notFirst.monthly, 6);
  });

  it("writes the WhatsApp message with the visitor's numbers", () => {
    const r = homeLoanEmbed(HOME_LOAN_EMBED_DEFAULTS);
    expect(homeLoanWhatsappText(HOME_LOAN_EMBED_DEFAULTS, r, "ms")).toContain("RM500,000");
    expect(homeLoanWhatsappText(HOME_LOAN_EMBED_DEFAULTS, r, "en")).toContain("RM1,992 a month");
  });
});

describe("ASB embed", () => {
  it("pays on the average monthly minimum balance", () => {
    // Minimums run 10,000, 10,500 … 15,500: average 12,750, 6 sen → RM765.
    const r = asbEmbed({ opening: 10_000, monthlyTopUp: 500, senPerUnit: 6 });
    expect(r.averageBalance).toBe(12_750);
    expect(r.yearly).toBe(765);
    expect(r.perMonth).toBe(63.75);
    expect(r.endBalance).toBe(16_000);
  });
});

describe("embed location", () => {
  it("reads the widget, ref, language and demo flag", async () => {
    const { parseEmbedLocation } = await import("../EmbedApp");
    expect(parseEmbedLocation("/embed/home-loan", "?ref=Aina&lang=en")).toEqual({ widget: "home-loan", ref: "aina", lang: "en", demo: false });
    expect(parseEmbedLocation("/embed/asb/", "?demo=partner")).toEqual({ widget: "asb", ref: undefined, lang: "ms", demo: true });
    expect(parseEmbedLocation("/embed/salary", "")).toMatchObject({ widget: undefined });
  });
});
