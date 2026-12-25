// Year-end tax relief planner — Malaysia YA 2026.
//
// Answers one question: "if I spend or deposit this before 31 December, how
// much tax do I save?" A relief only counts for the year the money is paid,
// so anything paid on or before 31 December 2026 goes into YA 2026 (filed in
// March to April 2027). It reuses the income tax engine's bands and rebate, so
// both pages always agree on the tax itself.
//
// Limits follow LHDN's YA 2026 relief list as summarised by PwC's 2026/2027
// Malaysian Tax Booklet and SAYS (4 December 2026, from LHDN's own infographic).

import { INDIVIDUAL_REBATE, RELIEF_CAPS, progressiveTax } from "./incomeTax";

/** Domestic tourism relief: entrance fees to tourist attractions and arts or cultural programmes, YA 2026 only. */
export const DOMESTIC_TOURISM_CAP = 1_000;

/** Full medical check-up, disease screening, self-test devices or mental health consultation: a RM1,000 sub-limit inside the RM10,000 medical relief. */
export const MEDICAL_CHECKUP_SUBLIMIT = 1_000;

/** The default for "reliefs you already claim": RM9,000 personal relief plus RM4,000 EPF. */
export const DEFAULT_RELIEFS_ALREADY = RELIEF_CAPS.personal + RELIEF_CAPS.epf;

export type YearEndItemKey =
  | "lifestyle"
  | "sports"
  | "domesticTourism"
  | "medicalCheckup"
  | "prs"
  | "sspn"
  | "evCharging";

export interface YearEndItem {
  key: YearEndItemKey;
  cap: number;
}

/** The reliefs a salaried person can still act on in the last days of the year, in display order. */
export const YEAR_END_ITEMS: readonly YearEndItem[] = [
  { key: "lifestyle", cap: RELIEF_CAPS.lifestyle },
  { key: "sports", cap: RELIEF_CAPS.sports },
  { key: "domesticTourism", cap: DOMESTIC_TOURISM_CAP },
  { key: "medicalCheckup", cap: MEDICAL_CHECKUP_SUBLIMIT },
  { key: "prs", cap: RELIEF_CAPS.prs },
  { key: "sspn", cap: RELIEF_CAPS.sspn },
  { key: "evCharging", cap: RELIEF_CAPS.evCharging },
];

export interface YearEndInputs {
  annualIncome: number;
  /** Reliefs already counted for the year, in RM (personal relief, EPF and so on). */
  reliefsAlready: number;
  /** Extra amount per item you plan to pay before 31 December. Enter only the room left if part is already used. */
  extras: Partial<Record<YearEndItemKey, number>>;
  /** Zakat paid before 31 December: a rebate off the tax itself. */
  zakat: number;
  /**
   * True when you claim spouse relief for a spouse with no income. The RM400
   * rebate then doubles to RM800, as in the income tax engine.
   */
  spouseRebate?: boolean;
}

export interface YearEndLine {
  key: YearEndItemKey;
  entered: number;
  counted: number;
  cap: number;
}

export interface YearEndResult {
  lines: YearEndLine[];
  extraRelief: number;
  chargeableBefore: number;
  chargeableAfter: number;
  taxBefore: number;
  taxAfterReliefs: number;
  zakatRebate: number;
  taxAfter: number;
  /** Tax saved by the extra reliefs alone. */
  savedByReliefs: number;
  /** Tax saved in total, reliefs plus zakat. */
  totalSaved: number;
  /** The top band rate your chargeable income sits in before the extra reliefs, as a fraction. */
  marginalRate: number;
}

const positive = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Tax after the individual rebate, which applies at RM35,000 chargeable income
 * or less: RM400, or RM800 with spouse relief (same rule as calculateIncomeTax).
 */
function taxAfterIndividualRebate(chargeable: number, spouseRebate: boolean): number {
  const tax = progressiveTax(chargeable);
  const amount = INDIVIDUAL_REBATE.amount * (spouseRebate ? 2 : 1);
  const rebate = chargeable <= INDIVIDUAL_REBATE.threshold ? Math.min(amount, tax) : 0;
  return Math.max(0, tax - rebate);
}

/** Rate of the band a chargeable income ends in (0 for the first RM5,000). */
export function marginalRateFor(chargeable: number): number {
  const c = positive(chargeable);
  if (c === 0) return 0;
  // progressiveTax is linear inside a band, so one ringgit tells the band rate.
  return round2((progressiveTax(c) - progressiveTax(Math.max(0, c - 1))) * 100) / 100;
}

export function calculateYearEndSaving(input: YearEndInputs): YearEndResult {
  const income = positive(input.annualIncome);
  const already = positive(input.reliefsAlready);

  const lines: YearEndLine[] = YEAR_END_ITEMS.map(({ key, cap }) => {
    const entered = positive(input.extras[key] ?? 0);
    return { key, entered, counted: Math.min(entered, cap), cap };
  });
  const extraRelief = lines.reduce((sum, line) => sum + line.counted, 0);

  const chargeableBefore = Math.max(0, income - already);
  const chargeableAfter = Math.max(0, chargeableBefore - extraRelief);

  const spouseRebate = input.spouseRebate === true;
  const taxBefore = taxAfterIndividualRebate(chargeableBefore, spouseRebate);
  const taxAfterReliefs = taxAfterIndividualRebate(chargeableAfter, spouseRebate);
  // Zakat cancels tax ringgit for ringgit but never produces a refund.
  const zakatRebate = Math.min(positive(input.zakat), taxAfterReliefs);
  const taxAfter = taxAfterReliefs - zakatRebate;

  return {
    lines,
    extraRelief,
    chargeableBefore,
    chargeableAfter,
    taxBefore: round2(taxBefore),
    taxAfterReliefs: round2(taxAfterReliefs),
    zakatRebate: round2(zakatRebate),
    taxAfter: round2(taxAfter),
    savedByReliefs: round2(taxBefore - taxAfterReliefs),
    totalSaved: round2(taxBefore - taxAfter),
    marginalRate: marginalRateFor(chargeableBefore),
  };
}

/** Whole days left to pay before the end of the tax year, counted in Malaysia time. */
export function daysLeftInTaxYear(now: Date, year = 2026): number {
  // 31 December 23:59:59 in Malaysia (UTC+8) is 15:59:59 UTC.
  const end = Date.UTC(year, 11, 31, 15, 59, 59);
  const ms = end - now.getTime();
  return ms <= 0 ? 0 : Math.ceil(ms / 86_400_000);
}
