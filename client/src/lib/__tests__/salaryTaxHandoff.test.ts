import { describe, expect, it } from "vitest";
import { calculateIncomeTax, INCOME_TAX_DEFAULTS, type IncomeTaxInputs } from "../incomeTax";
import { calculateSalary } from "../malaysianPayroll";
import { salaryToTaxParams } from "../salaryTaxHandoff";

const salary = (monthlySalary: number, annualBonus = 0, otherRelief = 0) => ({
  monthlySalary,
  annualBonus,
  workerType: "malaysian" as const,
  residentStatus: "resident" as const,
  epfRate: 11,
  otherRelief,
  includeSkbbk: true,
});

/** What the tax page does on load: defaults overlaid with the URL params. */
function taxInputsFrom(params: URLSearchParams): IncomeTaxInputs {
  return {
    ...INCOME_TAX_DEFAULTS,
    annualIncome: Number(params.get("income")),
    epf: Number(params.get("epf")),
    socsoEis: Number(params.get("socso")),
    lifestyle: Number(params.get("style")),
    lindung24: Number(params.get("l24") ?? 0),
    taxYear: params.get("ya") === "2026" ? 2026 : 2027,
  };
}

describe("Salary → Income Tax hand-off", () => {
  it("shows the same annual tax on both pages for the same salary (RM6,500 example)", () => {
    const s = calculateSalary(salary(6500));
    const t = calculateIncomeTax(taxInputsFrom(salaryToTaxParams(s, 0)));
    expect(s.annualIncomeTax).toBeCloseTo(2765, 2);
    expect(t.taxPayable).toBeCloseTo(s.annualIncomeTax, 2);
  });

  it.each([2500, 4000, 6500, 9000, 15000, 30000])("agrees at RM%i/month with a bonus", (m) => {
    const s = calculateSalary(salary(m, m * 2));
    const t = calculateIncomeTax(taxInputsFrom(salaryToTaxParams(s, 0)));
    expect(t.taxPayable).toBeCloseTo(s.annualIncomeTax, 2);
  });

  it("carries the salary page's other relief across as lifestyle relief", () => {
    const s = calculateSalary(salary(6500, 0, 1800));
    const params = salaryToTaxParams(s, 1800);
    expect(params.get("style")).toBe("1800");
    expect(calculateIncomeTax(taxInputsFrom(params)).taxPayable).toBeCloseTo(s.annualIncomeTax, 2);
  });

  it("always sends style explicitly so the tax page's RM2,500 default is not silently applied", () => {
    const params = salaryToTaxParams(calculateSalary(salary(6500)), 0);
    expect(params.get("style")).toBe("0");
  });

  it("caps style at the lifestyle relief cap and floors negatives at 0", () => {
    const s = calculateSalary(salary(6500));
    expect(salaryToTaxParams(s, 9999).get("style")).toBe("2500");
    expect(salaryToTaxParams(s, -50).get("style")).toBe("0");
  });

  it("documents the gap the old link caused: the page default of RM2,500 gives a lower tax", () => {
    const s = calculateSalary(salary(6500));
    const withDefaultLifestyle = calculateIncomeTax({ ...taxInputsFrom(salaryToTaxParams(s, 0)), lifestyle: 2500 });
    expect(withDefaultLifestyle.taxPayable).toBeCloseTo(2490, 2);
  });
});
