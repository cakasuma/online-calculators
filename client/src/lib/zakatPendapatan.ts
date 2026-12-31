/**
 * Zakat pendapatan (income zakat) by Malaysian state.
 *
 * Every figure below was read on the state zakat body's own website on
 * 31 December 2026 (ZAPAR for Perak). Where a body does not publish a figure
 * we could read, the field is null and the page says so instead of guessing.
 * No state had published a 2027 nisab by that date.
 *
 * Update checklist when a state publishes its 2027 nisab: change `nisab`,
 * `nisabLabel` and `checked`, then bump ZAKAT_STATES_CHECKED.
 */

import type { Locale } from "@/lib/i18n";

export const ZAKAT_STATES_CHECKED = "2026-12-31";

/** 2.5% of the zakat base, for both the gross and the net method. */
export const INCOME_ZAKAT_RATE = 0.025;

/** The nisab is the value of 85 g of gold in every state. */
export const NISAB_GOLD_GRAMS = 85;

export type StateId =
  | "selangor"
  | "wp"
  | "johor"
  | "kedah"
  | "kelantan"
  | "melaka"
  | "ns"
  | "pahang"
  | "perak"
  | "perlis"
  | "penang"
  | "sabah"
  | "sarawak"
  | "terengganu";

type Text = Record<"en" | "ms", string>;

/** Yearly household deductions for the net (dengan tolakan) method, RM. */
export interface StateDeductions {
  self: number | null;
  spouse: number | null;
  child: number | null;
  /** "official": the body lists these as its rates. "example": only a worked example on its site. */
  basis: "official" | "example";
  /** Extra notes in the body's own terms (EPF, parents, IPT children and so on). */
  note: Text;
}

export interface ZakatStateInfo {
  id: StateId;
  name: Text;
  body: string;
  /** The official page the figures were read on. */
  url: string;
  /** Latest nisab read on the official site, RM a year. null = not published in a form we could read. */
  nisab: number | null;
  /** What the figure is: year, "current gold value" and so on. */
  nisabLabel: Text;
  /** How the body sets its nisab. */
  nisabType: "yearly" | "gold";
  /** Whether the body allows 2.5% of gross income with no deductions. null = not stated on a page we could read. */
  gross: boolean | null;
  /** Whether the body allows the net method, after basic-needs deductions. null = not stated on a page we could read. */
  net: boolean | null;
  deductions: StateDeductions | null;
  payName: string;
  checked: string;
}

const T = (en: string, ms: string): Text => ({ en, ms });

