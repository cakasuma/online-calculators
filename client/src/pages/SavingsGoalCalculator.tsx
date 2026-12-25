import { CalendarDays, PiggyBank, Target, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/hooks/use-locale";
import { CalculatorHero, HeadlineResult, MobileResultBar } from "@/components/CalculatorHero";
import { RelatedToolsCard } from "@/components/RelatedToolsCard";
import { PartnerOfferSlot } from "@/components/PartnerOfferSlot";
import { SeasonalSignup } from "@/components/SeasonalSignup";
import { recordServerEvent, track } from "@/lib/analytics";
import { calculateSavingsGoal } from "@/lib/savingsGoal";
import { bestBoardRate } from "@/lib/fdBoardRates";
import { LATEST_ASB } from "@/lib/asbDividend";
import { buildShareUrl, mergeFromUrl, numberField, useUrlSync, type UrlSchema } from "@/lib/urlState";
import type { Locale } from "@/lib/i18n";

interface GoalState {
  goal: number;
  saved: number;
  months: number;
  rate: number;
}

const BEST_FD_12M = bestBoardRate(12)?.rate ?? 0;

const DEFAULTS: GoalState = { goal: 10_000, saved: 0, months: 12, rate: BEST_FD_12M };

const URL_SCHEMA: UrlSchema<GoalState> = {
  goal: numberField("goal"),
  saved: numberField("saved"),
  months: numberField("months"),
  rate: numberField("rate", { keepZero: true }),
};

const L = (en: string, ms: string, id: string): Record<Locale, string> => ({ en, ms, id });

const COPY = {
  title: L("New Year Savings Goal Calculator", "Kalkulator Matlamat Simpanan Tahun Baharu", "Kalkulator Target Tabungan Tahun Baru"),
  subtitle: L(
    "How much to put away each month to reach your 2027 goal, with FD or ASB returns.",
    "Berapa perlu disimpan setiap bulan untuk capai matlamat 2027, dengan pulangan FD atau ASB.",
    "Berapa yang perlu ditabung tiap bulan untuk mencapai target 2027.",
  ),
  badgeMonthly: L("Monthly compounding", "Kompaun bulanan", "Bunga majemuk bulanan"),
  badgePrivate: L("Runs in your browser", "Berjalan dalam pelayar anda", "Berjalan di browser Anda"),
  inputs: L("Your goal", "Matlamat anda", "Target Anda"),
  goal: L("Amount you want to have", "Jumlah yang ingin dicapai", "Jumlah yang ingin dicapai"),
  saved: L("Already saved for it", "Sudah disimpan untuknya", "Sudah ditabung"),
  months: L("Months to get there", "Bulan untuk mencapainya", "Bulan untuk mencapainya"),
  monthsHint: L("12 months from January ends in December 2027.", "12 bulan dari Januari berakhir pada Disember 2027.", "12 bulan dari Januari berakhir Desember 2027."),
  rate: L("Where the money sits", "Di mana wang disimpan", "Di mana uang disimpan"),
  rateCustom: L("Expected return, % a year", "Jangkaan pulangan, % setahun", "Perkiraan imbal hasil, % per tahun"),
  presetNone: L("Savings account (no return)", "Akaun simpanan (tiada pulangan)", "Tabungan (tanpa imbal hasil)"),
  presetFd: L(`12-month FD board rate ${BEST_FD_12M.toFixed(2)}%`, `FD 12 bulan kadar papan ${BEST_FD_12M.toFixed(2)}%`, `Deposito 12 bulan ${BEST_FD_12M.toFixed(2)}%`),
  presetAsb: L(
    `ASB at the 2026 rate, ${LATEST_ASB.senPerUnit.toFixed(2)}%`,
    `ASB pada kadar 2026, ${LATEST_ASB.senPerUnit.toFixed(2)}%`,
    `ASB tarif 2026, ${LATEST_ASB.senPerUnit.toFixed(2)}%`,
  ),
  asbNote: L(
    "ASB is open to Malaysian Bumiputera only, and a past dividend is not a promise for 2027.",
    "ASB terbuka kepada Bumiputera Malaysia sahaja, dan dividen lalu bukan jaminan bagi 2027.",
    "ASB hanya untuk Bumiputera Malaysia, dan dividen lalu bukan jaminan.",
  ),
  result: L("Put away each month", "Simpan setiap bulan", "Tabung tiap bulan"),
  forMonths: L("for", "selama", "selama"),
  monthsUnit: L("months", "bulan", "bulan"),
  alreadyThere: L("You're already there", "Anda sudah mencapainya", "Anda sudah mencapainya"),
  alreadyNote: L(
    "What you have saved reaches the goal on its own at this return.",
    "Simpanan sedia ada mencapai matlamat dengan sendirinya pada kadar ini.",
    "Tabungan yang ada sudah mencapai target pada tingkat ini.",
  ),
  deposited: L("You put in", "Jumlah simpanan anda", "Total setoran Anda"),
  returns: L("Returns earned on the way", "Pulangan sepanjang tempoh", "Imbal hasil selama periode"),
  perWeek: L("About per week", "Lebih kurang seminggu", "Kira-kira per minggu"),
  fdLink: L("Compare FD rates by bank", "Bandingkan kadar FD mengikut bank", "Bandingkan tingkat deposito"),
  asbLink: L("Work out your ASB dividend", "Kira dividen ASB anda", "Hitung dividen ASB"),
  disclaimer: L(
    "An estimate with returns compounded monthly and deposits at the end of each month. FD rates are bank board rates checked on 21 December 2026.",
    "Anggaran dengan pulangan dikompaun bulanan dan simpanan pada akhir setiap bulan. Kadar FD ialah kadar papan bank yang disemak pada 21 Disember 2026.",
    "Perkiraan dengan imbal hasil majemuk bulanan dan setoran di akhir tiap bulan.",
  ),
};

const money = (value: number) =>
  new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR", maximumFractionDigits: 2 }).format(
    Number.isFinite(value) ? value : 0,
  );

