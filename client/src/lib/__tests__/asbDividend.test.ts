import { describe, expect, it } from "vitest";
import {
  ASB_DISTRIBUTIONS,
  ASB_MAX_UNITS,
  LATEST_ASB,
  calculateAsbDistribution,
  minimumsFromPlan,
  parseMonthlyMinimums,
  serializeMonthlyMinimums,
} from "../asbDividend";

const flat = (v: number) => Array.from({ length: 12 }, () => v);

describe("ASB distributions", () => {
  it("lists 2026 at 6.00 sen as the latest, newest first", () => {
    expect(LATEST_ASB.year).toBe(2026);
    expect(LATEST_ASB.senPerUnit).toBe(6);
    const years = ASB_DISTRIBUTIONS.map((d) => d.year);
    expect(years).toEqual([...years].sort((a, b) => b - a));
    expect(ASB_DISTRIBUTIONS.every((d) => d.source.startsWith("https://"))).toBe(true);
  });
});

describe("calculateAsbDistribution", () => {
  it("pays 6% on a balance held all year", () => {
    const r = calculateAsbDistribution({ monthlyMinimums: flat(10000), senPerUnit: 6 });
    expect(r.averageMinimumBalance).toBe(10000);
    expect(r.grossDistribution).toBe(600);
    expect(r.netDistribution).toBe(600);
    expect(r.zakatDeducted).toBe(0);
    expect(r.effectiveSenPerUnit).toBe(6);
  });

  it("deducts 2.57% zakat for Class B", () => {
    const r = calculateAsbDistribution({ monthlyMinimums: minimumsFromPlan(20000, 500), senPerUnit: 6, classB: true });
    expect(r.averageMinimumBalance).toBe(22750);
    expect(r.grossDistribution).toBe(1365);
    expect(r.zakatDeducted).toBe(35.08);
    expect(r.netDistribution).toBe(1329.92);
  });

  it("counts a mid-June deposit only from July", () => {
    const months = [0, 0, 0, 0, 0, 0, 50000, 50000, 50000, 50000, 50000, 50000];
    const r = calculateAsbDistribution({ monthlyMinimums: months, senPerUnit: 6 });
    expect(r.averageMinimumBalance).toBe(25000);
    expect(r.netDistribution).toBe(1500);
  });

  it("still pays on holdings above the 300,000-unit purchase limit, and flags them", () => {
    const r = calculateAsbDistribution({ monthlyMinimums: flat(320000), senPerUnit: 6 });
    expect(r.monthsAboveLimit).toBe(12);
    expect(r.averageMinimumBalance).toBe(320000);
    expect(r.netDistribution).toBe(19200);
    expect(calculateAsbDistribution({ monthlyMinimums: flat(ASB_MAX_UNITS), senPerUnit: 6 }).monthsAboveLimit).toBe(0);
  });

  it("treats missing, negative and non-numeric months as zero", () => {
    const r = calculateAsbDistribution({ monthlyMinimums: [12000, -5, Number.NaN], senPerUnit: 6 });
    expect(r.averageMinimumBalance).toBe(1000);
    expect(r.netDistribution).toBe(60);
  });

  it("returns zeros for an empty account", () => {
    const r = calculateAsbDistribution({ monthlyMinimums: [], senPerUnit: 6, classB: true });
    expect(r.netDistribution).toBe(0);
    expect(r.effectiveSenPerUnit).toBe(0);
  });
});

describe("minimumsFromPlan", () => {
  it("lifts the minimum one month after each top-up", () => {
    const m = minimumsFromPlan(1000, 100);
    expect(m[0]).toBe(1000);
    expect(m[1]).toBe(1100);
    expect(m[11]).toBe(2100);
    expect(m).toHaveLength(12);
  });
});

describe("monthly minimums in the URL", () => {
  it("round-trips twelve balances, including zero months and sen", () => {
    const months = [0, 0, 1000.5, 2000, 2000, 2000, 2500, 2500, 2500, 3000, 3000, 0];
    const raw = serializeMonthlyMinimums(months);
    expect(raw).toBe("0-0-1000.5-2000-2000-2000-2500-2500-2500-3000-3000-0");
    expect(parseMonthlyMinimums(raw)).toEqual(months);
  });

  it("rejects values that aren't twelve non-negative amounts", () => {
    expect(parseMonthlyMinimums("")).toBeNull();
    expect(parseMonthlyMinimums("1-2-3")).toBeNull();
    expect(parseMonthlyMinimums("a-0-0-0-0-0-0-0-0-0-0-0")).toBeNull();
  });
});