export const ZAKAT_STATES: ZakatStateInfo[] = [
  {
    id: "selangor",
    name: T("Selangor", "Selangor"),
    body: "Lembaga Zakat Selangor (LZS)",
    url: "https://jom.zakat4u.com.my/halaman-utama/fahami-zakat/",
    nisab: 38_748,
    nisabLabel: T("Nisab shown as today's nisab", "Dipaparkan sebagai nisab hari ini"),
    nisabType: "gold",
    gross: true,
    net: true,
    deductions: null,
    payName: "jom.zakat4u.com.my (Tunaikan Zakat)",
    checked: "2026-12-31",
  },
  {
    id: "wp",
    name: T("Federal Territories (KL, Putrajaya, Labuan)", "Wilayah Persekutuan (KL, Putrajaya, Labuan)"),
    body: "Pusat Pungutan Zakat MAIWP (PPZ)",
    url: "https://www.zakat.com.my/info-zakat/arkib-nisab-tahunan/",
    nisab: 33_996,
    nisabLabel: T("Fixed nisab for 2026; RM29,740 in 2025", "Nisab tetap 2026; RM29,740 pada 2025"),
    nisabType: "yearly",
    gross: true,
    net: null,
    deductions: null,
    payName: "zakat2u.com.my",
    checked: "2026-12-31",
  },
  {
    id: "johor",
    name: T("Johor", "Johor"),
    body: "Majlis Agama Islam Negeri Johor (MAINJ)",
    url: "https://www.maij.gov.my/zakat-pengenalan/zakat-pendapatan/",
    nisab: 45_259.18,
    nisabLabel: T("Current value of 85 g of gold", "Nilai semasa 85 gram emas"),
    nisabType: "gold",
    gross: true,
    net: true,
    deductions: {
      self: 9_000,
      spouse: 3_000,
      child: 1_000,
      basis: "official",
      note: T(
        "Wife RM3,000 each, child RM1,000 each. Parents, medical and education costs at the actual amount.",
        "Isteri RM3,000 seorang, anak RM1,000 seorang. Ibu bapa, perubatan dan pendidikan mengikut amaun sebenar.",
      ),
    },
    payName: "epayment.maij.gov.my",
    checked: "2026-12-31",
  },
  {
    id: "kedah",
    name: T("Kedah", "Kedah"),
    body: "Lembaga Zakat Negeri Kedah (LZNK)",
    url: "https://www.lznk.com.my/zakat-pendapatan/",
    nisab: 32_871.27,
    nisabLabel: T("Nisab taqdiri for 2026, updated 16 Mar 2026", "Nisab taqdiri 2026, dikemas kini 16 Mac 2026"),
    nisabType: "yearly",
    gross: true,
    net: true,
    deductions: {
      self: 10_000,
      spouse: 4_000,
      child: 2_000,
      basis: "example",
      note: T(
        "From LZNK's worked example. Employee EPF and regular Tabung Haji savings at the actual amount.",
        "Daripada contoh pengiraan LZNK. KWSP pekerja dan simpanan Tabung Haji yang konsisten mengikut amaun sebenar.",
      ),
    },
    payName: "Jom Zakat Kedah (jom.zakatkedah.com.my)",
    checked: "2026-12-31",
  },
  {
    id: "kelantan",
    name: T("Kelantan", "Kelantan"),
    body: "Majlis Agama Islam dan Adat Istiadat Melayu Kelantan (MAIK)",
    url: "https://www.e-maik.my/v2/perkhidmatan-kami/pungutan-zakat",
    nisab: null,
    nisabLabel: T("Current value of 85 g of gold; no ringgit figure on the page", "Nilai semasa 85 gram emas; tiada angka ringgit di laman"),
    nisabType: "gold",
    gross: true,
    net: true,
    deductions: null,
    payName: "e-Zakat on e-maik.my, MyMAIK app",
    checked: "2026-12-31",
  },
  {
    id: "melaka",
    name: T("Melaka", "Melaka"),
    body: "Pusat Zakat Melaka (MAIM)",
    url: "http://www100.izakat.com/InfoZakat/Zakat_Pendapatan.html",
    nisab: null,
    nisabLabel: T("Current value of 85 g of gold; figure not readable", "Nilai semasa 85 gram emas; angka tidak dapat dibaca"),
    nisabType: "gold",
    gross: true,
    net: true,
    deductions: {
      self: 8_000,
      spouse: 5_000,
      child: 1_000,
      basis: "official",
      note: T(
        "EPF at 11% of gross pay, parents at the monthly amount × 12, Tabung Haji and takaful at the actual amount.",
        "KWSP 11% daripada pendapatan kasar, ibu bapa amaun bulanan × 12, Tabung Haji dan takaful mengikut amaun sebenar.",
      ),
    },
    payName: "pay2.izakat.com",
    checked: "2026-12-31",
  },
  {
    id: "ns",
    name: T("Negeri Sembilan", "Negeri Sembilan"),
    body: "Pusat Zakat Negeri Sembilan (MAINS)",
    url: "https://www.mains.gov.my/v5/web/pendapatan.php",
    nisab: null,
    nisabLabel: T("Not readable on the official site", "Tidak dapat dibaca di laman rasmi"),
    nisabType: "gold",
    gross: true,
    net: true,
    deductions: {
      self: null,
      spouse: 4_000,
      child: 2_000,
      basis: "official",
      note: T(
        "Wife RM4,000 each; child not in higher education RM2,000, at IPT RM8,000, OKU child RM6,000. The self amount is left blank in MAINS's calculator. EPF, Tabung Haji, takaful and parents at the actual amount.",
        "Isteri RM4,000 seorang; anak bukan IPT RM2,000, anak di IPT RM8,000, anak OKU RM6,000. Amaun diri dibiarkan kosong dalam kalkulator MAINS. KWSP, Tabung Haji, takaful dan ibu bapa mengikut amaun sebenar.",
      ),
    },
    payName: "Portal Pembayaran Zakat MAINS (mains.gov.my/online)",
    checked: "2026-12-31",
  },
  {
    id: "pahang",
    name: T("Pahang", "Pahang"),
    body: "Pusat Kutipan Zakat Pahang (MUIP)",
    url: "https://zakatpahang.my/zakat-pendapatan/",
    nisab: null,
    nisabLabel: T("The site's nisab box was blank when checked", "Kotak nisab di laman kosong semasa disemak"),
    nisabType: "gold",
    gross: true,
    net: true,
    deductions: null,
    payName: "zakatpahang.my/bayar-zakat",
    checked: "2026-12-31",
  },
  {
    id: "perak",
    name: T("Perak", "Perak"),
    body: "Majlis Agama Islam dan 'Adat Melayu Perak (MAIPk), Zakat Perak Al-Ridzuan",
    url: "https://zapar.com.my/nisab",
    nisab: 45_259.18,
    nisabLabel: T("Monthly nisab for November 2026", "Nisab bulanan November 2026"),
    nisabType: "gold",
    gross: null,
    net: null,
    deductions: null,
    payName: "Zakat Perak (zapar.com.my)",
    checked: "2026-12-31",
  },
  {
    id: "perlis",
    name: T("Perlis", "Perlis"),
    body: "Majlis Agama Islam dan Adat Istiadat Melayu Perlis (MAIPs)",
    url: "https://www.maips.gov.my/en/type-of-zakat/",
    nisab: 45_259.18,
    nisabLabel: T("Nisab for 2026, follows the gold price", "Nisab 2026, mengikut harga emas"),
    nisabType: "gold",
    gross: null,
    net: true,
    deductions: {
      self: 8_000,
      spouse: 3_000,
      child: null,
      basis: "example",
      note: T(
        "MAIPs works out actual income minus actual expenses. These amounts come from its worked example, which also deducts loans, medical costs and Tabung Haji.",
        "MAIPs mengira pendapatan sebenar tolak perbelanjaan sebenar. Amaun ini daripada contoh pengiraannya, yang turut menolak pinjaman, perubatan dan Tabung Haji.",
      ),
    },
    payName: "Portal Bayaran Online MAIPs",
    checked: "2026-12-31",
  },
  {
    id: "penang",
    name: T("Penang", "Pulau Pinang"),
    body: "Zakat Pulau Pinang (MAINPP)",
    url: "https://zakat.mainpp.gov.my/tolakan-zakat-pendapatan-senarai-perbelanjaan-yang-dibenarkan/",
    nisab: 33_890,
    nisabLabel: T("Current yearly nisab", "Kadar nisab semasa setahun"),
    nisabType: "yearly",
    gross: true,
    net: true,
    deductions: {
      self: null,
      spouse: 3_000,
      child: 1_000,
      basis: "official",
      note: T(
        "Wife RM3,000 a year (one wife only), child RM1,000 each. Parents, EPF and Tabung Haji at the actual amount. MAINPP says older example figures for the self amount may no longer apply.",
        "Isteri RM3,000 setahun (seorang isteri sahaja), anak RM1,000 seorang. Ibu bapa, KWSP dan Tabung Haji mengikut amaun sebenar. MAINPP menyatakan angka contoh lama bagi amaun diri mungkin tidak lagi terpakai.",
      ),
    },
    payName: "zakat.mainpp.gov.my",
    checked: "2026-12-31",
  },
  {
    id: "sabah",
    name: T("Sabah", "Sabah"),
    body: "Baitulmal Zakat & Fitrah, Majlis Ugama Islam Sabah (MUIS)",
    url: "https://appszakat.sabah.gov.my/zakat/kalkulatorPendapatan.php",
    nisab: null,
    nisabLabel: T("The official calculator could not be read", "Kalkulator rasmi tidak dapat dibaca"),
    nisabType: "yearly",
    gross: null,
    net: null,
    deductions: null,
    payName: "appszakat.sabah.gov.my",
    checked: "2026-12-31",
  },
  {
    id: "sarawak",
    name: T("Sarawak", "Sarawak"),
    body: "Tabung Baitulmal Sarawak (TBS)",
    url: "https://kalkulator.tbs.org.my/",
    nisab: 47_179.76,
    nisabLabel: T("Yearly nisab in TBS's calculator, follows gold", "Kadar nisab tahunan dalam kalkulator TBS, mengikut emas"),
    nisabType: "gold",
    gross: true,
    net: true,
    deductions: null,
    payName: "TBS counters and salary deduction (form BM 36)",
    checked: "2026-12-31",
  },
  {
    id: "terengganu",
    name: T("Terengganu", "Terengganu"),
    body: "Majlis Agama Islam dan Adat Melayu Terengganu (MAIDAM)",
    url: "https://ezakat.maidam.gov.my/online/nisab.php",
    nisab: null,
    nisabLabel: T("MAIDAM's table stops at 2025, at RM39,860.40", "Jadual MAIDAM berakhir pada 2025, iaitu RM39,860.40"),
    nisabType: "gold",
    gross: null,
    net: true,
    deductions: null,
    payName: "ezakat.maidam.gov.my/online",
    checked: "2026-12-31",
  },
];

