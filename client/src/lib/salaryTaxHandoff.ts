import { RELIEF_CAPS } from "./incomeTax";

/**
 * Query params the Salary calculator passes to the Income Tax calculator
 * ("See your annual tax"). The tax page prefills a RM2,500 lifestyle claim
 * when none is given, which made the same salary show a different tax on the
 * two pages. Passing `style` explicitly (the salary page's "Other relief",
 * default 0) keeps them in step.
 */
export function salaryToTaxParams(r: {
  annualGross: number;
  annualEpf: number;
  annualSocso: number;
  annualEis: number;
}, otherRelief: number): URLSearchParams {
  // Keep cents: rounding SOCSO/EIS to whole ringgit made the two pages differ by a few sen.
  const cents = (n: number) => String(Math.round(n * 100) / 100);
  return new URLSearchParams({
    income: cents(r.annualGross),
    epf: cents(Math.min(r.annualEpf, RELIEF_CAPS.epf)),
    socso: cents(Math.min(r.annualSocso + r.annualEis, RELIEF_CAPS.socsoEis)),
    style: cents(Math.min(Math.max(0, otherRelief), RELIEF_CAPS.lifestyle)),
  });
}
