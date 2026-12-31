import { CalendarClock, ExternalLink, Landmark, Receipt, Wallet } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/hooks/use-locale";
import { CalculatorHero, HeadlineResult, MobileResultBar } from "@/components/CalculatorHero";
import { RelatedToolsCard } from "@/components/RelatedToolsCard";
import { SeasonalSignup } from "@/components/SeasonalSignup";
import { recordServerEvent, track } from "@/lib/analytics";
import { buildShareUrl, mergeFromUrl, stringField, useUrlSync, type UrlSchema } from "@/lib/urlState";
import {
  ZAKAT_STATES,
  ZAKAT_STATES_CHECKED,
  calculateIncomeZakat,
  nisabFromGoldPrice,
  stateById,
  stateText,
  totalDeductions,
  type StateId,
  type ZakatStateInfo,
} from "@/lib/zakatPendapatan";
import type { Locale } from "@/lib/i18n";

interface PageState {
  negeri: string;
  method: string;
  monthly: string;
  extra: string;
  nisab: string;
  self: string;
  spouseRate: string;
  spouses: string;
  childRate: string;
  children: string;
  epf: string;
  parents: string;
  other: string;
}

const URL_SCHEMA: UrlSchema<PageState> = {
  negeri: stringField("negeri"),
  method: stringField("kaedah"),
  monthly: stringField("gaji"),
  extra: stringField("lain"),
  nisab: stringField("nisab"),
  self: stringField("diri"),
  spouseRate: stringField("pasR"),
  spouses: stringField("pas"),
  childRate: stringField("anakR"),
  children: stringField("anak"),
  epf: stringField("kwsp"),
  parents: stringField("ibubapa"),
  other: stringField("lainT"),
};

const L = (en: string, ms: string, id = en): Record<Locale, string> => ({ en, ms, id });

