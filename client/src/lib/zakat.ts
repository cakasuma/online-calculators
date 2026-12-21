/**
 * Zakat nisab helpers.
 *
 * Malaysian state zakat bodies (LZS, PPZ-MAIWP, etc.) publish the nisab for
 * zakat harta as the value of 85 g of gold, so that is what we use. The
 * alternative 595 g silver threshold is deliberately not used: at current
 * prices it is roughly an eighth of the gold figure and would tell people
 * below the official threshold that zakat is due.
 */
export const NISAB_GOLD_GRAMS = 85;

/** Standard rate on net zakatable wealth. */
export const ZAKAT_RATE = 0.025;

/** Nisab in the user's currency from the gold price per gram (0 if unknown). */
export function nisabFromGold(goldPricePerGram: number): number {
  if (!Number.isFinite(goldPricePerGram) || goldPricePerGram <= 0) return 0;
  return NISAB_GOLD_GRAMS * goldPricePerGram;
}

/**
 * Zakat is due on the whole zakatable amount (not just the excess) once it
 * reaches the nisab. An unknown nisab (0) never triggers zakat.
 */
export function zakatDueFor(totalZakatable: number, nisab: number): number {
  return nisab > 0 && totalZakatable >= nisab ? totalZakatable * ZAKAT_RATE : 0;
}
