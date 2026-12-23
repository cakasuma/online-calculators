// Conventional fixed deposit board rates published by Malaysian banks on their
// own rate pages. Plain data so the FD page, its long-form content and the
// prerender step all read the same numbers.
//
// Board rates are what a walk-in customer gets without a promotion. Banks run
// short promotions above these rates; those change weekly and are not listed.
//
// HOW TO UPDATE (monthly): open each bank's `sourceUrl`, copy the rates for the
// tenures below, and set `effectiveFrom` to the date the bank prints and
// `checkedOn` to the day you checked. Update BOARD_RATES_CHECKED_ON too.

export const FD_TENURES = [1, 3, 6, 12, 24, 36, 60] as const;
export type FdTenure = (typeof FD_TENURES)[number];

export interface BankBoardRates {
  bank: string;
  /** Bank's own page the rates were read from. */
  sourceUrl: string;
  /** Effective date printed by the bank (ISO). */
  effectiveFrom: string;
  /** Day the rates were last checked against `sourceUrl` (ISO). */
  checkedOn: string;
  /** % p.a. per tenure in months. A tenure inside a band (e.g. 24–35 months) takes the band's rate. */
  rates: Record<FdTenure, number>;
}

export const BOARD_RATES_CHECKED_ON = "2026-12-21";

export const FD_BOARD_RATES: BankBoardRates[] = [
  {
    bank: "Maybank",
    sourceUrl: "https://www.maybank2u.com.my/maybank2u/malaysia/en/personal/rates/fixed_deposit_account_rates.page",
    effectiveFrom: "2026-10-20",
    checkedOn: "2026-12-21",
    rates: { 1: 1.65, 3: 1.65, 6: 1.75, 12: 1.8, 24: 2.0, 36: 2.05, 60: 2.05 },
  },
  {
    bank: "CIMB",
    sourceUrl: "https://cimb.com.my/en/personal/help-support/rates-charges/interest-rates-charges/interest-rates/fixed-deposit-account.html",
    effectiveFrom: "2026-11-11",
    checkedOn: "2026-12-21",
    rates: { 1: 1.65, 3: 1.65, 6: 1.75, 12: 1.8, 24: 2.0, 36: 2.05, 60: 2.05 },
  },
  {
    bank: "AmBank",
    sourceUrl: "https://www.ambank.com.my/deposit/fixed-deposit-accounts/conventional-fixed-deposit",
    effectiveFrom: "2026-08-25",
    checkedOn: "2026-12-21",
    rates: { 1: 1.65, 3: 1.65, 6: 1.75, 12: 1.8, 24: 2.0, 36: 2.0, 60: 2.0 },
  },
  {
    bank: "Hong Leong Bank",
    sourceUrl: "https://www.hlb.com.my/en/personal-banking/help-support/interest-rates/fixed-deposit.html",
    effectiveFrom: "2026-10-21",
    checkedOn: "2026-12-21",
    rates: { 1: 1.55, 3: 1.55, 6: 1.65, 12: 1.7, 24: 1.9, 36: 1.9, 60: 1.9 },
  },
];

export interface BestRate {
  rate: number;
  banks: string[];
}

/** Highest board rate for a tenure, with every bank that offers it. */
export function bestBoardRate(tenure: FdTenure, table: BankBoardRates[] = FD_BOARD_RATES): BestRate | null {
  if (table.length === 0) return null;
  const rate = Math.max(...table.map((row) => row.rates[tenure]));
  return { rate, banks: table.filter((row) => row.rates[tenure] === rate).map((row) => row.bank) };
}

/** Interest on a single placement at a board rate, in RM, rounded to sen. */
export function boardRateInterest(principal: number, rate: number, tenure: FdTenure): number {
  if (!(principal > 0) || !(rate > 0)) return 0;
  return Math.round(principal * (rate / 100) * (tenure / 12) * 100) / 100;
}

/** "21 Dec 2026"-style date for display, independent of the runtime locale. */
export function formatRateDate(iso: string, locale: "en" | "ms" | "id" = "en"): string {
  const months: Record<"en" | "ms" | "id", string[]> = {
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    ms: ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"],
    id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  };
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${months[locale][m - 1]} ${y}`;
}

const TABLE_COPY = {
  en: {
    heading: "Fixed deposit board rates by bank",
    bank: "Bank",
    months: "months",
    effective: "Effective from",
    caption: "Conventional fixed deposit board rates (% p.a.) from each bank's own rate page, without promotions.",
    note: "Checked on",
    noteTail: "Banks change rates without notice and run promotions above board rates, so confirm with the bank before placing money.",
  },
  ms: {
    heading: "Kadar papan simpanan tetap mengikut bank",
    bank: "Bank",
    months: "bulan",
    effective: "Berkuat kuasa",
    caption: "Kadar papan simpanan tetap konvensional (% setahun) daripada halaman kadar setiap bank, tanpa promosi.",
    note: "Disemak pada",
    noteTail: "Bank boleh menukar kadar tanpa notis dan menawarkan promosi melebihi kadar papan, jadi sahkan dengan bank sebelum membuat simpanan.",
  },
  id: {
    heading: "Suku bunga papan deposito per bank",
    bank: "Bank",
    months: "bulan",
    effective: "Berlaku sejak",
    caption: "Suku bunga papan deposito konvensional (% per tahun) dari halaman resmi setiap bank, tanpa promo.",
    note: "Dicek pada",
    noteTail: "Bank dapat mengubah suku bunga tanpa pemberitahuan dan sering memberi promo di atas suku bunga papan, jadi pastikan ke bank sebelum menyimpan dana.",
  },
} as const;

const TABLE_TENURES: FdTenure[] = [3, 6, 12, 24, 60];

/** The board rates as a plain table for the long-form content and prerendered HTML. */
export function boardRateContentTable(locale: "en" | "ms" | "id") {
  const c = TABLE_COPY[locale];
  return {
    heading: c.heading,
    caption: c.caption,
    columns: [c.bank, ...TABLE_TENURES.map((m) => `${m} ${c.months}`), c.effective],
    rows: FD_BOARD_RATES.map((row) => [
      row.bank,
      ...TABLE_TENURES.map((m) => `${row.rates[m].toFixed(2)}%`),
      formatRateDate(row.effectiveFrom, locale),
    ]),
    note: `${c.note} ${formatRateDate(BOARD_RATES_CHECKED_ON, locale)}. ${c.noteTail}`,
  };
}
