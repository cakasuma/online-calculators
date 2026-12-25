import { describe, expect, it } from "vitest";
import { calculateSavingsGoal, futureValue } from "../savingsGoal";

describe("calculateSavingsGoal", () => {
  it("splits the gap evenly when there is no return", () => {
    const r = calculateSavingsGoal({ goal: 12_000, saved: 0, months: 12, annualRatePct: 0 });
    expect(r.monthlyDeposit).toBe(1_000);
    expect(r.totalDeposited).toBe(12_000);
    expect(r.returns).toBe(0);
  });

  it("needs a little less each month when the money earns 3.5%", () => {
    const r = calculateSavingsGoal({ goal: 12_000, saved: 0, months: 12, annualRatePct: 3.5 });
    expect(r.monthlyDeposit).toBeLessThan(1_000);
    expect(r.monthlyDeposit).toBeGreaterThan(980);
    expect(futureValue(0, r.monthlyDeposit, 12, 3.5)).toBeGreaterThanOrEqual(12_000);
  });

  it("counts what is already saved, grown at the rate", () => {
    const r = calculateSavingsGoal({ goal: 10_000, saved: 5_000, months: 10, annualRatePct: 0 });
    expect(r.monthlyDeposit).toBe(500);
  });

  it("says so when the savings already reach the goal", () => {
    const r = calculateSavingsGoal({ goal: 5_000, saved: 5_000, months: 12, annualRatePct: 6 });
    expect(r.alreadyThere).toBe(true);
    expect(r.monthlyDeposit).toBe(0);
    expect(r.returns).toBeGreaterThan(300);
  });
});

describe("futureValue", () => {
  it("adds deposits plainly at 0%", () => {
    expect(futureValue(1_000, 100, 12, 0)).toBe(2_200);
  });
  it("compounds monthly", () => {
    expect(futureValue(10_000, 0, 12, 6)).toBe(10_616.78);
  });
});
