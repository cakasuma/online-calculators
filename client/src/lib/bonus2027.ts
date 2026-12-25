// Bonus take-home calculator — Malaysia, bonuses paid in 2027 (YA 2027).
//
// A bonus paid in January 2027 is 2027 income, so it is taxed on the YA 2027
// schedule from Budget 2027, not the YA 2026 one used by the income tax page.
// Budget 2027 raises individual relief from RM9,000 to RM12,000, cuts the
// RM70,001–100,000 band from 19% to 18% and the RM100,001–150,000 band from
// 25% to 24%, and starts the 30% rate above RM1 million instead of RM2 million.
// The Finance Bill 2026 carrying these passed the Dewan Rakyat on
// 30 November 2026 (Rödl & Partner; Malay Mail, 16 October 2026). Check LHDN's
// 2027 PCB schedule once it is published.
//
// The bonus attracts EPF but not SOCSO, EIS or Lindung 24 Jam, which PERKESO
// charges on monthly wages only. The extra tax shown is the difference between
// the year's tax with and without the bonus, which is what the employer's PCB
// on the bonus is meant to collect over the year.

import { INDIVIDUAL_REBATE, RELIEF_CAPS } from "./incomeTax";
import { eisContribution, employeeSocso } from "./malaysianPayroll";

/** Resident progressive bands on chargeable income — Malaysia YA 2027 (Budget 2027). */
export const YA2027_TAX_BRACKETS = [
  { threshold: 0, rate: 0 },
  { threshold: 5_000, rate: 0.01 },
  { threshold: 20_000, rate: 0.03 },
  { threshold: 35_000, rate: 0.06 },
  { threshold: 50_000, rate: 0.11 },
  { threshold: 70_000, rate: 0.18 },
  { threshold: 100_000, rate: 0.24 },
  { threshold: 150_000, rate: 0.25 },
  { threshold: 400_000, rate: 0.26 },
  { threshold: 600_000, rate: 0.28 },
  { threshold: 1_000_000, rate: 0.3 },
] as const;

/** Individual relief from YA 2027 (Budget 2027), up from RM9,000. */
export const YA2027_PERSONAL_RELIEF = 12_000;

export function progressiveTax2027(chargeableIncome: number): number {
  const chargeable = Math.max(0, chargeableIncome);
  let tax = 0;
  for (let i = 0; i < YA2027_TAX_BRACKETS.length; i++) {
    const current = YA2027_TAX_BRACKETS[i];
    const upper = YA2027_TAX_BRACKETS[i + 1]?.threshold ?? Infinity;
    if (chargeable > current.threshold) tax += (Math.min(chargeable, upper) - current.threshold) * current.rate;
  }
  return tax;
}

export interface BonusInputs {
  monthlySalary: number;
  bonus: number;
  /** Employee EPF rate in percent, 11 by default. */
  epfRate: number;
  /** Other reliefs claimed for 2027 beyond personal relief, EPF and SOCSO/EIS (spouse, children, insurance…). */
  otherReliefs: number;
}

export interface BonusResult {
  bonusEpf: number;
  extraTax: number;
  takeHome: number;
  /** Share of the bonus that goes to EPF and tax, in percent. */
  deductedPct: number;
  annualTaxWithout: number;
  annualTaxWith: number;
  /** Top band rate the bonus lands in, as a fraction. */
  topRate: number;
  bonusMonths: number;
}

const positive = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
const round2 = (n: number) => Math.round(n * 100) / 100;

function annualTax(chargeable: number): number {
  const tax = progressiveTax2027(chargeable);
  const rebate = chargeable <= INDIVIDUAL_REBATE.threshold ? Math.min(INDIVIDUAL_REBATE.amount, tax) : 0;
  return tax - rebate;
}

export function calculateBonus(input: BonusInputs): BonusResult {
  const monthly = positive(input.monthlySalary);
  const bonus = positive(input.bonus);
  const rate = Math.min(100, positive(input.epfRate)) / 100;
  const other = positive(input.otherReliefs);

  const salaryYear = monthly * 12;
  const salaryEpf = salaryYear * rate;
  const bonusEpf = round2(bonus * rate);
  const socsoEis = Math.min((employeeSocso(monthly) + eisContribution(monthly)) * 12, RELIEF_CAPS.socsoEis);

  const reliefsWithout = YA2027_PERSONAL_RELIEF + Math.min(salaryEpf, RELIEF_CAPS.epf) + socsoEis + other;
  const reliefsWith = YA2027_PERSONAL_RELIEF + Math.min(salaryEpf + bonusEpf, RELIEF_CAPS.epf) + socsoEis + other;

  const chargeableWithout = Math.max(0, salaryYear - reliefsWithout);
  const chargeableWith = Math.max(0, salaryYear + bonus - reliefsWith);
  const annualTaxWithout = round2(annualTax(chargeableWithout));
  const annualTaxWith = round2(annualTax(chargeableWith));
  const extraTax = round2(Math.max(0, annualTaxWith - annualTaxWithout));
  const takeHome = round2(bonus - bonusEpf - extraTax);

  // The band the last ringgit of the bonus falls in.
  const topRate =
    chargeableWith > 0
      ? Math.round((progressiveTax2027(chargeableWith) - progressiveTax2027(chargeableWith - 1)) * 100) / 100
      : 0;

  return {
    bonusEpf,
    extraTax,
    takeHome,
    deductedPct: bonus > 0 ? round2(((bonusEpf + extraTax) / bonus) * 100) : 0,
    annualTaxWithout,
    annualTaxWith,
    topRate,
    bonusMonths: monthly > 0 ? round2(bonus / monthly) : 0,
  };
}
