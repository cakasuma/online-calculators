import { describe, expect, it } from "vitest";
import {
  DEFAULT_RELIEFS_ALREADY,
  DOMESTIC_TOURISM_CAP,
  YEAR_END_ITEMS,
  calculateYearEndSaving,
  daysLeftInTaxYear,
  marginalRateFor,
} from "../yearEndRelief";
import { RELIEF_CAPS } from "../incomeTax";

const base = { annualIncome: 72_000, reliefsAlready: DEFAULT_RELIEFS_ALREADY, extras: {}, zakat: 0 };

describe("year-end relief limits", () => {
  it("uses the YA 2026 caps from the income tax engine, plus RM1,000 domestic tourism", () => {
    const caps = Object.fromEntries(YEAR_END_ITEMS.map((i) => [i.key, i.cap]));
    expect(caps).toEqual({
      lifestyle: 2_500,
      sports: 1_000,
      domesticTourism: 1_000,
      medicalCheckup: 1_000,
      prs: 3_000,
      sspn: 8_000,
      evCharging: 2_500,
    });
    expect(caps.lifestyle).toBe(RELIEF_CAPS.lifestyle);
    expect(DOMESTIC_TOURISM_CAP).toBe(1_000);
    expect(DEFAULT_RELIEFS_ALREADY).toBe(13_000);
  });
});

describe("calculateYearEndSaving", () => {
  it("saves nothing when nothing extra is spent", () => {
    const r = calculateYearEndSaving(base);
    expect(r.chargeableBefore).toBe(59_000);
    expect(r.taxBefore).toBe(2_490);
    expect(r.totalSaved).toBe(0);
    expect(r.marginalRate).toBe(0.11);
  });

  it("saves the 11% band on lifestyle and sports spending at RM72,000", () => {
    const r = calculateYearEndSaving({ ...base, extras: { lifestyle: 2_500, sports: 1_000 } });
    expect(r.extraRelief).toBe(3_500);
    expect(r.chargeableAfter).toBe(55_500);
    expect(r.taxAfter).toBe(2_105);
    expect(r.savedByReliefs).toBe(385);
  });

  it("adds PRS and zakat, with zakat cutting tax ringgit for ringgit", () => {
    const r = calculateYearEndSaving({ ...base, extras: { lifestyle: 2_500, sports: 1_000, prs: 3_000 }, zakat: 500 });
    expect(r.taxAfterReliefs).toBe(1_775);
    expect(r.savedByReliefs).toBe(715);
    expect(r.zakatRebate).toBe(500);
    expect(r.totalSaved).toBe(1_215);
  });

  it("counts each item only up to its cap", () => {
    const r = calculateYearEndSaving({ ...base, extras: { lifestyle: 4_000, sspn: 10_000 } });
    const lifestyle = r.lines.find((l) => l.key === "lifestyle")!;
    expect(lifestyle.entered).toBe(4_000);
    expect(lifestyle.counted).toBe(2_500);
    expect(r.extraRelief).toBe(10_500);
  });

  it("keeps the RM400 individual rebate for chargeable income at RM35,000 or less", () => {
    const r = calculateYearEndSaving({ ...base, annualIncome: 45_000, extras: { lifestyle: 2_500 } });
    expect(r.taxBefore).toBe(110);
    expect(r.taxAfter).toBe(35);
    expect(r.savedByReliefs).toBe(75);
  });

  it("doubles the rebate to RM800 with spouse relief, matching the income tax engine", () => {
    // RM53,000 income, RM17,000 reliefs (personal, EPF, spouse), RM1,000 lifestyle.
    const input = { annualIncome: 53_000, reliefsAlready: 17_000, extras: { lifestyle: 1_000 }, zakat: 0 };
    const single = calculateYearEndSaving(input);
    expect(single.taxBefore).toBe(660);
    expect(single.taxAfter).toBe(200);
    const withSpouse = calculateYearEndSaving({ ...input, spouseRebate: true });
    expect(withSpouse.taxBefore).toBe(660);
    expect(withSpouse.taxAfter).toBe(0);
    expect(withSpouse.totalSaved).toBe(660);
  });

  it("never refunds zakat beyond the tax due", () => {
    const r = calculateYearEndSaving({ ...base, annualIncome: 30_000, zakat: 1_000 });
    expect(r.taxBefore).toBe(0);
    expect(r.zakatRebate).toBe(0);
    expect(r.totalSaved).toBe(0);
  });
});

describe("marginalRateFor", () => {
  it("returns the band a chargeable income ends in", () => {
    expect(marginalRateFor(4_000)).toBe(0);
    expect(marginalRateFor(30_000)).toBe(0.03);
    expect(marginalRateFor(80_000)).toBe(0.19);
  });
});

describe("daysLeftInTaxYear", () => {
  it("counts down to 31 December in Malaysia time", () => {
    expect(daysLeftInTaxYear(new Date("2026-12-25T01:00:00Z"))).toBe(7);
    expect(daysLeftInTaxYear(new Date("2026-12-31T15:00:00Z"))).toBe(1);
    expect(daysLeftInTaxYear(new Date("2026-12-31T16:00:00Z"))).toBe(0);
  });
});
