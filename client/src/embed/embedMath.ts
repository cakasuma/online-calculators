// The numbers the embedded calculators show, kept apart from the UI so they
// can be tested. Both reuse the full calculators' engines.

import { calculateHousingLoan, HOUSING_LOAN_DEFAULTS } from "@/lib/housingLoan";
import { calculateAsbDistribution, minimumsFromPlan, LATEST_ASB } from "@/lib/asbDividend";
import type { EmbedLocale } from "@/config/embed";

/**
 * Banks in Malaysia usually cap total monthly debt repayments at about 60% to
 * 70% of net income (the debt service ratio). The widget uses the stricter 60%
 * as a rough guide to the income a buyer needs if this is their only loan.
 */
export const EMBED_DSR_GUIDE = 0.6;

export interface HomeLoanEmbedInput {
  price: number;
  marginPct: number;
  rate: number;
  tenureYears: number;
  /** Malaysian citizen buying a first home (stamp duty exemption up to RM500,000). */
  firstHome: boolean;
}

export const HOME_LOAN_EMBED_DEFAULTS: HomeLoanEmbedInput = {
  price: 500_000,
  marginPct: 90,
  rate: 4,
  tenureYears: 35,
  firstHome: false,
};

export interface HomeLoanEmbedResult {
  monthly: number;
  loanAmount: number;
  downPayment: number;
  /** Down payment plus stamp duty, legal and valuation fees. */
  upfrontCash: number;
  /** Net monthly income the instalment fits within at the DSR guide. */
  incomeNeeded: number;
  firstHomeExempt: boolean;
}

export function homeLoanEmbed(input: HomeLoanEmbedInput): HomeLoanEmbedResult {
  const r = calculateHousingLoan({
    ...HOUSING_LOAN_DEFAULTS,
    price: input.price,
    marginPct: input.marginPct,
    rate: input.rate,
    tenureYears: input.tenureYears,
    buyerType: "citizen",
    firstHome: input.firstHome ? "yes" : "no",
  });
  return {
    monthly: r.monthlyInstallment,
    loanAmount: r.loanAmount,
    downPayment: r.downPayment,
    upfrontCash: r.netCashRequired,
    incomeNeeded: r.monthlyInstallment / EMBED_DSR_GUIDE,
    firstHomeExempt: r.exempt,
  };
}

export interface AsbEmbedInput {
  opening: number;
  monthlyTopUp: number;
  senPerUnit: number;
}

export const ASB_EMBED_DEFAULTS: AsbEmbedInput = {
  opening: 10_000,
  monthlyTopUp: 500,
  senPerUnit: LATEST_ASB.senPerUnit,
};

export interface AsbEmbedResult {
  yearly: number;
  perMonth: number;
  averageBalance: number;
  endBalance: number;
}

export function asbEmbed(input: AsbEmbedInput): AsbEmbedResult {
  const r = calculateAsbDistribution({
    monthlyMinimums: minimumsFromPlan(input.opening, input.monthlyTopUp),
    senPerUnit: input.senPerUnit,
  });
  return {
    yearly: r.netDistribution,
    perMonth: Math.round((r.netDistribution / 12) * 100) / 100,
    averageBalance: r.averageMinimumBalance,
    endBalance: Math.max(0, input.opening) + Math.max(0, input.monthlyTopUp) * 12,
  };
}

export function formatRM(n: number, decimals = 0): string {
  return `RM${n.toLocaleString("en-MY", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

/** The WhatsApp message a visitor sends a partner from the home loan widget. */
export function homeLoanWhatsappText(input: HomeLoanEmbedInput, result: HomeLoanEmbedResult, lang: EmbedLocale): string {
  if (lang === "en") {
    return `Hi, I used your home loan calculator. Property price ${formatRM(input.price)}, ${input.marginPct}% loan, ${input.rate}% for ${input.tenureYears} years: about ${formatRM(result.monthly)} a month. Can we talk?`;
  }
  return `Hai, saya guna kalkulator pinjaman rumah anda. Harga rumah ${formatRM(input.price)}, pinjaman ${input.marginPct}%, ${input.rate}% selama ${input.tenureYears} tahun: lebih kurang ${formatRM(result.monthly)} sebulan. Boleh kita berbincang?`;
}

/** The WhatsApp message a visitor sends a partner from the ASB widget. */
export function asbWhatsappText(input: AsbEmbedInput, result: AsbEmbedResult, lang: EmbedLocale): string {
  if (lang === "en") {
    return `Hi, I used your ASB calculator. Starting with ${formatRM(input.opening)} and adding ${formatRM(input.monthlyTopUp)} a month gives about ${formatRM(result.yearly)} in dividends this year. Can we talk?`;
  }
  return `Hai, saya guna kalkulator ASB anda. Mula dengan ${formatRM(input.opening)} dan tambah ${formatRM(input.monthlyTopUp)} sebulan memberi lebih kurang ${formatRM(result.yearly)} dividen tahun ini. Boleh kita berbincang?`;
}
