import { describe, expect, it } from "vitest";
import { YA2027_PERSONAL_RELIEF, YA2027_TAX_BRACKETS, calculateBonus, progressiveTax2027 } from "../bonus2027";

describe("YA 2027 schedule (Budget 2027)", () => {
  it("raises personal relief to RM12,000 and cuts the 19% and 25% bands by a point", () => {
    expect(YA2027_PERSONAL_RELIEF).toBe(12_000);
    const rateAt = (t: number) => YA2027_TAX_BRACKETS.find((b) => b.threshold === t)?.rate;
    expect(rateAt(70_000)).toBe(0.18);
    expect(rateAt(100_000)).toBe(0.24);
    expect(rateAt(150_000)).toBe(0.25);
    expect(rateAt(1_000_000)).toBe(0.3);
  });

  it("charges each band at its own rate", () => {
    expect(progressiveTax2027(50_000)).toBe(1_500);
    expect(progressiveTax2027(100_000)).toBeCloseTo(9_100, 5);
  });
});

describe("calculateBonus", () => {
  it("takes EPF and the extra year's tax off a two-month bonus", () => {
    const r = calculateBonus({ monthlySalary: 5_000, bonus: 10_000, epfRate: 11, otherReliefs: 0 });
    expect(r.bonusEpf).toBe(1_100);
    expect(r.annualTaxWithout).toBe(1_119);
    expect(r.annualTaxWith).toBe(1_901.5);
    expect(r.extraTax).toBe(782.5);
    expect(r.takeHome).toBe(8_117.5);
    expect(r.topRate).toBe(0.11);
    expect(r.bonusMonths).toBe(2);
  });

  it("lands a bigger bonus in the new 18% band", () => {
    const r = calculateBonus({ monthlySalary: 8_000, bonus: 16_000, epfRate: 11, otherReliefs: 0 });
    expect(r.extraTax).toBe(2_880);
    expect(r.takeHome).toBe(11_360);
    expect(r.topRate).toBe(0.18);
  });

  it("charges no tax when income stays under the rebate", () => {
    const r = calculateBonus({ monthlySalary: 3_000, bonus: 3_000, epfRate: 11, otherReliefs: 0 });
    expect(r.extraTax).toBe(0);
    expect(r.takeHome).toBe(2_670);
  });

  it("lowers the extra tax when other reliefs are claimed", () => {
    const base = calculateBonus({ monthlySalary: 8_000, bonus: 16_000, epfRate: 11, otherReliefs: 0 });
    const more = calculateBonus({ monthlySalary: 8_000, bonus: 16_000, epfRate: 11, otherReliefs: 10_000 });
    expect(more.extraTax).toBeLessThan(base.extraTax);
  });
});

describe("Lindung 24 Jam relief on the bonus page", () => {
  it("is not assumed, since the page cannot tell whether the user opted out", () => {
    // RM4,000 salary + RM3,400 bonus: chargeable income stays above RM35,000 without it.
    const r = calculateBonus({ monthlySalary: 4_000, bonus: 3_400, epfRate: 11, otherReliefs: 0 });
    expect(r.extraTax).toBeGreaterThan(400);
  });
});
