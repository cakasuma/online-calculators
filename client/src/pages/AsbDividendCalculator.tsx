import { CalendarDays, Coins, PiggyBank } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useLocale } from "@/hooks/use-locale";
import { CalculatorHero, HeadlineResult, MobileResultBar } from "@/components/CalculatorHero";
import { RelatedToolsCard } from "@/components/RelatedToolsCard";
import { PartnerOfferSlot } from "@/components/PartnerOfferSlot";
import { SeasonalSignup } from "@/components/SeasonalSignup";
import { recordServerEvent, track } from "@/lib/analytics";
import {
  ASB_DISTRIBUTIONS,
  LATEST_ASB,
  calculateAsbDistribution,
  minimumsFromPlan,
  parseMonthlyMinimums,
  serializeMonthlyMinimums,
} from "@/lib/asbDividend";
import { formatRateDate } from "@/lib/fdBoardRates";
import {
  boolField,
  buildShareUrl,
  enumField,
  mergeFromUrl,
  numberField,
  stringField,
  useUrlSync,
  type UrlSchema,
} from "@/lib/urlState";
import type { Locale } from "@/lib/i18n";

type Mode = "plan" | "monthly";

interface AsbState {
  mode: Mode;
  opening: number;
  topUp: number;
  year: number;
  classB: boolean;
  /** Monthly mode only: the 12 minimums joined by "-", e.g. "1000-1000-0-…". */
  months: string;
}

const DEFAULTS: AsbState = { mode: "plan", opening: 10000, topUp: 0, year: LATEST_ASB.year, classB: false, months: "" };

const URL_SCHEMA: UrlSchema<AsbState> = {
  mode: enumField("mode", ["plan", "monthly"]),
  // RM0 at the start of the year is a real scenario (starting from scratch).
  opening: numberField("open", { keepZero: true }),
  topUp: numberField("topup"),
  year: numberField("year"),
  classB: boolField("classb"),
  months: stringField("m"),
};

const L = (en: string, ms: string, id: string): Record<Locale, string> => ({ en, ms, id });

