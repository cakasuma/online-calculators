// Malaysia resident individual income tax calculation engine — YA 2026 and YA 2027.
//
// YA 2027 (income earned from 1 January 2027) follows Budget 2027 as carried by
// the Finance Bill 2026, passed by the Dewan Rakyat on 30 November 2026 and the
// Dewan Negara by 22 December 2026. Figures were checked on 31 December 2026
// against LHDN's own 2027 PCB specification (individual relief RM12,000, new
// bands) and its Explanatory Notes for Form TP1 2027 (relief limits). Royal
// Assent and gazettal had not been seen at that date, so re-check once the Act
// is gazetted. YA 2026 stays available because it is filed in March to April 2027.
//
// Chargeable income is gross income less reliefs, taxed on progressive bands.
// Rebates then come off the tax itself rather than off income, which is why
// zakat is far more valuable than a relief of the same size: RM1 of zakat
// cancels RM1 of tax, while RM1 of relief only saves your marginal rate.
//
// Every statutory figure is a dated constant with a source note, so a Budget
// change is a one-line edit.
//
// Figures were checked against secondary published summaries (L&Co, money.com.my,
// RinggitCalc) in August 2026; the LHDN portal itself was unreachable at the time.
// Where sources disagreed the more widely supported figure was used and the
// conflict noted inline.

/** Resident progressive bands on chargeable income — Malaysia YA 2026. */
export const TAX_BRACKETS = [
  { threshold: 0, rate: 0 },
  { threshold: 5000, rate: 0.01 },
  { threshold: 20000, rate: 0.03 },
  { threshold: 35000, rate: 0.06 },
  { threshold: 50000, rate: 0.11 },
  { threshold: 70000, rate: 0.19 },
  { threshold: 100000, rate: 0.25 },
  { threshold: 400000, rate: 0.26 },
  { threshold: 600000, rate: 0.28 },
  { threshold: 2000000, rate: 0.3 },
];

/**
 * Resident progressive bands on chargeable income — Malaysia YA 2027.
 * Budget 2027 cuts RM70,001–100,000 from 19% to 18%, adds a 24% band for
 * RM100,001–150,000 and starts the 30% rate above RM1 million instead of RM2 million
 * (LHDN PCB 2027 specification, Table 1).
 */
export const TAX_BRACKETS_2027 = [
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
];

export type TaxYear = 2026 | 2027;
export const TAX_YEARS: readonly TaxYear[] = [2027, 2026];
/** The year a salary earned today is taxed in. */
export const CURRENT_TAX_YEAR: TaxYear = 2027;

/**
 * Maximum relief claimable per category, in RM.
 *
 * EPF and life insurance are deliberately separate entries. They are often
 * quoted together as "RM7,000", but the limits are independent: unused life
 * insurance headroom cannot absorb EPF contributions beyond RM4,000.
 */
export const RELIEF_CAPS = {
  personal: 9_000,
  disabledSelf: 7_000,
  spouse: 4_000,
  /** Additional relief on top of the ordinary spouse relief. */
  disabledSpouse: 6_000,
  medical: 10_000,
  parentsMedical: 8_000,
  supportingEquipment: 6_000,
  lifeInsurance: 3_000,
  /** Raised from RM3,000 to RM4,000 from YA 2025 (Budget 2025). */
  educationMedicalInsurance: 4_000,
  epf: 4_000,
  socsoEis: 350,
  /** Extended from YA 2026 through YA 2030. */
  prs: 3_000,
  /** Raised from RM6,000 for YA 2025–2027. */
  sspn: 8_000,
  educationFees: 7_000,
  lifestyle: 2_500,
  /** Separate from the general lifestyle relief. */
  sports: 1_000,
  childcare: 3_000,
  breastfeeding: 1_000,
  /** Extended to 2027. */
  evCharging: 2_500,
} as const;

/**
 * YA 2027 relief limits (LHDN Explanatory Notes for Form TP1 2027). Only the
 * individual relief changes in amount. Breastfeeding equipment moves inside the
 * RM10,000 medical limit, and Lindung 24 Jam (accidents outside work) gets its
 * own RM150 on top of the RM350 SOCSO/EIS relief.
 */
export const RELIEF_CAPS_2027 = {
  ...RELIEF_CAPS,
  /** Raised from RM9,000 (Budget 2027). */
  personal: 12_000,
  /** Lindung 24 Jam (SKBBK) and similar non-work accident cover, new for YA 2027. */
  lindung24: 150,
} as const;

