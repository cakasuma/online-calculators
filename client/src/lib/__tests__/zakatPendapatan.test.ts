import { describe, expect, it } from "vitest";
import {
  ZAKAT_STATES,
  calculateIncomeZakat,
  nisabFromGoldPrice,
  stateById,
  totalDeductions,
} from "../zakatPendapatan";

describe("zakat pendapatan states", () => {
  it("covers all 14 state zakat bodies once each", () => {
    expect(ZAKAT_STATES).toHaveLength(14);
    expect(new Set(ZAKAT_STATES.map((s) => s.id)).size).toBe(14);
  });

  it("only cites https or the body's own pages, with a check date", () => {
    for (const s of ZAKAT_STATES) {
      expect(s.url).toMatch(/^https?:\/\//);
      expect(s.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("keeps published nisab figures in a sane range", () => {
    for (const s of ZAKAT_STATES) {
      if (s.nisab === null) continue;
      expect(s.nisab).toBeGreaterThan(20_000);
      expect(s.nisab).toBeLessThan(80_000);
    }
  });

  it("falls back to Selangor for an unknown state", () => {
    expect(stateById("nowhere").id).toBe("selangor");
    expect(stateById("johor").body).toContain("MAINJ");
  });
});

describe("calculateIncomeZakat", () => {
  it("charges 2.5% of gross income once it reaches the nisab", () => {
    const r = calculateIncomeZakat({ annualIncome: 60_000, method: "gross", deductions: 20_000, nisab: 38_748 });
    expect(r.base).toBe(60_000);
    expect(r.meetsNisab).toBe(true);
    expect(r.yearly).toBe(1_500);
    expect(r.monthly).toBe(125);
  });

  it("deducts allowed needs under the net method", () => {
    const r = calculateIncomeZakat({ annualIncome: 60_000, method: "net", deductions: 20_000, nisab: 38_748 });
    expect(r.base).toBe(40_000);
    expect(r.yearly).toBe(1_000);
  });

  it("owes nothing below the nisab and reports the shortfall", () => {
    const r = calculateIncomeZakat({ annualIncome: 30_000, method: "gross", deductions: 0, nisab: 33_996 });
    expect(r.meetsNisab).toBe(false);
    expect(r.yearly).toBe(0);
    expect(r.shortfall).toBe(3_996);
  });

  it("skips the nisab check when the nisab is unknown", () => {
    const r = calculateIncomeZakat({ annualIncome: 10_000, method: "gross", deductions: 0, nisab: 0 });
    expect(r.meetsNisab).toBe(true);
    expect(r.yearly).toBe(250);
    expect(r.shortfall).toBe(0);
  });

  it("never goes negative when deductions exceed income", () => {
    const r = calculateIncomeZakat({ annualIncome: 10_000, method: "net", deductions: 50_000, nisab: 0 });
    expect(r.base).toBe(0);
    expect(r.yearly).toBe(0);
  });
});

describe("helpers", () => {
  it("works out the nisab as 85 g of gold", () => {
    expect(nisabFromGoldPrice(532.46)).toBe(45_259.1);
    expect(nisabFromGoldPrice(0)).toBe(0);
  });

  it("adds up a Johor household's deductions", () => {
    // Self 9,000 + wife 3,000 + 2 children x 1,000 + EPF 6,600
    expect(
      totalDeductions({ self: 9_000, spouseRate: 3_000, spouses: 1, childRate: 1_000, children: 2, epf: 6_600, parents: 0, other: 0 }),
    ).toBe(20_600);
  });
});
