// New Year savings goal planner.
//
// Works out the monthly deposit that reaches a target by a chosen month, with
// returns compounded monthly at an annual rate (an FD or ASB-style rate), and
// what a given monthly deposit would grow to instead.

export interface SavingsGoalInputs {
  goal: number;
  saved: number;
  months: number;
  /** Expected annual return in percent, e.g. 3.5 for an FD or 6 for ASB's 2026 rate. */
  annualRatePct: number;
}

export interface SavingsGoalResult {
  monthlyDeposit: number;
  totalDeposited: number;
  /** Returns earned on the way, given the monthly deposit above. */
  returns: number;
  /** True when what is already saved reaches the goal without any deposit. */
  alreadyThere: boolean;
}

const positive = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
const round2 = (n: number) => Math.round(n * 100) / 100;

/** Value after `months` of deposits made at the end of each month, plus the starting balance, compounded monthly. */
export function futureValue(saved: number, monthly: number, months: number, annualRatePct: number): number {
  const n = Math.max(0, Math.floor(months));
  const r = positive(annualRatePct) / 100 / 12;
  if (r === 0) return round2(positive(saved) + positive(monthly) * n);
  const growth = Math.pow(1 + r, n);
  return round2(positive(saved) * growth + positive(monthly) * ((growth - 1) / r));
}

export function calculateSavingsGoal(input: SavingsGoalInputs): SavingsGoalResult {
  const goal = positive(input.goal);
  const saved = positive(input.saved);
  const n = Math.max(1, Math.floor(positive(input.months)));
  const r = positive(input.annualRatePct) / 100 / 12;
  const growth = Math.pow(1 + r, n);
  const savedGrown = saved * growth;

  if (savedGrown >= goal) {
    return { monthlyDeposit: 0, totalDeposited: 0, returns: round2(savedGrown - saved), alreadyThere: true };
  }

  const monthly = r === 0 ? (goal - saved) / n : ((goal - savedGrown) * r) / (growth - 1);
  // Round the deposit up to the next sen so the goal is met, not missed by a rounding.
  const monthlyDeposit = Math.ceil(monthly * 100) / 100;
  const totalDeposited = round2(monthlyDeposit * n);
  const endValue = futureValue(saved, monthlyDeposit, n, input.annualRatePct);
  return { monthlyDeposit, totalDeposited, returns: round2(endValue - saved - totalDeposited), alreadyThere: false };
}