/** YA 2026 has no separate Lindung 24 Jam relief. */
const LINDUNG24_CAP_2026 = 0;

/** Relief caps for a given year of assessment. */
export function reliefCapsFor(year: TaxYear) {
  return year === 2027 ? RELIEF_CAPS_2027 : { ...RELIEF_CAPS, lindung24: LINDUNG24_CAP_2026 };
}

/** Child relief by tier, in RM per child. */
export const CHILD_RELIEF = {
  under18: 2_000,
  tertiary: 8_000,
  /** Unmarried disabled child, raised from RM6,000 from YA 2025 (Budget 2025). */
  disabled: 8_000,
  /** Disabled child relief plus a further RM8,000 for higher education. */
  disabledTertiary: 16_000,
} as const;

/** Rebate granted when chargeable income falls at or below the threshold. */
export const INDIVIDUAL_REBATE = { threshold: 35_000, amount: 400 } as const;

/** Interest relief cap for a first home, by property price band. */
export const HOUSING_LOAN_INTEREST_CAP = {
  upTo500k: 7_000,
  above500k: 5_000,
} as const;

export type HousingLoanBand = keyof typeof HOUSING_LOAN_INTEREST_CAP;

export interface IncomeTaxInputs {
  /** Year of assessment. Omitted means YA 2026. */
  taxYear?: TaxYear;
  annualIncome: number;

  disabledSelf: boolean;
  spouse: "yes" | "no";
  disabledSpouse: boolean;
  childrenUnder18: number;
  childrenTertiary: number;
  disabledChildren: number;
  disabledChildrenTertiary: number;

  medical: number;
  parentsMedical: number;
  supportingEquipment: number;
  lifeInsurance: number;
  educationMedicalInsurance: number;

  epf: number;
  socsoEis: number;
  /** Lindung 24 Jam (SKBBK) contributions. Relief only from YA 2027. */
  lindung24?: number;
  prs: number;
  sspn: number;
  educationFees: number;

  lifestyle: number;
  sports: number;
  childcare: number;
  breastfeeding: number;
  evCharging: number;
  housingLoanInterest: number;
  housingLoanBand: HousingLoanBand;

  /** Zakat paid — a rebate against tax, not a relief against income. */
  zakat: number;
}

/** One claimed relief, with the cap it was measured against. */
export interface ReliefLine {
  key: string;
  claimed: number;
  cap: number;
}

export interface IncomeTaxResult {
  /** Only the reliefs actually claimed, in display order. */
  reliefLines: ReliefLine[];
  totalReliefs: number;
  chargeableIncome: number;
  taxBeforeRebate: number;
  individualRebate: number;
  zakatRebate: number;
  totalRebate: number;
  taxPayable: number;
  effectiveRate: number;
  monthlyPcb: number;
}

export function bracketsFor(year: TaxYear) {
  return year === 2027 ? TAX_BRACKETS_2027 : TAX_BRACKETS;
}

/** Tax on a chargeable income, charging each band at its own rate. Defaults to YA 2026. */
export function progressiveTax(chargeableIncome: number, year: TaxYear = 2026): number {
  const brackets = bracketsFor(year);
  const chargeable = Math.max(0, chargeableIncome);
  let tax = 0;
  for (let i = 0; i < brackets.length; i++) {
    const current = brackets[i];
    const upper = brackets[i + 1]?.threshold ?? Infinity;
    if (chargeable > current.threshold) {
      tax += (Math.min(chargeable, upper) - current.threshold) * current.rate;
    }
  }
  return tax;
}

const capped = (amount: number, cap: number) => Math.min(Math.max(0, amount), cap);
const count = (value: number) => Math.max(0, Math.floor(value));

