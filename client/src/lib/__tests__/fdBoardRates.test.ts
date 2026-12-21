import { describe, expect, it } from "vitest";
import {
  BOARD_RATES_CHECKED_ON,
  FD_BOARD_RATES,
  FD_TENURES,
  bestBoardRate,
  boardRateContentTable,
  boardRateInterest,
  formatRateDate,
} from "../fdBoardRates";

describe("FD board rates data", () => {
  it("has a sane rate for every bank and tenure", () => {
    for (const row of FD_BOARD_RATES) {
      expect(row.sourceUrl.startsWith("https://")).toBe(true);
      expect(row.effectiveFrom <= row.checkedOn).toBe(true);
      for (const m of FD_TENURES) {
        expect(row.rates[m]).toBeGreaterThan(0);
        expect(row.rates[m]).toBeLessThan(10);
      }
    }
    expect(FD_BOARD_RATES.every((row) => row.checkedOn <= BOARD_RATES_CHECKED_ON)).toBe(true);
  });
});

describe("bestBoardRate", () => {
  it("returns every bank tied at the top rate", () => {
    const best = bestBoardRate(12, [
      { bank: "A", sourceUrl: "https://a", effectiveFrom: "2026-01-01", checkedOn: "2026-01-02", rates: { 1: 1, 3: 1, 6: 1, 12: 2, 24: 1, 36: 1, 60: 1 } },
      { bank: "B", sourceUrl: "https://b", effectiveFrom: "2026-01-01", checkedOn: "2026-01-02", rates: { 1: 1, 3: 1, 6: 1, 12: 2, 24: 1, 36: 1, 60: 1 } },
      { bank: "C", sourceUrl: "https://c", effectiveFrom: "2026-01-01", checkedOn: "2026-01-02", rates: { 1: 1, 3: 1, 6: 1, 12: 1.5, 24: 1, 36: 1, 60: 1 } },
    ]);
    expect(best).toEqual({ rate: 2, banks: ["A", "B"] });
    expect(bestBoardRate(12, [])).toBeNull();
  });
});

describe("boardRateInterest", () => {
  it("is simple interest pro-rated to the tenure", () => {
    expect(boardRateInterest(10000, 1.8, 12)).toBe(180);
    expect(boardRateInterest(10000, 1.75, 6)).toBe(87.5);
    expect(boardRateInterest(0, 1.8, 12)).toBe(0);
  });
});

describe("formatRateDate and content table", () => {
  it("formats dates per locale", () => {
    expect(formatRateDate("2026-12-21", "en")).toBe("21 Dec 2026");
    expect(formatRateDate("2026-12-21", "ms")).toBe("21 Dis 2026");
  });

  it("builds a table row per bank with the checked date in the note", () => {
    const table = boardRateContentTable("ms");
    expect(table.rows).toHaveLength(FD_BOARD_RATES.length);
    expect(table.columns).toHaveLength(table.rows[0].length);
    expect(table.note).toContain("21 Dis 2026");
  });
});
