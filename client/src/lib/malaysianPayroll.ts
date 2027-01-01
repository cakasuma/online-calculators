import { CURRENT_TAX_YEAR, INDIVIDUAL_REBATE, progressiveTax, reliefCapsFor, type TaxYear } from "./incomeTax";

export interface SalaryCalculationInputs {
  monthlySalary: number;
  annualBonus: number;
  otherRelief: number;
  epfRate: number;
  workerType: "malaysian" | "foreigner";
  residentStatus: "resident" | "non-resident";
  /**
   * SKBBK / Lindung 24 Jam (0.75% employee deduction). Defaults to true.
   * Voluntary for Malaysian employees since 9 July 2026 (they may opt out);
   * still mandatory for foreign workers, so this flag is ignored for them.
   */
  includeSkbbk?: boolean;
  /**
   * Year of assessment the pay is taxed in. Omitted means the current one
   * (YA 2027), since this page answers "what lands in my account now".
   */
  taxYear?: TaxYear;
}

/** PERKESO contribution wage ceiling (RM / month). */
export const PERKESO_WAGE_CEILING = 6000;
/** SKBBK (Lindung 24 Jam) Phase 1 employee rate, from 1 June 2026. */
export const SKBBK_RATE = 0.0075;
export const SOCSO_EMPLOYEE_RATE = 0.005;
export const SOCSO_EMPLOYER_RATE = 0.0175;
/** Foreign workers: employment injury scheme only, employer-paid (since 1 Oct 2024). */
export const SOCSO_FOREIGN_EMPLOYER_RATE = 0.0125;
export const EIS_RATE = 0.002;
/** Mandatory EPF for foreign workers from October 2025 wages: 2% employee, 2% employer. */
export const FOREIGN_EPF_RATE = 2;

// Upper edge and midpoint of the PERKESO bands below RM200; above that the
// table moves in RM100 steps and contributions use the band midpoint.
const LOW_BANDS: [upper: number, mid: number][] = [
  [30, 15], [50, 40], [70, 60], [100, 85], [140, 120], [200, 170],
];

/** Wage on which PERKESO computes contributions: the midpoint of the wage band. */
export function perkesoWageBase(monthlyWage: number): number {
  if (!(monthlyWage > 0)) return 0;
  const wage = Math.min(monthlyWage, PERKESO_WAGE_CEILING);
  const low = LOW_BANDS.find(([upper]) => wage <= upper);
  if (low) return low[1];
  return Math.ceil(wage / 100) * 100 - 50;
}

const roundUpTo5Sen = (value: number) => Math.ceil(Math.round(value * 1000) / 50) / 20;

export function employeeSocso(monthlyWage: number): number {
  return roundUpTo5Sen(perkesoWageBase(monthlyWage) * SOCSO_EMPLOYEE_RATE);
}

export function employerSocso(monthlyWage: number, foreign = false): number {
  const rate = foreign ? SOCSO_FOREIGN_EMPLOYER_RATE : SOCSO_EMPLOYER_RATE;
  return roundUpTo5Sen(perkesoWageBase(monthlyWage) * rate);
}

export function eisContribution(monthlyWage: number): number {
  return roundUpTo5Sen(perkesoWageBase(monthlyWage) * EIS_RATE);
}

export function skbbkContribution(monthlyWage: number): number {
  if (!(monthlyWage > 0)) return 0;
  return Math.round(Math.min(monthlyWage, PERKESO_WAGE_CEILING) * SKBBK_RATE * 100) / 100;
}

/** Employer EPF rate (%): 13% up to RM5,000, 12% above; foreign workers 2%. */
export function employerEpfRate(monthlySalary: number, workerType: "malaysian" | "foreigner"): number {
  if (workerType === "foreigner") return FOREIGN_EPF_RATE;
  return monthlySalary <= 5000 ? 13 : 12;
}

export function calculateSalary(input: SalaryCalculationInputs) {
  const foreign = input.workerType === "foreigner";
  const annualGross = input.monthlySalary * 12 + input.annualBonus;
  const epfRate = input.epfRate / 100;
  const monthlyEpf = input.monthlySalary * epfRate;
  const bonusEpf = input.annualBonus * epfRate;
  const annualEpf = monthlyEpf * 12 + bonusEpf;

  // Foreign workers pay no employee SOCSO/EIS (employer-only injury cover), but
  // Lindung 24 Jam stays mandatory for them; Malaysians may opt out of it.
  const monthlySocso = foreign ? 0 : employeeSocso(input.monthlySalary);
  const monthlyEis = foreign ? 0 : eisContribution(input.monthlySalary);
  const monthlySkbbk = !foreign && input.includeSkbbk === false ? 0 : skbbkContribution(input.monthlySalary);
  const annualSocso = monthlySocso * 12;
  const annualEis = monthlyEis * 12;

  const taxYear: TaxYear = input.taxYear ?? CURRENT_TAX_YEAR;
  const caps = reliefCapsFor(taxYear);
  const resident = input.residentStatus === "resident";
  const epfRelief = resident ? Math.min(annualEpf, caps.epf) : 0;
  // From YA 2027 Lindung 24 Jam earns its own RM150 on top of the RM350
  // SOCSO/EIS relief (LHDN TP1 2027, item C13); in YA 2026 it earns none.
  const socsoEisRelief = resident
    ? Math.min(annualSocso + annualEis, caps.socsoEis) + Math.min(monthlySkbbk * 12, caps.lindung24)
    : 0;
  const personalRelief = resident ? caps.personal : 0;
  const chargeableIncome = Math.max(
    0,
    annualGross - epfRelief - socsoEisRelief - personalRelief - (resident ? input.otherRelief : 0),
  );
  let annualIncomeTax = resident ? progressiveTax(chargeableIncome, taxYear) : annualGross * 0.3;
  if (resident && chargeableIncome <= INDIVIDUAL_REBATE.threshold) {
    annualIncomeTax = Math.max(0, annualIncomeTax - INDIVIDUAL_REBATE.amount);
  }
  const monthlyTax = annualIncomeTax / 12;

  const monthlyDeductions = monthlyEpf + monthlySocso + monthlyEis + monthlySkbbk + monthlyTax;
  const monthlyNet = input.monthlySalary - monthlyDeductions;

  // Employer side: statutory contributions on top of gross pay (HRD Corp levy excluded).
  const employerEpfPct = employerEpfRate(input.monthlySalary, input.workerType);
  const monthlyEmployerEpf = (input.monthlySalary * employerEpfPct) / 100;
  const annualEmployerEpf = monthlyEmployerEpf * 12 + (input.annualBonus * employerEpfPct) / 100;
  const monthlyEmployerSocso = employerSocso(input.monthlySalary, foreign);
  const monthlyEmployerEis = foreign ? 0 : eisContribution(input.monthlySalary);
  const annualEmployerCost =
    annualGross + annualEmployerEpf + (monthlyEmployerSocso + monthlyEmployerEis) * 12;

  return {
    taxYear,
    annualGross,
    chargeableIncome,
    monthlyEpf,
    monthlySocso,
    monthlyEis,
    monthlySkbbk,
    monthlyTax,
    monthlyDeductions,
    monthlyNet,
    annualIncomeTax,
    annualEpf,
    annualSocso,
    annualEis,
    employerEpfPct,
    monthlyEmployerEpf,
    monthlyEmployerSocso,
    monthlyEmployerEis,
    annualEmployerCost,
    monthlyEmployerCost: annualEmployerCost / 12,
  };
}