const COPY = {
  title: L("ASB Dividend Calculator 2026", "Kalkulator Dividen ASB 2026", "Kalkulator Dividen ASB 2026"),
  subtitle: L(
    "Your distribution on the average minimum monthly balance.",
    "Agihan anda atas purata baki minimum bulanan.",
    "Distribusi Anda dari rata-rata saldo minimum bulanan.",
  ),
  badgeRate: L(`${LATEST_ASB.senPerUnit.toFixed(2)} sen for 2026`, `${LATEST_ASB.senPerUnit.toFixed(2)} sen bagi 2026`, `${LATEST_ASB.senPerUnit.toFixed(2)} sen untuk 2026`),
  badgePrivate: L("Runs in your browser", "Berjalan dalam pelayar anda", "Berjalan di browser Anda"),
  inputs: L("Your ASB balance", "Baki ASB anda", "Saldo ASB Anda"),
  modePlan: L("Opening balance + monthly top-up", "Baki awal + simpanan bulanan", "Saldo awal + setoran bulanan"),
  modeMonthly: L("Minimum balance each month", "Baki minimum setiap bulan", "Saldo minimum tiap bulan"),
  opening: L("Balance on 1 January", "Baki pada 1 Januari", "Saldo pada 1 Januari"),
  topUp: L("Top-up every month", "Simpanan setiap bulan", "Setoran tiap bulan"),
  topUpHint: L(
    "A top-up only counts from the following month, so December's adds nothing this year.",
    "Simpanan hanya dikira mulai bulan berikutnya, jadi simpanan Disember tidak menambah dividen tahun ini.",
    "Setoran baru dihitung mulai bulan berikutnya, jadi setoran Desember tidak menambah dividen tahun ini.",
  ),
  monthlyHint: L(
    "Enter the lowest balance in each month. Leave a month empty if the account was at RM0.",
    "Masukkan baki paling rendah bagi setiap bulan. Biarkan kosong jika baki RM0 pada bulan itu.",
    "Masukkan saldo terendah tiap bulan. Kosongkan jika saldo RM0 pada bulan itu.",
  ),
  rate: L("Distribution year", "Tahun agihan", "Tahun distribusi"),
  senPerUnit: L("sen per unit", "sen seunit", "sen per unit"),
  classB: L("Class B (zakat deducted at 2.57%)", "Kelas B (zakat dipotong 2.57%)", "Kelas B (zakat dipotong 2,57%)"),
  result: L("Your ASB distribution", "Agihan ASB anda", "Distribusi ASB Anda"),
  credited: L("credited as new units on 1 January", "dikreditkan sebagai unit baharu pada 1 Januari", "dikreditkan sebagai unit baru pada 1 Januari"),
  average: L("Average minimum monthly balance", "Purata baki minimum bulanan", "Rata-rata saldo minimum bulanan"),
  gross: L("Distribution before zakat", "Agihan sebelum zakat", "Distribusi sebelum zakat"),
  zakat: L("Zakat deducted (Class B)", "Zakat dipotong (Kelas B)", "Zakat dipotong (Kelas B)"),
  perMonth: L("Works out to per month", "Bersamaan sebulan", "Setara per bulan"),
  effective: L("Effective rate on your average", "Kadar berkesan atas purata anda", "Tingkat efektif atas rata-rata Anda"),
  minimums: L("Monthly minimums used", "Baki minimum bulanan yang digunakan", "Saldo minimum bulanan yang dipakai"),
  aboveLimit: L(
    "Some months are above 300,000 units, ASNB's purchase limit per person. Units above it, such as reinvested distributions, are counted in full here; check your statement.",
    "Beberapa bulan melebihi 300,000 unit, iaitu had belian ASNB seorang. Unit melebihi had, seperti agihan yang dilabur semula, dikira sepenuhnya di sini; semak penyata anda.",
    "Beberapa bulan di atas 300.000 unit, batas pembelian ASNB per orang. Unit di atasnya, seperti distribusi yang diinvestasikan ulang, dihitung penuh di sini; cek laporan Anda.",
  ),
  history: L("ASB distributions", "Agihan ASB", "Distribusi ASB"),
  source: L("source", "sumber", "sumber"),
  disclaimer: L(
    "An estimate from the rate ASNB announced. Your statement from ASNB is final. ASB is open to Malaysian Bumiputera only.",
    "Anggaran berdasarkan kadar yang diumumkan ASNB. Penyata ASNB anda adalah muktamad. ASB terbuka kepada Bumiputera Malaysia sahaja.",
    "Perkiraan dari tingkat yang diumumkan ASNB. Laporan ASNB Anda yang berlaku. ASB hanya untuk Bumiputera Malaysia.",
  ),
};

const MONTHS: Record<Locale, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ms: ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"],
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
};

const money2 = (value: number) =>
  new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR", maximumFractionDigits: 2 }).format(
    Number.isFinite(value) ? value : 0,
  );