export function calculateIncomeTax(input: IncomeTaxInputs): IncomeTaxResult {
  const year: TaxYear = input.taxYear === 2027 ? 2027 : 2026;
  const caps = reliefCapsFor(year);
  const lines: ReliefLine[] = [];
  const add = (key: string, claimed: number, cap: number) => {
    if (claimed > 0) lines.push({ key, claimed, cap });
  };

  add("personal", caps.personal, caps.personal);

  if (input.disabledSelf) {
    add("disabledSelf", caps.disabledSelf, caps.disabledSelf);
  }

  // The disabled-spouse relief is additional to the ordinary spouse relief, so
  // it only applies where a spouse is actually claimed.
  if (input.spouse === "yes") {
    const spouseRelief =
      caps.spouse + (input.disabledSpouse ? caps.disabledSpouse : 0);
    add("spouse", spouseRelief, spouseRelief);
  }

  const childRelief =
    count(input.childrenUnder18) * CHILD_RELIEF.under18 +
    count(input.childrenTertiary) * CHILD_RELIEF.tertiary +
    count(input.disabledChildren) * CHILD_RELIEF.disabled +
    count(input.disabledChildrenTertiary) * CHILD_RELIEF.disabledTertiary;
  add("children", childRelief, childRelief);

  // From YA 2027 breastfeeding equipment sits inside the RM10,000 medical
  // limit, so whatever it uses comes off the medical headroom.
  const breastfeedingClaimed = capped(input.breastfeeding, caps.breastfeeding);
  const medicalCap = year === 2027 ? caps.medical - breastfeedingClaimed : caps.medical;

  const simple: [string, number, number][] = [
    ["medical", input.medical, medicalCap],
    ["parentsMedical", input.parentsMedical, caps.parentsMedical],
    ["supportingEquipment", input.supportingEquipment, caps.supportingEquipment],
    ["lifeInsurance", input.lifeInsurance, caps.lifeInsurance],
    ["educationMedicalInsurance", input.educationMedicalInsurance, caps.educationMedicalInsurance],
    ["epf", input.epf, caps.epf],
    ["socsoEis", input.socsoEis, caps.socsoEis],
    ["prs", input.prs, caps.prs],
    ["sspn", input.sspn, caps.sspn],
    ["educationFees", input.educationFees, caps.educationFees],
    ["lifestyle", input.lifestyle, caps.lifestyle],
    ["sports", input.sports, caps.sports],
    ["childcare", input.childcare, caps.childcare],
    ["breastfeeding", input.breastfeeding, caps.breastfeeding],
    ["lindung24", input.lindung24 ?? 0, caps.lindung24],
    ["evCharging", input.evCharging, caps.evCharging],
  ];
  for (const [key, amount, cap] of simple) {
    add(key, capped(amount, cap), cap);
  }

  const housingCap = HOUSING_LOAN_INTEREST_CAP[input.housingLoanBand] ?? HOUSING_LOAN_INTEREST_CAP.upTo500k;
  add("housingLoanInterest", capped(input.housingLoanInterest, housingCap), housingCap);

  const totalReliefs = lines.reduce((sum, line) => sum + line.claimed, 0);
  const annualIncome = Math.max(0, input.annualIncome);
  const chargeableIncome = Math.max(0, annualIncome - totalReliefs);
  const taxBeforeRebate = progressiveTax(chargeableIncome, year);

  const individualRebate =
    chargeableIncome <= INDIVIDUAL_REBATE.threshold
      ? INDIVIDUAL_REBATE.amount * (input.spouse === "yes" ? 2 : 1)
      : 0;

  // Rebates can only cancel tax — neither produces a refund, so zakat is capped
  // at whatever tax is still standing after the individual rebate.
  const afterIndividual = Math.max(0, taxBeforeRebate - individualRebate);
  const zakatRebate = Math.min(Math.max(0, input.zakat), afterIndividual);
  const taxPayable = Math.max(0, afterIndividual - zakatRebate);

  return {
    reliefLines: lines,
    totalReliefs,
    chargeableIncome,
    taxBeforeRebate,
    individualRebate,
    zakatRebate,
    totalRebate: individualRebate + zakatRebate,
    taxPayable,
    effectiveRate: annualIncome > 0 ? (taxPayable / annualIncome) * 100 : 0,
    monthlyPcb: taxPayable / 12,
  };
}

export const INCOME_TAX_DEFAULTS: IncomeTaxInputs = {
  taxYear: CURRENT_TAX_YEAR,
  annualIncome: 72000,
  disabledSelf: false,
  spouse: "no",
  disabledSpouse: false,
  childrenUnder18: 0,
  childrenTertiary: 0,
  disabledChildren: 0,
  disabledChildrenTertiary: 0,
  medical: 0,
  parentsMedical: 0,
  supportingEquipment: 0,
  lifeInsurance: 0,
  educationMedicalInsurance: 0,
  epf: 4000,
  socsoEis: 0,
  lindung24: 0,
  prs: 0,
  sspn: 0,
  educationFees: 0,
  lifestyle: 2500,
  sports: 0,
  childcare: 0,
  breastfeeding: 0,
  evCharging: 0,
  housingLoanInterest: 0,
  housingLoanBand: "upTo500k",
  zakat: 0,
};
