/**
 * Spot gold/silver prices per gram in a target currency, for the zakat
 * calculator. Primary source GoldPrice.org, fallback Yahoo Finance.
 */
const TROY_OUNCE_GRAMS = 31.1035;

export interface MetalPrices {
  silverPerGram: number;
  goldPerGram: number;
  currency: string;
  fxRate: number;
  source: string;
  sourceUrl: string;
}

export type MetalPriceResult = { ok: true; data: MetalPrices } | { ok: false; error: string };

type FetchLike = typeof fetch;

function perGram(usdPerOunce: number, fxRate: number, digits: number): number {
  return parseFloat(((usdPerOunce / TROY_OUNCE_GRAMS) * fxRate).toFixed(digits));
}

export async function fetchMetalPrices(currency: string, fetchImpl: FetchLike = fetch): Promise<MetalPriceResult> {
  // ── Primary source: GoldPrice.org (spot prices) ───────────────────────────
  try {
    const [gpRes, fxRes] = await Promise.all([
      fetchImpl("https://data-asg.goldprice.org/dbXRates/USD", {
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" },
      }),
      fetchImpl("https://open.er-api.com/v6/latest/USD"),
    ]);
    const [gpData, fxData] = await Promise.all([gpRes.json(), fxRes.json()]);

    const item = gpData?.items?.[0];
    const goldUsdOz: number | undefined = item?.xauPrice;
    const silverUsdOz: number | undefined = item?.xagPrice;
    const fxRate: number = fxData?.rates?.[currency] ?? 1;

    if (typeof goldUsdOz === "number" && goldUsdOz > 0 && typeof silverUsdOz === "number" && silverUsdOz > 0) {
      return {
        ok: true,
        data: {
          silverPerGram: perGram(silverUsdOz, fxRate, 4),
          goldPerGram: perGram(goldUsdOz, fxRate, 2),
          currency,
          fxRate,
          source: "GoldPrice.org",
          sourceUrl: "https://goldprice.org",
        },
      };
    }
  } catch (err) {
    // log so the fallback can be diagnosed in production
    console.error("GoldPrice.org fetch failed:", err);
  }

  // ── Fallback source: Yahoo Finance ────────────────────────────────────────
  try {
    const [silverRes, goldRes, fxRes] = await Promise.all([
      fetchImpl("https://query1.finance.yahoo.com/v8/finance/chart/SI%3DF?interval=1d&range=1d", {
        headers: { "User-Agent": "Mozilla/5.0" },
      }),
      fetchImpl("https://query1.finance.yahoo.com/v8/finance/chart/GC%3DF?interval=1d&range=1d", {
        headers: { "User-Agent": "Mozilla/5.0" },
      }),
      fetchImpl("https://open.er-api.com/v6/latest/USD"),
    ]);
    const [silverData, goldData, fxData] = await Promise.all([silverRes.json(), goldRes.json(), fxRes.json()]);

    const silverUsdOz: number | undefined = silverData?.chart?.result?.[0]?.meta?.regularMarketPrice;
    const goldUsdOz: number | undefined = goldData?.chart?.result?.[0]?.meta?.regularMarketPrice;
    const fxRate: number = fxData?.rates?.[currency] ?? 1;

    if (!silverUsdOz || !goldUsdOz || silverUsdOz <= 0 || goldUsdOz <= 0) {
      return { ok: false, error: "Invalid metal price data received" };
    }

    return {
      ok: true,
      data: {
        silverPerGram: perGram(silverUsdOz, fxRate, 4),
        goldPerGram: perGram(goldUsdOz, fxRate, 2),
        currency,
        fxRate,
        source: "Yahoo Finance",
        sourceUrl: "https://finance.yahoo.com",
      },
    };
  } catch {
    return { ok: false, error: "Failed to fetch metal prices" };
  }
}
