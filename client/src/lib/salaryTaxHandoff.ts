import { CURRENT_TAX_YEAR, reliefCapsFor, type TaxYear } from "./incomeTax";

/**
 * Query params the Salary calculator passes to the Income Tax calculator
 * ("See your annual tax"). The tax page prefills a RM2,500 lifestyle claim
 * when none is given, which made the same salary show a different tax on the
 * two pages. Passing `style` explicitly (the salary page's "Other relief",
 * default 0) keeps them in step. From YA 2027 the Lindung 24 Jam deduction
 * earns its own RM150 relief, so it is passed as `l24`.
 */
export function salaryToTaxParams(r: {
  taxYear?: TaxYear;
  annualGross: number;
  annualEpf: number;
  annualSocso: number;
  annualEis: number;
  monthlySkbbk?: number;
}, otherRelief: number): URLSearchParams {
  const year = r.taxYear ?? CURRENT_TAX_YEAR;
  const caps = reliefCapsFor(year);
  // Keep cents: rounding SOCSO/EIS to whole ringgit made the two pages differ by a few sen.
  const cents = (n: number) => String(Math.round(n * 100) / 100);
  const params = new URLSearchParams({
    income: cents(r.annualGross),
    epf: cents(Math.min(r.annualEpf, caps.epf)),
    socso: cents(Math.min(r.annualSocso + r.annualEis, caps.socsoEis)),
    style: cents(Math.min(Math.max(0, otherRelief), caps.lifestyle)),
  });
  const l24 = Math.min((r.monthlySkbbk ?? 0) * 12, caps.lindung24);
  if (l24 > 0) params.set("l24", cents(l24));
  if (year === 2026) params.set("ya", "2026");
  return params;
}