const COPY = {
  title: L("Zakat on Income by State 2027", "Kalkulator Zakat Pendapatan Ikut Negeri 2027"),
  subtitle: L(
    "Your yearly and monthly income zakat with your state's nisab and method, before Ramadan.",
    "Zakat pendapatan setahun dan sebulan mengikut nisab dan kaedah negeri anda, sebelum Ramadan.",
  ),
  badgeStates: L("14 state zakat bodies", "14 badan zakat negeri"),
  badgePrivate: L("Runs in your browser", "Berjalan dalam pelayar anda"),
  inputs: L("Your income", "Pendapatan anda"),
  state: L("Your state zakat body", "Badan zakat negeri anda"),
  monthly: L("Monthly gross salary", "Gaji kasar bulanan"),
  monthlyHint: L("Basic pay plus fixed allowances, before EPF and tax.", "Gaji pokok dan elaun tetap, sebelum KWSP dan cukai."),
  extra: L("Other income for the year", "Pendapatan lain setahun"),
  extraHint: L("Bonus, side income, rental, freelance fees.", "Bonus, pendapatan sampingan, sewa, upah bebas."),
  method: L("Method", "Kaedah"),
  gross: L("Gross income, no deductions", "Pendapatan kasar, tanpa tolakan"),
  net: L("Net income, after allowed deductions", "Pendapatan bersih, dengan tolakan"),
  methodUnconfirmed: L(
    "We couldn't confirm on this body's site whether it accepts this method. Check with it before you pay.",
    "Kami tidak dapat mengesahkan di laman badan ini sama ada kaedah ini diterima. Semak dengan badan zakat sebelum membayar.",
  ),
  deductions: L("Allowed deductions, per year", "Tolakan dibenarkan, setahun"),
  self: L("Yourself", "Diri sendiri"),
  spouseRate: L("Per spouse", "Seorang pasangan"),
  spouses: L("Number of spouses", "Bilangan pasangan"),
  childRate: L("Per child", "Seorang anak"),
  children: L("Number of children", "Bilangan anak"),
  epf: L("Your EPF for the year", "KWSP anda setahun"),
  epfHint: L("Usually 11% of gross salary. Tap to fill.", "Biasanya 11% daripada gaji kasar. Tekan untuk isi."),
  parents: L("Support to parents", "Pemberian kepada ibu bapa"),
  other: L("Other allowed items", "Perkara lain yang dibenarkan"),
  otherHint: L("Tabung Haji, medical, education, as your state allows.", "Tabung Haji, perubatan, pendidikan, mengikut negeri anda."),
  blankRate: L(
    "Your state doesn't publish this amount on a page we could read, so it starts blank. Use the figure from its own calculator.",
    "Negeri anda tidak menerbitkan amaun ini di laman yang dapat kami baca, jadi ia dibiarkan kosong. Gunakan angka daripada kalkulator rasminya.",
  ),
  exampleRates: L(
    "These amounts come from a worked example on the state's site, not a fixed rate list.",
    "Amaun ini daripada contoh pengiraan di laman negeri, bukan senarai kadar tetap.",
  ),
  nisab: L("Nisab for the year", "Nisab setahun"),
  nisabGold: L(
    "This state shows no ringgit nisab we could read, so this is 85 g of gold at today's price. Edit it to your state's figure.",
    "Negeri ini tidak memaparkan nisab dalam ringgit yang dapat kami baca, jadi ini ialah 85 gram emas pada harga hari ini. Ubah kepada angka negeri anda.",
  ),
  nisabNone: L(
    "Enter your state's nisab. Leave it blank to skip the nisab check.",
    "Masukkan nisab negeri anda. Biarkan kosong untuk melangkau semakan nisab.",
  ),
  result: L("Zakat on your income this year", "Zakat pendapatan anda tahun ini"),
  monthlyResult: L("Monthly, by salary deduction", "Sebulan, melalui potongan gaji"),
  base: L("Amount zakat is worked out on", "Amaun yang dikira zakat"),
  nisabStatus: L("Nisab check", "Semakan nisab"),
  meets: L("Reaches the nisab", "Mencapai nisab"),
  below: L("Below the nisab by", "Di bawah nisab sebanyak"),
  noNisab: L("Not checked, no nisab entered", "Tidak disemak, tiada nisab"),
  belowNote: L(
    "Below the nisab, zakat on income isn't due. You can still give sedekah, or pay zakat by choice if your state accepts it.",
    "Di bawah nisab, zakat pendapatan tidak wajib. Anda masih boleh bersedekah, atau membayar zakat secara sukarela jika negeri anda menerimanya.",
  ),
  rebate: L(
    "Zakat paid to your state zakat body, with its receipt, is a rebate on your income tax, up to the tax you owe for the year.",
    "Zakat yang dibayar kepada badan zakat negeri, dengan resitnya, menjadi rebat cukai pendapatan, sehingga jumlah cukai anda bagi tahun itu.",
  ),
  stateCard: L("About your state", "Tentang negeri anda"),
  body: L("Zakat body", "Badan zakat"),
  latestNisab: L("Latest nisab we read", "Nisab terkini yang kami baca"),
  notPublished: L("Not shown on its site", "Tidak dipaparkan di lamannya"),
  methods: L("Methods", "Kaedah"),
  yes: L("Accepted", "Diterima"),
  unknown: L("Not stated on its site", "Tidak dinyatakan di lamannya"),
  pay: L("Pay or set up salary deduction at", "Bayar atau daftar potongan gaji di"),
  source: L("Official page", "Laman rasmi"),
  checked: L("Checked on 31 December 2026. No state had published its 2027 nisab yet, so these are the latest figures. We'll update them as states publish.", "Disemak pada 31 Disember 2026. Belum ada negeri yang menerbitkan nisab 2027, jadi ini angka terkini. Kami akan mengemas kininya apabila negeri menerbitkan."),
  disclaimer: L(
    "An estimate to help you plan. Your state zakat body's own assessment decides what you pay. Ask it if your situation is unusual.",
    "Anggaran untuk membantu anda merancang. Taksiran badan zakat negeri anda yang menentukan jumlah sebenar. Tanya badan zakat jika keadaan anda luar biasa.",
  ),
  wealthLink: L("Zakat on savings, gold and investments", "Zakat simpanan, emas dan pelaburan"),
  taxLink: L("See the rebate in your income tax", "Lihat rebat dalam cukai pendapatan anda"),
};