export function stateById(id: string | undefined | null): ZakatStateInfo {
  return ZAKAT_STATES.find((s) => s.id === id) ?? ZAKAT_STATES[0];
}

export function stateText(text: Text, locale: Locale): string {
  return locale === "ms" ? text.ms : text.en;
}

/** 85 g of gold at a price per gram, for states with no published ringgit nisab. */
export function nisabFromGoldPrice(pricePerGram: number): number {
  if (!Number.isFinite(pricePerGram) || pricePerGram <= 0) return 0;
  return Math.round(NISAB_GOLD_GRAMS * pricePerGram * 100) / 100;
}

export interface IncomeZakatInput {
  /** Yearly income before any deduction, RM. */
  annualIncome: number;
  method: "gross" | "net";
  /** Yearly total of allowed deductions, RM (only used by the net method). */
  deductions: number;
  /** Yearly nisab, RM. 0 = unknown: zakat is still shown but the nisab check is skipped. */
  nisab: number;
}

export interface IncomeZakatResult {
  /** The amount zakat is worked out on. */
  base: number;
  /** Whether the base reaches the nisab (true when the nisab is unknown). */
  meetsNisab: boolean;
  /** Yearly zakat, RM, rounded to sen. 0 when below the nisab. */
  yearly: number;
  /** Monthly instalment, e.g. by salary deduction, RM. */
  monthly: number;
  /** How far below the nisab the base is, RM (0 if it reaches it). */
  shortfall: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const clean = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function calculateIncomeZakat(input: IncomeZakatInput): IncomeZakatResult {
  const income = clean(input.annualIncome);
  const deductions = input.method === "net" ? clean(input.deductions) : 0;
  const base = Math.max(0, income - deductions);
  const nisab = clean(input.nisab);
  const meetsNisab = base > 0 && (nisab === 0 || base >= nisab);
  const yearly = meetsNisab ? round2(base * INCOME_ZAKAT_RATE) : 0;
  return {
    base: round2(base),
    meetsNisab,
    yearly,
    monthly: round2(yearly / 12),
    shortfall: meetsNisab || nisab === 0 ? 0 : round2(nisab - base),
  };
}

export interface HouseholdDeductionInput {
  self: number;
  spouseRate: number;
  spouses: number;
  childRate: number;
  children: number;
  /** Yearly EPF, parents' support and other allowed items, RM. */
  epf: number;
  parents: number;
  other: number;
}

export function totalDeductions(d: HouseholdDeductionInput): number {
  const n = (x: number) => clean(x);
  return round2(
    n(d.self) +
      n(d.spouseRate) * Math.floor(n(d.spouses)) +
      n(d.childRate) * Math.floor(n(d.children)) +
      n(d.epf) +
      n(d.parents) +
      n(d.other),
  );
}

const fmtRM = (n: number) =>
  `RM${new Intl.NumberFormat("en-MY", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n)}`;

/** The state table shown in the page's long-form content (and prerendered for crawlers). */
export function zakatStatesContentRows(locale: "en" | "ms"): string[][] {
  const yes = locale === "ms" ? "ya" : "yes";
  const unknown = locale === "ms" ? "tidak dinyatakan" : "not stated";
  const none = locale === "ms" ? "Tiada angka di laman" : "No figure on its site";
  return ZAKAT_STATES.map((s) => [
    stateText(s.name, locale),
    s.body,
    `${s.nisab !== null ? fmtRM(s.nisab) : none} (${stateText(s.nisabLabel, locale)})`,
    `${locale === "ms" ? "Kasar" : "Gross"}: ${s.gross === true ? yes : unknown}; ${locale === "ms" ? "bersih" : "net"}: ${s.net === true ? yes : unknown}`,
  ]);
}