function parseAmount(value: string): number {
  const n = Number(value.replace(/[,\s_]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

const toInput = (n: number) => (n > 0 ? new Intl.NumberFormat("en-MY", { maximumFractionDigits: 2 }).format(n) : "");

function AmountField({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">RM</span>
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => onChange(toInput(parseAmount(value)))}
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-base shadow-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10 dark:border-slate-800 dark:bg-slate-950"
        />
      </div>
      {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

interface Props {
  onCalculate?: (expression: string, result: string, url?: string) => void;
}

export default function AsbDividendCalculator({ onCalculate }: Props = {}) {
  const { locale } = useLocale();
  const c = (key: keyof typeof COPY) => COPY[key][locale];
  const [initial] = useState<AsbState>(() => mergeFromUrl<AsbState>(DEFAULTS, URL_SCHEMA));
  const resultsRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<Mode>(initial.mode);
  const [openingInput, setOpeningInput] = useState(toInput(initial.opening));
  const [topUpInput, setTopUpInput] = useState(toInput(initial.topUp));
  const [monthInputs, setMonthInputs] = useState<string[]>(() =>
    (parseMonthlyMinimums(initial.months) ?? minimumsFromPlan(initial.opening, initial.topUp)).map(toInput),
  );
  const [year, setYear] = useState(
    ASB_DISTRIBUTIONS.some((d) => d.year === initial.year) ? initial.year : LATEST_ASB.year,
  );
  const [classB, setClassB] = useState(initial.classB);

  const distribution = ASB_DISTRIBUTIONS.find((d) => d.year === year) ?? LATEST_ASB;
  const opening = parseAmount(openingInput);
  const topUp = parseAmount(topUpInput);
  const minimums = useMemo(
    () => (mode === "plan" ? minimumsFromPlan(opening, topUp) : monthInputs.map(parseAmount)),
    [mode, opening, topUp, monthInputs],
  );
  const result = useMemo(
    () => calculateAsbDistribution({ monthlyMinimums: minimums, senPerUnit: distribution.senPerUnit, classB }),
    [minimums, distribution.senPerUnit, classB],
  );

  const urlState = useMemo<AsbState>(
    () => ({
      mode,
      opening,
      topUp,
      year,
      classB,
      months: mode === "monthly" ? serializeMonthlyMinimums(minimums) : "",
    }),
    [mode, opening, topUp, year, classB, minimums],
  );
  useUrlSync(urlState, URL_SCHEMA);

  const isValid = result.averageMinimumBalance > 0;
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    if (!isValid) return;
    const id = setTimeout(() => {
      const payload = {
        mode,
        year,
        classB,
        average: Math.round(result.averageMinimumBalance),
        distribution: Math.round(result.netDistribution),
      };
      track("calculator_complete", { calculator: "asb", ...payload });
      recordServerEvent({ calculator: "asb", event: "calculator_complete", payload });
      onCalculate?.(
        `ASB ${year} • ${distribution.senPerUnit.toFixed(2)} sen • ${money2(result.averageMinimumBalance)}`,
        money2(result.netDistribution),
        buildShareUrl(urlState, URL_SCHEMA),
      );
    }, 2500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result.netDistribution, mode, year, classB]);

  function switchMode(next: Mode) {
    if (next === "monthly" && mode === "plan") setMonthInputs(minimumsFromPlan(opening, topUp).map(toInput));
    setMode(next);
  }

  const nextYear = distribution.year + 1;

  return (
    <div className="w-full">
      {isValid && <MobileResultBar label={c("result")} value={money2(result.netDistribution)} targetRef={resultsRef} />}
      <CalculatorHero category="Finance" title={c("title")} subtitle={c("subtitle")} badges={[c("badgeRate"), c("badgePrivate")]} />

      <div className="hk-container py-8 space-y-6 sm:space-y-8 min-w-0">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] min-w-0">
          <Card className="rounded-xl min-w-0">
            <CardContent className="space-y-5 p-4 sm:p-6">
              <h2 className="text-xl font-semibold">{c("inputs")}</h2>

              <div role="group" className="grid gap-2 sm:grid-cols-2">
                {(["plan", "monthly"] as Mode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={mode === m}
                    onClick={() => switchMode(m)}
                    className={`min-h-11 rounded-xl border px-3 text-sm font-medium transition-colors ${
                      mode === m ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
                    }`}
                  >
                    {m === "plan" ? c("modePlan") : c("modeMonthly")}
                  </button>
                ))}
              </div>

              {mode === "plan" ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <AmountField label={c("opening")} value={openingInput} onChange={setOpeningInput} />
                  <AmountField label={c("topUp")} value={topUpInput} onChange={setTopUpInput} hint={c("topUpHint")} />
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground">{c("monthlyHint")}</p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {MONTHS[locale].map((label, i) => (
                      <AmountField
                        key={label}
                        label={label}
                        value={monthInputs[i] ?? ""}
                        onChange={(v) => setMonthInputs((prev) => prev.map((old, j) => (j === i ? v : old)))}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{c("rate")}</span>
                <div role="group" aria-label={c("rate")} className="flex flex-wrap gap-2">
                  {ASB_DISTRIBUTIONS.map((d) => (
                    <button
                      key={d.year}
                      type="button"
                      aria-pressed={year === d.year}
                      onClick={() => setYear(d.year)}
                      className={`min-h-10 rounded-lg border px-3 text-sm font-medium transition-colors ${
                        year === d.year ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
                      }`}
                    >
                      {d.year}: {d.senPerUnit.toFixed(2)} sen
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 rounded-xl bg-muted/40 px-4 py-3">
                <span className="text-sm font-medium">{c("classB")}</span>
                <Switch checked={classB} onCheckedChange={setClassB} />
              </label>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200">
                <p>{c("disclaimer")}</p>
              </div>
            </CardContent>
          </Card>

          <div ref={resultsRef} className="space-y-6 min-w-0">
            <HeadlineResult
              label={c("result")}
              value={money2(result.netDistribution)}
              note={`${distribution.senPerUnit.toFixed(2)} ${c("senPerUnit")} · ${c("credited")} ${nextYear}`}
            />

            <Card className="rounded-xl shadow-sm min-w-0">
              <CardContent className="space-y-3 p-4 sm:p-6 min-w-0">
                {([
                  [c("average"), money2(result.averageMinimumBalance), PiggyBank],
                  ...(classB
                    ? ([
                        [c("gross"), money2(result.grossDistribution), Coins],
                        [c("zakat"), `− ${money2(result.zakatDeducted)}`, Coins],
                      ] as const)
                    : []),
                  [c("perMonth"), money2(result.netDistribution / 12), CalendarDays],
                  [c("effective"), `${result.effectiveSenPerUnit.toFixed(2)}%`, Coins],
                ] as [string, string, typeof Coins][]).map(([label, value, Icon]) => (
                  <div key={label} className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 sm:px-4 py-3 min-w-0">
                    <span className="flex items-center gap-2 text-sm text-muted-foreground min-w-0 break-words">
                      <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                      {label}
                    </span>
                    <span className="font-semibold tabular-nums text-right break-words">{value}</span>
                  </div>
                ))}
                {result.monthsAboveLimit > 0 && <p className="text-xs text-muted-foreground">{c("aboveLimit")}</p>}
              </CardContent>
            </Card>

            <Card className="rounded-xl shadow-sm min-w-0">
              <CardContent className="p-4 sm:p-6 min-w-0">
                <h2 className="text-base font-semibold">{c("minimums")}</h2>
                <div className="mt-3 grid grid-cols-3 gap-2 text-sm sm:grid-cols-4">
                  {minimums.map((v, i) => (
                    <div key={i} className="rounded-lg bg-muted/50 px-2 py-1.5">
                      <span className="block text-xs text-muted-foreground">{MONTHS[locale][i]}</span>
                      <span className="tabular-nums">{money2(v)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <PartnerOfferSlot slot="asb" />

            <SeasonalSignup page="asb" />

            <Card className="rounded-xl shadow-sm min-w-0">
              <CardContent className="p-4 sm:p-6 min-w-0">
                <h2 className="text-base font-semibold">{c("history")}</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {ASB_DISTRIBUTIONS.map((d) => (
                    <li key={d.year} className="flex items-center justify-between gap-3">
                      <span>
                        {d.year}
                        {d.announced ? ` · ${formatRateDate(d.announced, locale)}` : ""}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="font-semibold tabular-nums">{d.senPerUnit.toFixed(2)} sen</span>
                        <a href={d.source} target="_blank" rel="noopener" className="text-xs text-muted-foreground underline">
                          {c("source")}
                        </a>
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <RelatedToolsCard currentHref="/asb-dividend" />
          </div>
        </div>
      </div>
    </div>
  );
}