const money = (value: number) =>
  new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR", maximumFractionDigits: 2 }).format(
    Number.isFinite(value) ? value : 0,
  );

function parseNumber(value: string): number {
  const n = Number(String(value ?? "").replace(/[,\s_]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

const toInput = (n: number | null | undefined) =>
  n != null && n > 0 ? new Intl.NumberFormat("en-MY", { maximumFractionDigits: 2 }).format(n) : "";

function ratesFor(info: ZakatStateInfo) {
  return {
    self: toInput(info.deductions?.self),
    spouseRate: toInput(info.deductions?.spouse),
    childRate: toInput(info.deductions?.child),
  };
}

function defaultsFor(id: StateId): PageState {
  const info = stateById(id);
  return {
    negeri: id,
    method: info.gross === true ? "gross" : "net",
    monthly: "5,000",
    extra: "",
    nisab: toInput(info.nisab),
    ...ratesFor(info),
    spouses: "0",
    children: "0",
    epf: "",
    parents: "",
    other: "",
  };
}

function NumberField({
  label,
  value,
  onChange,
  hint,
  prefix,
  onHintClick,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  prefix?: string;
  onHintClick?: () => void;
}) {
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
          onBlur={() => onChange(toInput(parseNumber(value)) || (prefix ? "" : "0"))}
          className={`w-full rounded-xl border border-slate-200 bg-white py-3 ${prefix ? "pl-12" : "pl-4"} pr-4 text-base shadow-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10 dark:border-slate-800 dark:bg-slate-950`}
        />
      </div>
      {hint ? (
        onHintClick ? (
          <button type="button" onClick={onHintClick} className="text-left text-xs text-primary underline underline-offset-2">
            {hint}
          </button>
        ) : (
          <span className="block text-xs text-muted-foreground">{hint}</span>
        )
      ) : null}
    </label>
  );
}

interface Props {
  onCalculate?: (expression: string, result: string, url?: string) => void;
}

export default function ZakatPendapatanCalculator({ onCalculate }: Props = {}) {
  const { locale } = useLocale();
  const c = (key: keyof typeof COPY) => COPY[key][locale];
  const [s, setS] = useState<PageState>(() => {
    const fromUrl = mergeFromUrl<PageState>(defaultsFor("selangor"), URL_SCHEMA);
    return fromUrl.negeri === "selangor" ? fromUrl : mergeFromUrl<PageState>(defaultsFor(stateById(fromUrl.negeri).id), URL_SCHEMA);
  });
  useUrlSync(s, URL_SCHEMA);
  const set = <K extends keyof PageState>(key: K, value: PageState[K]) => setS((prev) => ({ ...prev, [key]: value }));

  const info = stateById(s.negeri);
  const resultsRef = useRef<HTMLDivElement>(null);

  // States with no readable ringgit nisab fall back to 85 g of gold at today's price.
  const [goldNisab, setGoldNisab] = useState(0);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/metal-prices?currency=MYR")
      .then((r) => r.json())
      .then((data: { goldPerGram?: number }) => {
        if (!cancelled && data.goldPerGram && data.goldPerGram > 0) setGoldNisab(nisabFromGoldPrice(data.goldPerGram));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    if (info.nisab === null && goldNisab > 0 && s.nisab === "") set("nisab", toInput(goldNisab));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goldNisab, info.id]);

  function chooseState(id: string) {
    const next = stateById(id);
    setS((prev) => ({
      ...prev,
      negeri: next.id,
      method: next.gross === true ? prev.method : "net",
      nisab: next.nisab !== null ? toInput(next.nisab) : toInput(goldNisab),
      ...ratesFor(next),
    }));
  }

  const monthly = parseNumber(s.monthly);
  const annualIncome = monthly * 12 + parseNumber(s.extra);
  const method = s.method === "net" ? "net" : "gross";
  const deductions = totalDeductions({
    self: parseNumber(s.self),
    spouseRate: parseNumber(s.spouseRate),
    spouses: parseNumber(s.spouses),
    childRate: parseNumber(s.childRate),
    children: parseNumber(s.children),
    epf: parseNumber(s.epf),
    parents: parseNumber(s.parents),
    other: parseNumber(s.other),
  });
  const nisab = parseNumber(s.nisab);
  const result = useMemo(
    () => calculateIncomeZakat({ annualIncome, method, deductions, nisab }),
    [annualIncome, method, deductions, nisab],
  );

  const isValid = annualIncome > 0;
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (!isValid) return;
    const id = setTimeout(() => {
      const payload = { state: info.id, method, meetsNisab: result.meetsNisab, income: Math.round(annualIncome / 6000) * 6000 };
      track("calculator_complete", { calculator: "zakatincome", ...payload });
      recordServerEvent({ calculator: "zakatincome", event: "calculator_complete", payload });
      onCalculate?.(
        `Zakat pendapatan ${stateText(info.name, locale)}, ${money(annualIncome)}/yr`,
        money(result.yearly),
        buildShareUrl(s, URL_SCHEMA),
      );
    }, 2500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result.yearly, info.id]);

  const methodSupported = method === "gross" ? info.gross : info.net;
  const d = info.deductions;
  const nisabHint = info.nisab !== null ? stateText(info.nisabLabel, locale) : goldNisab > 0 ? c("nisabGold") : c("nisabNone");

  return (
    <div className="w-full">
      {isValid && <MobileResultBar label={c("result")} value={money(result.yearly)} targetRef={resultsRef} />}
      <CalculatorHero category="Islamic & Planning" title={c("title")} subtitle={c("subtitle")} badges={[c("badgeStates"), c("badgePrivate")]} />

      <div className="hk-container py-8 space-y-6 sm:space-y-8 min-w-0">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] min-w-0">
          <Card className="rounded-xl min-w-0">
            <CardContent className="space-y-5 p-4 sm:p-6">
              <h2 className="text-xl font-semibold">{c("inputs")}</h2>

              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{c("state")}</span>
                <select
                  value={info.id}
                  onChange={(e) => chooseState(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 px-4 text-base shadow-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 dark:border-slate-800 dark:bg-slate-950"
                  data-testid="select-zakat-state"
                >
                  {ZAKAT_STATES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {stateText(st.name, locale)}, {st.body}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <NumberField label={c("monthly")} value={s.monthly} onChange={(v) => set("monthly", v)} hint={c("monthlyHint")} prefix="RM" />
                <NumberField label={c("extra")} value={s.extra} onChange={(v) => set("extra", v)} hint={c("extraHint")} prefix="RM" />
              </div>

              <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">{c("method")}</legend>
                {(["gross", "net"] as const).map((m) => (
                  <label key={m} className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-800 cursor-pointer">
                    <input type="radio" name="zakat-method" value={m} checked={method === m} onChange={() => set("method", m)} />
                    <span>{c(m)}</span>
                  </label>
                ))}
                {methodSupported !== true ? <p className="text-xs text-amber-700 dark:text-amber-300">{c("methodUnconfirmed")}</p> : null}
              </fieldset>

              {method === "net" ? (
                <div className="space-y-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="text-sm font-semibold">{c("deductions")}</h3>
                  {d?.basis === "example" ? <p className="text-xs text-muted-foreground">{c("exampleRates")}</p> : null}
                  {!d || d.self === null || d.spouse === null || d.child === null ? (
                    <p className="text-xs text-muted-foreground">{c("blankRate")}</p>
                  ) : null}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <NumberField label={c("self")} value={s.self} onChange={(v) => set("self", v)} prefix="RM" />
                    <NumberField label={c("parents")} value={s.parents} onChange={(v) => set("parents", v)} prefix="RM" />
                    <NumberField label={c("spouseRate")} value={s.spouseRate} onChange={(v) => set("spouseRate", v)} prefix="RM" />
                    <NumberField label={c("spouses")} value={s.spouses} onChange={(v) => set("spouses", v)} />
                    <NumberField label={c("childRate")} value={s.childRate} onChange={(v) => set("childRate", v)} prefix="RM" />
                    <NumberField label={c("children")} value={s.children} onChange={(v) => set("children", v)} />
                    <NumberField
                      label={c("epf")}
                      value={s.epf}
                      onChange={(v) => set("epf", v)}
                      prefix="RM"
                      hint={c("epfHint")}
                      onHintClick={() => set("epf", toInput(Math.round(monthly * 12 * 0.11)))}
                    />
                    <NumberField label={c("other")} value={s.other} onChange={(v) => set("other", v)} prefix="RM" hint={c("otherHint")} />
                  </div>
                  {d ? <p className="text-xs text-muted-foreground">{stateText(d.note, locale)}</p> : null}
                </div>
              ) : null}

              <NumberField label={c("nisab")} value={s.nisab} onChange={(v) => set("nisab", v)} prefix="RM" hint={nisabHint} />

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200">
                <p>{c("disclaimer")}</p>
              </div>
            </CardContent>
          </Card>

          <div ref={resultsRef} className="space-y-6 min-w-0">
            <HeadlineResult
              label={c("result")}
              value={money(result.yearly)}
              note={`${money(result.monthly)} ${locale === "ms" ? "sebulan" : "a month"}`}
            />

            <Card className="rounded-xl shadow-sm min-w-0">
              <CardContent className="space-y-3 p-4 sm:p-6 min-w-0">
                {([
                  [c("base"), money(result.base), Wallet],
                  [c("monthlyResult"), money(result.monthly), CalendarClock],
                  [
                    c("nisabStatus"),
                    nisab === 0 ? c("noNisab") : result.meetsNisab ? c("meets") : `${c("below")} ${money(result.shortfall)}`,
                    Landmark,
                  ],
                ] as [string, string, typeof Wallet][]).map(([label, value, Icon]) => (
                  <div key={label} className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 sm:px-4 py-3 min-w-0">
                    <span className="flex items-center gap-2 text-sm text-muted-foreground min-w-0 break-words">
                      <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                      {label}
                    </span>
                    <span className="font-semibold tabular-nums text-right break-words">{value}</span>
                  </div>
                ))}
                {!result.meetsNisab && isValid && nisab > 0 ? <p className="text-xs text-muted-foreground">{c("belowNote")}</p> : null}
                <p className="flex gap-2 text-xs text-muted-foreground">
                  <Receipt className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  {c("rebate")}
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-xl shadow-sm min-w-0">
              <CardContent className="space-y-3 p-4 sm:p-6 text-sm min-w-0">
                <h2 className="text-base font-semibold">
                  {c("stateCard")}: {stateText(info.name, locale)}
                </h2>
                <dl className="space-y-2">
                  <div>
                    <dt className="text-muted-foreground">{c("body")}</dt>
                    <dd className="font-medium">{info.body}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{c("latestNisab")}</dt>
                    <dd className="font-medium">
                      {info.nisab !== null ? money(info.nisab) : c("notPublished")}{" "}
                      <span className="font-normal text-muted-foreground">({stateText(info.nisabLabel, locale)})</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{c("methods")}</dt>
                    <dd>
                      {c("gross")}: {info.gross === true ? c("yes") : c("unknown")}
                      <br />
                      {c("net")}: {info.net === true ? c("yes") : c("unknown")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{c("pay")}</dt>
                    <dd>{info.payName}</dd>
                  </div>
                </dl>
                <a
                  href={info.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary underline underline-offset-4"
                >
                  {c("source")} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <p className="text-xs text-muted-foreground" data-checked={ZAKAT_STATES_CHECKED}>
                  {c("checked")}
                </p>
              </CardContent>
            </Card>

            <SeasonalSignup page="zakatincome" getContext={() => ({ state: info.id })} />

            <Card className="rounded-xl shadow-sm min-w-0">
              <CardContent className="flex flex-wrap gap-3 p-4 sm:p-6">
                <Link href="/zakat" className="text-sm font-medium text-primary underline underline-offset-4">
                  {c("wealthLink")}
                </Link>
                <Link href="/income-tax" className="text-sm font-medium text-primary underline underline-offset-4">
                  {c("taxLink")}
                </Link>
              </CardContent>
            </Card>

            <RelatedToolsCard currentHref="/zakat-pendapatan" />
          </div>
        </div>
      </div>
    </div>
  );
}
