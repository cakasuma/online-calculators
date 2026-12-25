import { describe, expect, it } from "vitest";
import { t, type TranslationKey } from "../i18n";
import { uniqueByPath, type HistoryEntry } from "../history";
import { CALCULATOR_KEYS } from "../../../../shared/schema";

const entry = (calculator: HistoryEntry["calculator"], url?: string) =>
  ({ calculator, url }) as Pick<HistoryEntry, "calculator" | "url">;

describe("Recently used list", () => {
  it("shows a scenario saved twice only once", () => {
    const list = [
      entry("faraid", "https://hellokalku.com/ms/faraid?est=120000&h=1"),
      entry("faraid", "https://hellokalku.com/en/faraid?est=120000&h=1"),
      entry("salary", "https://hellokalku.com/en/salary?gross=6500"),
    ];
    expect(uniqueByPath(list)).toHaveLength(2);
  });
});

describe("money page sign-ups", () => {
  const pages = ["yearend", "fd", "asb", "bonus", "savings"] as const;

  it("every page is a calculator the leads API accepts", () => {
    for (const page of pages) expect(CALCULATOR_KEYS).toContain(page);
  });

  it("every page has its copy in all three languages", () => {
    for (const page of pages) {
      for (const part of ["title", "desc", "cta"]) {
        for (const locale of ["en", "ms", "id"] as const) {
          expect(t(`seasonal.lead.${page}.${part}` as TranslationKey, locale).length).toBeGreaterThan(3);
        }
      }
    }
  });
});

describe("lead forms promise only what happens", () => {
  const keys: TranslationKey[] = [
    "salary.lead.successDesc",
    "wasiat.lead.consult.successDesc",
    "faraid.lead.consult.successDesc",
    "lead.success.desc",
  ];
  it("no form promises a reply within a set time", () => {
    for (const key of keys) {
      expect(t(key, "en")).not.toMatch(/within (24 hours|1 business day)/i);
      expect(t(key, "ms")).not.toMatch(/dalam (masa 24 jam|1 hari bekerja)/i);
    }
  });
});

describe("Malay copy", () => {
  const indonesianOnly = /\b(Tampilkan|cerdas|Ganti ke mode|Uang|asuransi|bahwa|Perhiasan)\b/;
  const keys: TranslationKey[] = [
    "brand.tagline",
    "a11y.historyToggle",
    "a11y.navToggle",
    "a11y.themeToggle.dark",
    "salary.inputs.otherRelief.hint",
    "zakat.cash.onHand",
    "zakat.hawl.help",
    "zakat.gold.jewelry",
    "zakat.nisab.text",
  ];
  it("uses Malay rather than Indonesian words on the chrome and zakat page", () => {
    for (const key of keys) expect(t(key, "ms")).not.toMatch(indonesianOnly);
  });
});

describe("Malay faraid and wasiat copy", () => {
  const indonesianOnly = /\b(bahwa|karena|Tanggal|pengacara|perencana|bersertifikat|Daftar Periksa|Persentase|KTP|Lanjutkan|kakek|berbeda|sepadan|Kolom|angka)\b/;
  const keys: TranslationKey[] = [
    "faraid.faq.title",
    "faraid.faq.awl.a",
    "faraid.faq.hajb.a",
    "faraid.undistributedNote",
    "faraid.shareResults",
    "tooltip.fullBrothers",
    "tooltip.paternalBrothers",
    "validation.required",
    "validation.positiveNumber",
    "wasiat.disclaimer",
    "wasiat.step3.title",
    "wasiat.form.ic",
    "wasiat.form.date",
    "wasiat.form.bequests.type.percentage",
    "wasiat.lawyer.solicitor",
    "wasiat.next",
  ];
  it("reads as Malay rather than Indonesian", () => {
    for (const key of keys) expect(t(key, "ms")).not.toMatch(indonesianOnly);
  });
});
