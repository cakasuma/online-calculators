import { describe, expect, it } from "vitest";
import {
  ASB_DISTRIBUTIONS,
  ASB_MAX_UNITS,
  LATEST_ASB,
  calculateAsbDistribution,
  minimumsFromPlan,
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

  it("caps months above the 300,000-unit limit", () => {
    const r = calculateAsbDistribution({ monthlyMinimums: flat(400000), senPerUnit: 6 });
    expect(r.cappedMonths).toBe(12);
    expect(r.averageMinimumBalance).toBe(ASB_MAX_UNITS);
    expect(r.netDistribution).toBe(18000);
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
