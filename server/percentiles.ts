/**
 * Salary percentile maths shared by every storage backend (memory, Postgres,
 * Cloudflare D1). Kept free of database imports so the Cloudflare Worker can
 * use it without bundling a Postgres driver.
 */
export interface SalaryDistribution {
  sampleSize: number;
  /** ms since epoch — earliest event timestamp considered for the window. */
  windowStart: number;
  /** Percentile breakpoints in ringgit per month, sorted ascending. */
  breakpoints: { p: number; value: number }[];
}

export const SALARY_PERCENTILES = [10, 25, 50, 75, 90, 99];
export const SALARY_WINDOW_DAYS = 180;
export const SALARY_MIN_SAMPLE = 20;
/** Plausible monthly salary bounds; anything outside is treated as junk input. */
export const SALARY_MIN_EXCLUSIVE = 0;
export const SALARY_MAX_EXCLUSIVE = 10_000_000;

export function computePercentiles(sortedAsc: number[]): { p: number; value: number }[] {
  const n = sortedAsc.length;
  return SALARY_PERCENTILES.map((p) => {
    if (n === 0) return { p, value: 0 };
    const rank = (p / 100) * (n - 1);
    const lo = Math.floor(rank);
    const hi = Math.ceil(rank);
    const value = lo === hi ? sortedAsc[lo] : sortedAsc[lo] + (sortedAsc[hi] - sortedAsc[lo]) * (rank - lo);
    return { p, value: Math.round(value) };
  });
}

/** Build a distribution from raw salary values, or null below the minimum sample. */
export function distributionFrom(values: number[], windowStart: number): SalaryDistribution | null {
  const clean = values.filter(
    (v) => typeof v === "number" && Number.isFinite(v) && v > SALARY_MIN_EXCLUSIVE && v < SALARY_MAX_EXCLUSIVE,
  );
  if (clean.length < SALARY_MIN_SAMPLE) return null;
  clean.sort((a, b) => a - b);
  return { sampleSize: clean.length, windowStart, breakpoints: computePercentiles(clean) };
}
