import { Gift, Landmark, PiggyBank, Receipt } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/hooks/use-locale";
import { CalculatorHero, HeadlineResult, MobileResultBar } from "@/components/CalculatorHero";
import { RelatedToolsCard } from "@/components/RelatedToolsCard";
import { PartnerOfferSlot } from "@/components/PartnerOfferSlot";
import { SeasonalSignup } from "@/components/SeasonalSignup";
import { recordServerEvent, track } from "@/lib/analytics";
import { calculateBonus } from "@/lib/bonus2027";
import { buildShareUrl, mergeFromUrl, numberField, useUrlSync, type UrlSchema } from "@/lib/urlState";
import type { Locale } from "@/lib/i18n";

interface BonusState {
  salary: number;
  bonus: number;
  epf: number;
  other: number;
}

const DEFAULTS: BonusState = { salary: 5_000, bonus: 10_000, epf: 11, other: 0 };

const URL_SCHEMA: UrlSchema<BonusState> = {
  salary: numberField("salary"),
  bonus: numberField("bonus"),
  epf: numberField("epf", { keepZero: true }),
  other: numberField("other"),
};

const L = (en: string, ms: string, id: string): Record<Locale, string> => ({ en, ms, id });

const COPY = {
  title: L("Bonus Calculator Malaysia 2027", "Kalkulator Bonus 2027", "Kalkulator Bonus Malaysia 2027"),
  subtitle: L(
    "What your bonus leaves you after EPF and tax, on the Budget 2027 rates.",
    "Berapa bonus yang tinggal selepas KWSP dan cukai, mengikut kadar Belanjawan 2027.",
    "Sisa bonus Anda setelah EPF dan pajak, dengan tarif Budget 2027 Malaysia.",
  ),
  badgeYear: L("YA 2027 rates", "Kadar TT 2027", "Tarif YA 2027"),
  badgePrivate: L("Runs in your browser", "Berjalan dalam pelayar anda", "Berjalan di browser Anda"),
  inputs: L("Your pay", "Gaji anda", "Gaji Anda"),
  salary: L("Monthly salary", "Gaji bulanan", "Gaji bulanan"),
  bonus: L("Bonus amount", "Jumlah bonus", "Jumlah bonus"),
  epf: L("Your EPF rate, %", "Kadar KWSP anda, %", "Tarif EPF Anda, %"),
  epfHint: L(
    "11% for most employees under 60. Bonuses attract EPF but not SOCSO, EIS or Lindung 24 Jam.",
    "11% bagi kebanyakan pekerja bawah 60 tahun. Bonus dikenakan KWSP tetapi tidak PERKESO, SIP atau Lindung 24 Jam.",
    "11% untuk kebanyakan pekerja di bawah 60 tahun.",
  ),
  other: L("Other reliefs for 2027", "Pelepasan lain bagi 2027", "Keringanan lain untuk 2027"),
  otherHint: L(
    "Spouse, children, insurance, lifestyle and so on. Personal relief (RM12,000), EPF and SOCSO are already counted.",
    "Pasangan, anak, insurans, gaya hidup dan sebagainya. Pelepasan individu (RM12,000), KWSP dan PERKESO sudah dikira.",
    "Pasangan, anak, asuransi dan lainnya. Keringanan pribadi, EPF dan SOCSO sudah dihitung.",
  ),
  result: L("Bonus in your pocket", "Bonus bersih anda", "Bonus bersih Anda"),
  deducted: L("goes to EPF and tax", "pergi kepada KWSP dan cukai", "untuk EPF dan pajak"),
  bonusEpf: L("EPF on the bonus", "KWSP atas bonus", "EPF atas bonus"),
  extraTax: L("Extra tax for the year", "Cukai tambahan setahun", "Pajak tambahan setahun"),
  topRate: L("Top band the bonus reaches", "Kadar tertinggi yang dicapai bonus", "Tarif tertinggi yang dicapai bonus"),
  months: L("Bonus in months of salary", "Bonus dalam bulan gaji", "Bonus dalam bulan gaji"),
  pcbNote: L(
    "Your employer deducts this extra tax as PCB, mostly in the bonus month. Your e-Filing settles the exact figure.",
    "Majikan memotong cukai tambahan ini sebagai PCB, kebanyakannya pada bulan bonus. e-Filing anda menentukan angka sebenar.",
    "Pemberi kerja memotong pajak tambahan ini sebagai PCB, sebagian besar di bulan bonus.",
  ),
  salaryLink: L("Work out your monthly take-home pay", "Kira gaji bersih bulanan anda", "Hitung gaji bersih bulanan"),
  savingsLink: L("Plan what to save from it", "Rancang simpanan daripada bonus", "Rencanakan tabungan dari bonus"),
  disclaimer: L(
    "An estimate on the Budget 2027 schedule passed by the Dewan Rakyat on 30 November 2026, for a Malaysian tax resident. LHDN's 2027 PCB tables may differ slightly.",
    "Anggaran mengikut jadual Belanjawan 2027 yang diluluskan Dewan Rakyat pada 30 November 2026, bagi pemastautin cukai Malaysia. Jadual PCB 2027 LHDN mungkin berbeza sedikit.",
    "Perkiraan dengan jadwal Budget 2027 Malaysia untuk penduduk pajak Malaysia.",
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

export default function BonusCalculator({ onCalculate }: Props = {}) {
  const { locale } = useLocale();
  const c = (key: keyof typeof COPY) => COPY[key][locale];
  const [initial] = useState<BonusState>(() => mergeFromUrl<BonusState>(DEFAULTS, URL_SCHEMA));
  const resultsRef = useRef<HTMLDivElement>(null);

  const [salaryInput, setSalaryInput] = useState(toInput(initial.salary));
  const [bonusInput, setBonusInput] = useState(toInput(initial.bonus));
  const [epfInput, setEpfInput] = useState(initial.epf > 0 ? String(initial.epf) : "0");
  const [otherInput, setOtherInput] = useState(toInput(initial.other));

  const salary = parseNumber(salaryInput);
  const bonus = parseNumber(bonusInput);
  const epf = Math.min(20, parseNumber(epfInput));
  const other = parseNumber(otherInput);
  const result = useMemo(
    () => calculateBonus({ monthlySalary: salary, bonus, epfRate: epf, otherReliefs: other }),
    [salary, bonus, epf, other],
  );

  const urlState = useMemo<BonusState>(() => ({ salary, bonus, epf, other }), [salary, bonus, epf, other]);
  useUrlSync(urlState, URL_SCHEMA);

  const isValid = salary > 0 && bonus > 0;
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    if (!isValid) return;
    const id = setTimeout(() => {
      const payload = {
        salary: Math.round(salary / 500) * 500,
        bonusMonths: result.bonusMonths,
        deductedPct: Math.round(result.deductedPct),
      };
      track("calculator_complete", { calculator: "bonus", ...payload });
      recordServerEvent({ calculator: "bonus", event: "calculator_complete", payload });
      onCalculate?.(
        `Bonus ${money(bonus)} on ${money(salary)}/month`,
        money(result.takeHome),
        buildShareUrl(urlState, URL_SCHEMA),
      );
    }, 2500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result.takeHome]);

  return (
    <div className="w-full">
      {isValid && <MobileResultBar label={c("result")} value={money(result.takeHome)} targetRef={resultsRef} />}
      <CalculatorHero category="Finance" title={c("title")} subtitle={c("subtitle")} badges={[c("badgeYear"), c("badgePrivate")]} />

      <div className="hk-container py-8 space-y-6 sm:space-y-8 min-w-0">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] min-w-0">
          <Card className="rounded-xl min-w-0">
            <CardContent className="space-y-5 p-4 sm:p-6">
              <h2 className="text-xl font-semibold">{c("inputs")}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <NumberField label={c("salary")} value={salaryInput} onChange={setSalaryInput} prefix="RM" />
                <NumberField label={c("bonus")} value={bonusInput} onChange={setBonusInput} prefix="RM" />
                <NumberField label={c("epf")} value={epfInput} onChange={setEpfInput} hint={c("epfHint")} />
                <NumberField label={c("other")} value={otherInput} onChange={setOtherInput} hint={c("otherHint")} prefix="RM" />
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200">
                <p>{c("disclaimer")}</p>
              </div>
            </CardContent>
          </Card>

          <div ref={resultsRef} className="space-y-6 min-w-0">
            <HeadlineResult
              label={c("result")}
              value={money(result.takeHome)}
              note={`${result.deductedPct.toFixed(1)}% ${c("deducted")}`}
            />

            <Card className="rounded-xl shadow-sm min-w-0">
              <CardContent className="space-y-3 p-4 sm:p-6 min-w-0">
                {([
                  [c("bonusEpf"), money(result.bonusEpf), PiggyBank],
                  [c("extraTax"), money(result.extraTax), Receipt],
                  [c("topRate"), `${Math.round(result.topRate * 100)}%`, Landmark],
                  [c("months"), result.bonusMonths.toFixed(1), Gift],
                ] as [string, string, typeof Gift][]).map(([label, value, Icon]) => (
                  <div key={label} className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 sm:px-4 py-3 min-w-0">
                    <span className="flex items-center gap-2 text-sm text-muted-foreground min-w-0 break-words">
                      <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                      {label}
                    </span>
                    <span className="font-semibold tabular-nums text-right break-words">{value}</span>
                  </div>
                ))}
                <p className="text-xs text-muted-foreground">{c("pcbNote")}</p>
              </CardContent>
            </Card>

            <PartnerOfferSlot slot="bonus" />

            <SeasonalSignup page="bonus" />

            <Card className="rounded-xl shadow-sm min-w-0">
              <CardContent className="flex flex-wrap gap-3 p-4 sm:p-6">
                <Link href="/salary" className="text-sm font-medium text-primary underline underline-offset-4">
                  {c("salaryLink")}
                </Link>
                <Link href="/savings-goal" className="text-sm font-medium text-primary underline underline-offset-4">
                  {c("savingsLink")}
                </Link>
              </CardContent>
            </Card>

            <RelatedToolsCard currentHref="/bonus" />
          </div>
        </div>
      </div>
    </div>
  );
}
