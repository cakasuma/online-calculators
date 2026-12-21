// Amanah Saham Bumiputera (ASB) income distribution maths.
//
// ASB units are fixed at RM1, so a distribution of X sen per unit pays X% a
// year. ASNB pays it on the AVERAGE OF THE 12 MONTHLY MINIMUM BALANCES in the
// financial year (1 Jan to 31 Dec): the lowest balance in each month, added up
// and divided by 12. Money added during a month only counts from the next
// month, and a withdrawal lowers that month's minimum. The distribution is
// credited as new units on 1 January.

export interface AsbDistribution {
  /** Financial year the distribution is for. */
  year: number;
  /** Total distribution in sen per unit (dividend + bonus). */
  senPerUnit: number;
  /** Date ASNB announced it (ISO), where the source dates it. */
  announced?: string;
  source: string;
}

/** Newest first. Each figure checked against the source on 21 Dec 2026. */
export const ASB_DISTRIBUTIONS: AsbDistribution[] = [
  {
    year: 2026,
    senPerUnit: 6.0,
    announced: "2026-12-17",
    source: "https://www.thestar.com.my/business/business-news/2026/12/17/amanah-saham-bumiputera-declares-income-distribution-of-6-sen-per-unit",
  },
  {
    year: 2025,
    senPerUnit: 5.75,
    announced: "2025-12-19",
    source: "https://www.thestar.com.my/business/business-news/2025/12/19/amanah-saham-nasional-declares-575-senunit-dividend-for-asb-fund",
  },
  {
    year: 2024,
    senPerUnit: 5.75,
    source: "https://says.com/my/seismik/pnb-umum-dividen-asb-5-75-sen-seunit-untuk-tahun-2024-tertinggi-dalam-lima-tahun",
  },
];

export const LATEST_ASB = ASB_DISTRIBUTIONS[0];

/** Class B (zakat al-mustaghallat) deducts 2.57% of the distribution for zakat. */
export const ASB_CLASS_B_ZAKAT_RATE = 0.0257;
/** Maximum ASB holding per person, in units (RM). */
export const ASB_MAX_UNITS = 300_000;

export interface AsbInputs {
  /** Lowest balance in each month, January to December. Missing months count as 0. */
  monthlyMinimums: number[];
  senPerUnit: number;
  /** Class B unitholders have zakat deducted from the distribution. */
  classB?: boolean;
}

export interface AsbResult {
  averageMinimumBalance: number;
  /** Months whose minimum was above the 300,000-unit limit and were capped. */
  cappedMonths: number;
  grossDistribution: number;
  zakatDeducted: number;
  netDistribution: number;
  /** Net distribution as sen per unit on the average balance. */
  effectiveSenPerUnit: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function calculateAsbDistribution(input: AsbInputs): AsbResult {
  const months = Array.from({ length: 12 }, (_, i) => {
    const v = input.monthlyMinimums[i];
    return Number.isFinite(v) && v > 0 ? v : 0;
  });
  const cappedMonths = months.filter((v) => v > ASB_MAX_UNITS).length;
  const capped = months.map((v) => Math.min(v, ASB_MAX_UNITS));
  const averageMinimumBalance = capped.reduce((sum, v) => sum + v, 0) / 12;
  const rate = Math.max(0, input.senPerUnit) / 100;
  const grossDistribution = round2(averageMinimumBalance * rate);
  const zakatDeducted = input.classB ? round2(grossDistribution * ASB_CLASS_B_ZAKAT_RATE) : 0;
  const netDistribution = round2(grossDistribution - zakatDeducted);
  return {
    averageMinimumBalance: round2(averageMinimumBalance),
    cappedMonths,
    grossDistribution,
    zakatDeducted,
    netDistribution,
    effectiveSenPerUnit: averageMinimumBalance > 0 ? round2((netDistribution / averageMinimumBalance) * 100) : 0,
  };
}

/**
 * Monthly minimums for someone who starts the year with `openingBalance` and
 * adds `monthlyTopUp` once every month with no withdrawals. A top-up made in
 * month k only lifts the minimum from month k+1, so January's minimum is the
 * opening balance and December's top-up earns nothing this year.
 */
export function minimumsFromPlan(openingBalance: number, monthlyTopUp: number): number[] {
  const open = Math.max(0, openingBalance || 0);
  const topUp = Math.max(0, monthlyTopUp || 0);
  return Array.from({ length: 12 }, (_, k) => open + topUp * k);
}
