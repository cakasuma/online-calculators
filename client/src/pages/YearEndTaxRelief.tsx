import { CalendarClock, Landmark, Receipt, TrendingDown } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useLocale } from "@/hooks/use-locale";
import { CalculatorHero, HeadlineResult, MobileResultBar } from "@/components/CalculatorHero";
import { RelatedToolsCard } from "@/components/RelatedToolsCard";
import { PartnerOfferSlot } from "@/components/PartnerOfferSlot";
import { SeasonalSignup } from "@/components/SeasonalSignup";
import { recordServerEvent, track } from "@/lib/analytics";
import {
  DEFAULT_RELIEFS_ALREADY,
  YEAR_END_ITEMS,
  calculateYearEndSaving,
  daysLeftInTaxYear,
  type YearEndItemKey,
} from "@/lib/yearEndRelief";
import { boolField, buildShareUrl, mergeFromUrl, numberField, useUrlSync, type UrlSchema } from "@/lib/urlState";
import type { Locale } from "@/lib/i18n";

interface YearEndState {
  income: number;
  already: number;
  lifestyle: number;
  sports: number;
  domesticTourism: number;
  medicalCheckup: number;
  prs: number;
  sspn: number;
  evCharging: number;
  zakat: number;
  spouse: boolean;
}


const MAX_LABEL: Record<Locale, string> = { en: "max", ms: "maks", id: "maks." };
const DEFAULTS: YearEndState = {
  income: 72_000,
  already: DEFAULT_RELIEFS_ALREADY,
  lifestyle: 2_500,
  sports: 0,
  domesticTourism: 0,
  medicalCheckup: 0,
  prs: 0,
  sspn: 0,
  evCharging: 0,
  zakat: 0,
  spouse: false,
};

const URL_SCHEMA: UrlSchema<YearEndState> = {
  income: numberField("income"),
  already: numberField("already", { keepZero: true }),
  lifestyle: numberField("lifestyle", { keepZero: true }),
  sports: numberField("sports"),
  domesticTourism: numberField("tourism"),
  medicalCheckup: numberField("checkup"),
  prs: numberField("prs"),
  sspn: numberField("sspn"),
  evCharging: numberField("ev"),
  zakat: numberField("zakat"),
  spouse: boolField("spouse"),
};

const L = (en: string, ms: string, id: string): Record<Locale, string> => ({ en, ms, id });

