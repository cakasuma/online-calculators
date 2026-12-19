import { describe, expect, it } from "vitest";
import { NISAB_GOLD_GRAMS, nisabFromGold, zakatDueFor } from "../zakat";

describe("zakat nisab", () => {
  it("is 85 g of gold, the basis Malaysian state zakat bodies use", () => {
    expect(NISAB_GOLD_GRAMS).toBe(85);
  });

  it("is derived from the gold price, not silver", () => {
    // RM390/g gold → RM33,150. The old silver basis (595 g × RM8.87) gave
    // RM5,277.65, about an eighth of this.
    expect(nisabFromGold(390)).toBeCloseTo(33_150, 2);
    expect(nisabFromGold(390)).not.toBeCloseTo(595 * 8.87, 0);
  });

  it("scales linearly with the gold price", () => {
    expect(nisabFromGold(500)).toBeCloseTo(2 * nisabFromGold(250), 6);
  });

  it("is 0 (unknown) for missing or invalid prices", () => {
    expect(nisabFromGold(0)).toBe(0);
    expect(nisabFromGold(-5)).toBe(0);
    expect(nisabFromGold(NaN)).toBe(0);
  });
});

describe("zakatDueFor", () => {
  const nisab = nisabFromGold(390);

  it("is zero below the nisab — including wealth that the old silver nisab would have taxed", () => {
    expect(zakatDueFor(10_000, nisab)).toBe(0);
    expect(zakatDueFor(nisab - 0.01, nisab)).toBe(0);
  });

  it("charges 2.5% of the whole amount (not just the excess) once at the nisab", () => {
    expect(zakatDueFor(nisab, nisab)).toBeCloseTo(nisab * 0.025, 6);
    expect(zakatDueFor(100_000, nisab)).toBeCloseTo(2_500, 6);
  });

  it("never triggers when the nisab is unknown", () => {
    expect(zakatDueFor(1_000_000, 0)).toBe(0);
  });
});