function parseNumber(value: string): number {
  const n = Number(value.replace(/[,\s_%]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

const toInput = (n: number) => (n > 0 ? new Intl.NumberFormat("en-MY", { maximumFractionDigits: 2 }).format(n) : "");

function NumberField({ label, value, onChange, hint, prefix }: { label: string; value: string; onChange: (v: string) => void; hint?: string; prefix?: string }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
      <div className="relative">
        {prefix ? (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{prefix}</span>
        ) : null}
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => onChange(toInput(parseNumber(value)))}
          className={`w-full rounded-xl border border-slate-200 bg-white py-3 ${prefix ? "pl-12" : "pl-4"} pr-4 text-base shadow-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10 dark:border-slate-800 dark:bg-slate-950`}
        />
      </div>
      {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

interface Props {
  onCalculate?: (expression: string, result: string, url?: string) => void;
}

export default function SavingsGoalCalculator({ onCalculate }: Props = {}) {
  const { locale } = useLocale();
  const c = (key: keyof typeof COPY) => COPY[key][locale];
  const [initial] = useState<GoalState>(() => mergeFromUrl<GoalState>(DEFAULTS, URL_SCHEMA));
  const resultsRef = useRef<HTMLDivElement>(null);

  const [goalInput, setGoalInput] = useState(toInput(initial.goal));
  const [savedInput, setSavedInput] = useState(toInput(initial.saved));
  const [monthsInput, setMonthsInput] = useState(toInput(initial.months));
  const [rateInput, setRateInput] = useState(initial.rate > 0 ? String(initial.rate) : "0");

  const goal = parseNumber(goalInput);
  const saved = parseNumber(savedInput);
  const months = Math.max(1, Math.min(600, Math.floor(parseNumber(monthsInput)) || 1));
  const rate = Math.min(20, parseNumber(rateInput));
  const result = useMemo(
    () => calculateSavingsGoal({ goal, saved, months, annualRatePct: rate }),
    [goal, saved, months, rate],
  );

  const urlState = useMemo<GoalState>(() => ({ goal, saved, months, rate }), [goal, saved, months, rate]);
  useUrlSync(urlState, URL_SCHEMA);

  const isValid = goal > 0;
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    if (!isValid) return;
    const id = setTimeout(() => {
      const payload = { goal: Math.round(goal / 1000) * 1000, months, rate, monthly: Math.round(result.monthlyDeposit) };
      track("calculator_complete", { calculator: "savings", ...payload });
      recordServerEvent({ calculator: "savings", event: "calculator_complete", payload });
      onCalculate?.(
        `Goal ${money(goal)} in ${months} months at ${rate}%`,
        `${money(result.monthlyDeposit)}/month`,
        buildShareUrl(urlState, URL_SCHEMA),
      );
    }, 2500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result.monthlyDeposit, months, rate]);

  const presets: [string, number][] = [
    [c("presetNone"), 0],
    [c("presetFd"), BEST_FD_12M],
    [c("presetAsb"), LATEST_ASB.senPerUnit],
  ];
  const headline = result.alreadyThere ? c("alreadyThere") : money(result.monthlyDeposit);

  return (
    <div className="w-full">
      {isValid && <MobileResultBar label={c("result")} value={headline} targetRef={resultsRef} />}
      <CalculatorHero category="Finance" title={c("title")} subtitle={c("subtitle")} badges={[c("badgeMonthly"), c("badgePrivate")]} />

      <div className="hk-container py-8 space-y-6 sm:space-y-8 min-w-0">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] min-w-0">
          <Card className="rounded-xl min-w-0">
            <CardContent className="space-y-5 p-4 sm:p-6">
              <h2 className="text-xl font-semibold">{c("inputs")}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <NumberField label={c("goal")} value={goalInput} onChange={setGoalInput} prefix="RM" />
                <NumberField label={c("saved")} value={savedInput} onChange={setSavedInput} prefix="RM" />
                <NumberField label={c("months")} value={monthsInput} onChange={setMonthsInput} hint={c("monthsHint")} />
              </div>

              <div className="space-y-2">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{c("rate")}</span>
                <div role="group" aria-label={c("rate")} className="grid gap-2">
                  {presets.map(([label, value]) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={rate === value}
                      onClick={() => setRateInput(String(value))}
                      className={`min-h-10 rounded-lg border px-3 text-left text-sm font-medium transition-colors ${
                        rate === value ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <NumberField label={c("rateCustom")} value={rateInput} onChange={setRateInput} />
                {rate === LATEST_ASB.senPerUnit && <p className="text-xs text-muted-foreground">{c("asbNote")}</p>}
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200">
                <p>{c("disclaimer")}</p>
              </div>
            </CardContent>
          </Card>

          <div ref={resultsRef} className="space-y-6 min-w-0">
            <HeadlineResult
              label={c("result")}
              value={headline}
              note={result.alreadyThere ? c("alreadyNote") : `${c("forMonths")} ${months} ${c("monthsUnit")} · ${rate}%`}
            />

            <Card className="rounded-xl shadow-sm min-w-0">
              <CardContent className="space-y-3 p-4 sm:p-6 min-w-0">
                {([
                  [c("goal"), money(goal), Target],
                  [c("deposited"), money(result.totalDeposited), PiggyBank],
                  [c("returns"), money(result.returns), TrendingUp],
                  ...(result.alreadyThere ? [] : ([[c("perWeek"), money((result.monthlyDeposit * 12) / 52), CalendarDays]] as const)),
                ] as [string, string, typeof Target][]).map(([label, value, Icon]) => (
                  <div key={label} className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 sm:px-4 py-3 min-w-0">
                    <span className="flex items-center gap-2 text-sm text-muted-foreground min-w-0 break-words">
                      <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                      {label}
                    </span>
                    <span className="font-semibold tabular-nums text-right break-words">{value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <PartnerOfferSlot slot="savings" />

            <SeasonalSignup page="savings" />

            <Card className="rounded-xl shadow-sm min-w-0">
              <CardContent className="flex flex-wrap gap-3 p-4 sm:p-6">
                <Link href="/fixed-deposit" className="text-sm font-medium text-primary underline underline-offset-4">
                  {c("fdLink")}
                </Link>
                <Link href="/asb-dividend" className="text-sm font-medium text-primary underline underline-offset-4">
                  {c("asbLink")}
                </Link>
              </CardContent>
            </Card>

            <RelatedToolsCard currentHref="/savings-goal" />
          </div>
        </div>
      </div>
    </div>
  );
}