const COPY = {
  title: L(
    "Last-Minute Tax Relief Before 31 December",
    "Pelepasan Cukai Saat Akhir Sebelum 31 Disember",
    "Keringanan Pajak Malaysia Sebelum 31 Desember",
  ),
  subtitle: L(
    "What you can still pay this year to cut your YA 2026 tax, and how much it saves.",
    "Apa yang masih boleh dibayar tahun ini untuk mengurangkan cukai TT 2026, dan berapa yang dijimatkan.",
    "Apa yang masih bisa dibayar tahun ini untuk mengurangi pajak Malaysia YA 2026.",
  ),
  badgeYear: L("YA 2026 limits", "Had TT 2026", "Batas YA 2026"),
  badgePrivate: L("Runs in your browser", "Berjalan dalam pelayar anda", "Berjalan di browser Anda"),
  daysLeft: L("days left to pay", "hari lagi untuk membayar", "hari lagi untuk membayar"),
  lastDay: L("Today is the last day to pay", "Hari ini hari terakhir untuk membayar", "Hari ini hari terakhir untuk membayar"),
  closed: L(
    "The 2026 tax year has ended. Anything you pay now counts for YA 2027.",
    "Tahun taksiran 2026 sudah tamat. Bayaran sekarang dikira bagi TT 2027.",
    "Tahun pajak 2026 sudah berakhir. Pembayaran sekarang dihitung untuk YA 2027.",
  ),
  you: L("Your income this year", "Pendapatan anda tahun ini", "Penghasilan Anda tahun ini"),
  income: L("Total income for 2026", "Jumlah pendapatan 2026", "Total penghasilan 2026"),
  already: L("Reliefs you already claim", "Pelepasan yang sudah dituntut", "Keringanan yang sudah diklaim"),
  alreadyHint: L(
    "RM13,000 covers the RM9,000 personal relief and RM4,000 EPF. Add spouse, children or insurance if you claim them.",
    "RM13,000 merangkumi pelepasan individu RM9,000 dan KWSP RM4,000. Tambah pasangan, anak atau insurans jika anda menuntutnya.",
    "RM13.000 mencakup keringanan pribadi RM9.000 dan EPF RM4.000.",
  ),
  plan: L("What you'll pay before 31 December", "Apa yang akan dibayar sebelum 31 Disember", "Yang akan dibayar sebelum 31 Desember"),
  planHint: L(
    "Pay on or before 31 December 2026 and keep the receipt in your name. If you already used part of a relief this year, enter only the room left.",
    "Bayar pada atau sebelum 31 Disember 2026 dan simpan resit atas nama anda. Jika sebahagian pelepasan sudah digunakan tahun ini, masukkan baki had sahaja.",
    "Bayar paling lambat 31 Desember 2026 dan simpan kwitansi atas nama Anda.",
  ),
  spouse: L(
    "I claim spouse relief (spouse has no income)",
    "Saya tuntut pelepasan pasangan (pasangan tiada pendapatan)",
    "Saya klaim keringanan pasangan (pasangan tanpa penghasilan)",
  ),
  zakat: L("Zakat paid before 31 December", "Zakat dibayar sebelum 31 Disember", "Zakat dibayar sebelum 31 Desember"),
  zakatHint: L(
    "Zakat to your state zakat body is a rebate: RM1 of zakat cuts RM1 of tax.",
    "Zakat kepada pusat zakat negeri ialah rebat: RM1 zakat mengurangkan RM1 cukai.",
    "Zakat ke lembaga zakat negara bagian adalah rabat: RM1 zakat mengurangi RM1 pajak.",
  ),
  result: L("Tax you save", "Cukai yang dijimatkan", "Pajak yang dihemat"),
  topRate: L("your top tax band", "kadar cukai tertinggi anda", "tarif tertinggi Anda"),
  taxBefore: L("Tax without these", "Cukai tanpa semua ini", "Pajak tanpa ini"),
  taxAfter: L("Tax after", "Cukai selepas", "Pajak setelah"),
  extraRelief: L("Extra relief counted", "Pelepasan tambahan dikira", "Keringanan tambahan dihitung"),
  zakatRebate: L("Zakat rebate", "Rebat zakat", "Rabat zakat"),
  capNote: L("Capped at the limit", "Dihadkan pada had", "Dibatasi sampai batas"),
  perHundred: L(
    "Each RM100 of relief saves you",
    "Setiap RM100 pelepasan menjimatkan",
    "Setiap RM100 keringanan menghemat",
  ),
  spendWarning: L(
    "Only buy what you would buy anyway. Spending RM100 to save RM11 still costs you RM89.",
    "Beli hanya apa yang memang anda perlukan. Belanja RM100 untuk jimat RM11 tetap mengeluarkan RM89.",
    "Beli hanya yang memang Anda butuhkan. Belanja RM100 untuk hemat RM11 tetap keluar RM89.",
  ),
  fullTax: L("Work out your full income tax", "Kira cukai pendapatan penuh anda", "Hitung pajak penghasilan lengkap"),
  zakatCalc: L("Work out your zakat", "Kira zakat anda", "Hitung zakat Anda"),
  disclaimer: L(
    "An estimate using LHDN's YA 2026 relief limits. Check each relief's conditions in LHDN's guide before you claim it in e-Filing.",
    "Anggaran menggunakan had pelepasan LHDN bagi TT 2026. Semak syarat setiap pelepasan dalam panduan LHDN sebelum menuntutnya dalam e-Filing.",
    "Perkiraan dengan batas keringanan LHDN YA 2026. Cek syarat setiap keringanan sebelum klaim.",
  ),
};

const ITEM_COPY: Record<YearEndItemKey, { label: Record<Locale, string>; hint: Record<Locale, string> }> = {
  lifestyle: {
    label: L("Lifestyle", "Gaya hidup", "Gaya hidup"),
    hint: L(
      "Books, phone, computer or tablet, internet bills, self-improvement courses",
      "Buku, telefon pintar, komputer atau tablet, bil internet, kursus peningkatan diri",
      "Buku, ponsel, komputer atau tablet, tagihan internet, kursus",
    ),
  },
  sports: {
    label: L("Sports", "Sukan", "Olahraga"),
    hint: L(
      "Gym membership, sports equipment, court or facility rental, competition fees",
      "Keahlian gim, peralatan sukan, sewa gelanggang atau fasiliti, yuran pertandingan",
      "Keanggotaan gym, peralatan olahraga, sewa lapangan, biaya lomba",
    ),
  },
  domesticTourism: {
    label: L("Domestic tourism", "Pelancongan domestik", "Wisata domestik"),
    hint: L(
      "Entrance tickets to Malaysian tourist attractions, arts or cultural programmes. Hotels don't count",
      "Tiket masuk tarikan pelancongan di Malaysia, program seni atau budaya. Hotel tidak dikira",
      "Tiket masuk objek wisata di Malaysia, program seni atau budaya. Hotel tidak termasuk",
    ),
  },
  medicalCheckup: {
    label: L("Medical check-up", "Pemeriksaan kesihatan", "Pemeriksaan kesehatan"),
    hint: L(
      "Full check-up, screening tests or mental health consultation, inside the RM10,000 medical relief",
      "Pemeriksaan penuh, ujian saringan atau konsultasi kesihatan mental, dalam pelepasan perubatan RM10,000",
      "Pemeriksaan lengkap, tes skrining atau konsultasi kesehatan mental",
    ),
  },
  prs: {
    label: L("Private Retirement Scheme (PRS)", "Skim Persaraan Swasta (PRS)", "Skema Pensiun Swasta (PRS)"),
    hint: L(
      "Your own contribution to an approved PRS fund",
      "Caruman anda sendiri ke dana PRS yang diluluskan",
      "Kontribusi Anda ke dana PRS yang disetujui",
    ),
  },
  sspn: {
    label: L("SSPN for your child", "SSPN untuk anak", "SSPN untuk anak"),
    hint: L(
      "Net deposit this year: deposits minus withdrawals",
      "Simpanan bersih tahun ini: simpanan tolak pengeluaran",
      "Setoran bersih tahun ini: setoran dikurangi penarikan",
    ),
  },
  evCharging: {
    label: L("EV charger, CCTV or food waste machine", "Pengecas EV, CCTV atau mesin sisa makanan", "Pengisi daya EV, CCTV atau mesin sisa makanan"),
    hint: L(
      "Buying and installing at home",
      "Pembelian dan pemasangan di rumah",
      "Pembelian dan pemasangan di rumah",
    ),
  },
};

const money = (value: number) =>
  new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR", maximumFractionDigits: 2 }).format(
    Number.isFinite(value) ? value : 0,
  );

function parseAmount(value: string): number {
  const n = Number(value.replace(/[,\s_]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

const toInput = (n: number) => (n > 0 ? new Intl.NumberFormat("en-MY", { maximumFractionDigits: 2 }).format(n) : "");

function AmountField({ label, value, onChange, hint, cap }: { label: string; value: string; onChange: (v: string) => void; hint?: string; cap?: string }) {
  return (
    <label className="block space-y-2">
      <span className="flex items-baseline justify-between gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
        <span>{label}</span>
        {cap ? <span className="text-xs font-normal text-muted-foreground">{cap}</span> : null}
      </span>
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
      {hint ? <span className="block text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

interface Props {
  onCalculate?: (expression: string, result: string, url?: string) => void;
}

export default function YearEndTaxRelief({ onCalculate }: Props = {}) {
  const { locale } = useLocale();
  const c = (key: keyof typeof COPY) => COPY[key][locale];
  const [initial] = useState<YearEndState>(() => mergeFromUrl<YearEndState>(DEFAULTS, URL_SCHEMA));
  const resultsRef = useRef<HTMLDivElement>(null);

  const [incomeInput, setIncomeInput] = useState(toInput(initial.income));
  const [alreadyInput, setAlreadyInput] = useState(toInput(initial.already));
  const [itemInputs, setItemInputs] = useState<Record<YearEndItemKey, string>>(() => ({
    lifestyle: toInput(initial.lifestyle),
    sports: toInput(initial.sports),
    domesticTourism: toInput(initial.domesticTourism),
    medicalCheckup: toInput(initial.medicalCheckup),
    prs: toInput(initial.prs),
    sspn: toInput(initial.sspn),
    evCharging: toInput(initial.evCharging),
  }));
  const [zakatInput, setZakatInput] = useState(toInput(initial.zakat));
  const [spouse, setSpouse] = useState(initial.spouse);
  const [days] = useState(() => daysLeftInTaxYear(new Date()));

  const extras = useMemo(
    () =>
      Object.fromEntries(YEAR_END_ITEMS.map(({ key }) => [key, parseAmount(itemInputs[key])])) as Record<YearEndItemKey, number>,
    [itemInputs],
  );
  const income = parseAmount(incomeInput);
  const already = parseAmount(alreadyInput);
  const zakat = parseAmount(zakatInput);
  const result = useMemo(
    () => calculateYearEndSaving({ annualIncome: income, reliefsAlready: already, extras, zakat, spouseRebate: spouse }),
    [income, already, extras, zakat, spouse],
  );

  const urlState = useMemo<YearEndState>(
    () => ({ income, already, zakat, spouse, ...extras }),
    [income, already, zakat, spouse, extras],
  );
  useUrlSync(urlState, URL_SCHEMA);

  const isValid = income > 0;
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    if (!isValid) return;
    const id = setTimeout(() => {
      const payload = {
        income: Math.round(income / 1000) * 1000,
        extraRelief: Math.round(result.extraRelief),
        saved: Math.round(result.totalSaved),
      };
      track("calculator_complete", { calculator: "yearend", ...payload });
      recordServerEvent({ calculator: "yearend", event: "calculator_complete", payload });
      onCalculate?.(
        `Year-end relief • ${money(result.extraRelief)} extra`,
        money(result.totalSaved),
        buildShareUrl(urlState, URL_SCHEMA),
      );
    }, 2500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result.totalSaved, result.extraRelief]);

  const countdown = days === 0 ? c("closed") : days === 1 ? c("lastDay") : `${days} ${c("daysLeft")}`;
  const ratePct = Math.round(result.marginalRate * 100);

  return (
    <div className="w-full">
      {isValid && <MobileResultBar label={c("result")} value={money(result.totalSaved)} targetRef={resultsRef} />}
      <CalculatorHero category="Finance" title={c("title")} subtitle={c("subtitle")} badges={[c("badgeYear"), c("badgePrivate")]} />

      <div className="hk-container py-8 space-y-6 sm:space-y-8 min-w-0">
        <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.04] px-4 py-3 text-sm font-medium">
          <CalendarClock className="h-5 w-5 flex-shrink-0 text-primary" aria-hidden="true" />
          <span>{countdown}</span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] min-w-0">
          <Card className="rounded-xl min-w-0">
            <CardContent className="space-y-6 p-4 sm:p-6">
              <section className="space-y-4">
                <h2 className="text-xl font-semibold">{c("you")}</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <AmountField label={c("income")} value={incomeInput} onChange={setIncomeInput} />
                  <AmountField label={c("already")} value={alreadyInput} onChange={setAlreadyInput} hint={c("alreadyHint")} />
                </div>
                <label className="flex items-center justify-between gap-3 rounded-xl bg-muted/40 px-4 py-3">
                  <span className="text-sm font-medium">{c("spouse")}</span>
                  <Switch checked={spouse} onCheckedChange={setSpouse} />
                </label>
              </section>

              <section className="space-y-4">
                <h2 className="text-xl font-semibold">{c("plan")}</h2>
                <p className="text-xs text-muted-foreground">{c("planHint")}</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {YEAR_END_ITEMS.map(({ key, cap }) => (
                    <AmountField
                      key={key}
                      label={ITEM_COPY[key].label[locale]}
                      hint={ITEM_COPY[key].hint[locale]}
                      cap={`${MAX_LABEL[locale]} ${money(cap)}`}
                      value={itemInputs[key]}
                      onChange={(v) => setItemInputs((prev) => ({ ...prev, [key]: v }))}
                    />
                  ))}
                </div>
                <AmountField label={c("zakat")} value={zakatInput} onChange={setZakatInput} hint={c("zakatHint")} />
              </section>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200">
                <p>{c("disclaimer")}</p>
              </div>
            </CardContent>
          </Card>

          <div ref={resultsRef} className="space-y-6 min-w-0">
            <HeadlineResult label={c("result")} value={money(result.totalSaved)} note={`${ratePct}% · ${c("topRate")}`} />

            <Card className="rounded-xl shadow-sm min-w-0">
              <CardContent className="space-y-3 p-4 sm:p-6 min-w-0">
                {([
                  [c("taxBefore"), money(result.taxBefore), Landmark],
                  [c("extraRelief"), money(result.extraRelief), Receipt],
                  ...(result.zakatRebate > 0 ? ([[c("zakatRebate"), `− ${money(result.zakatRebate)}`, Receipt]] as const) : []),
                  [c("taxAfter"), money(result.taxAfter), TrendingDown],
                  [c("perHundred"), money(result.marginalRate * 100), TrendingDown],
                ] as [string, string, typeof Landmark][]).map(([label, value, Icon]) => (
                  <div key={label} className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 sm:px-4 py-3 min-w-0">
                    <span className="flex items-center gap-2 text-sm text-muted-foreground min-w-0 break-words">
                      <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                      {label}
                    </span>
                    <span className="font-semibold tabular-nums text-right break-words">{value}</span>
                  </div>
                ))}
                {result.lines.some((l) => l.entered > l.counted) && (
                  <p className="text-xs text-muted-foreground">
                    {c("capNote")}:{" "}
                    {result.lines
                      .filter((l) => l.entered > l.counted)
                      .map((l) => `${ITEM_COPY[l.key].label[locale]} ${money(l.cap)}`)
                      .join(", ")}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">{c("spendWarning")}</p>
              </CardContent>
            </Card>

            <PartnerOfferSlot slot="taxrelief" />

            <SeasonalSignup page="yearend" />

            <Card className="rounded-xl shadow-sm min-w-0">
              <CardContent className="flex flex-wrap gap-3 p-4 sm:p-6">
                <Link href="/income-tax" className="text-sm font-medium text-primary underline underline-offset-4">
                  {c("fullTax")}
                </Link>
                <Link href="/zakat" className="text-sm font-medium text-primary underline underline-offset-4">
                  {c("zakatCalc")}
                </Link>
              </CardContent>
            </Card>

            <RelatedToolsCard currentHref="/year-end-tax-relief" />
          </div>
        </div>
      </div>
    </div>
  );
}
