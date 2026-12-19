import { useState, useCallback, useEffect, useRef } from "react";
import { Link } from "wouter";
import { AlertTriangle, Info, Printer, Users, BookOpen, Share2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/hooks/use-locale";
import { CalculatorHero } from "@/components/CalculatorHero";
import { recordServerEvent, track } from "@/lib/analytics";
import { TermTooltip } from "@/components/TermTooltip";
import { LeadCaptureCard } from "@/components/LeadCaptureCard";
import { ShareButton } from "@/components/ShareButton";
import { SaveButton } from "@/components/SaveButton";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { formatInputValue, formatCurrency, type TranslationKey } from "@/lib/i18n";
import {
  boolField,
  buildShareUrl,
  mergeFromUrl,
  numberField,
  stringField,
  urlHasSchemaParams,
  useUrlSync,
  type UrlSchema,
} from "@/lib/urlState";
import { downloadFaraidPdf } from "@/lib/pdf/faraidPdf";
import { Download } from "lucide-react";
import { computeDistribution, type FormState, type ComputedHeir, type DistributionResult } from "@/lib/faraid";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface Props {
  onCalculate: (expression: string, result: string, url?: string) => void;
}

// ─── Currencies ───────────────────────────────────────────────────────────────
const CURRENCIES = [
  { code: "MYR", symbol: "RM" },
  { code: "IDR", symbol: "Rp" },
  { code: "USD", symbol: "$" },
  { code: "SAR", symbol: "﷼" },
  { code: "SGD", symbol: "S$" },
  { code: "GBP", symbol: "£" },
];

// ─── Chart colours ────────────────────────────────────────────────────────────
const CHART_COLORS = [
  "#0EA5E9", "#8B5CF6", "#10B981", "#F97316",
  "#EC4899", "#F59E0B", "#6366F1", "#06B6D4",
  "#EF4444", "#84CC16",
];

interface ValidationErrors {
  totalEstate?: string;
  debtsAndExpenses?: string;
  wasiyyah?: string;
  heirs?: string;
}

// ─── URL state schema ─────────────────────────────────────────────────────────
const FARAID_URL_SCHEMA: UrlSchema<FormState> = {
  totalEstate: stringField<FormState, "totalEstate">("est"),
  debtsAndExpenses: stringField<FormState, "debtsAndExpenses">("debt"),
  wasiyyah: stringField<FormState, "wasiyyah">("wsy"),
  currency: stringField<FormState, "currency">("cur"),
  hasHusband: boolField<FormState, "hasHusband">("h"),
  numberOfWives: numberField<FormState, "numberOfWives">("nw"),
  hasFather: boolField<FormState, "hasFather">("f"),
  hasPaternalGrandfather: boolField<FormState, "hasPaternalGrandfather">("pgf"),
  hasPaternalGrandmother: boolField<FormState, "hasPaternalGrandmother">("pgm"),
  hasMother: boolField<FormState, "hasMother">("m"),
  hasMaternalGrandmother: boolField<FormState, "hasMaternalGrandmother">("mgm"),
  sons: numberField<FormState, "sons">("s"),
  daughters: numberField<FormState, "daughters">("d"),
  grandsons: numberField<FormState, "grandsons">("gs"),
  granddaughters: numberField<FormState, "granddaughters">("gd"),
  fullBrothers: numberField<FormState, "fullBrothers">("fb"),
  fullSisters: numberField<FormState, "fullSisters">("fs"),
  paternalBrothers: numberField<FormState, "paternalBrothers">("pb"),
  paternalSisters: numberField<FormState, "paternalSisters">("ps"),
  maternalBrothers: numberField<FormState, "maternalBrothers">("mb"),
  maternalSisters: numberField<FormState, "maternalSisters">("ms"),
  hasConsanguineMale: boolField<FormState, "hasConsanguineMale">("cm"),
};

// ─── Initial form ─────────────────────────────────────────────────────────────
const initialForm: FormState = {
  totalEstate: "",
  debtsAndExpenses: "",
  wasiyyah: "",
  currency: "MYR",
  hasHusband: false,
  numberOfWives: 0,
  hasFather: false,
  hasPaternalGrandfather: false,
  hasPaternalGrandmother: false,
  hasMother: false,
  hasMaternalGrandmother: false,
  sons: 0,
  daughters: 0,
  grandsons: 0,
  granddaughters: 0,
  fullBrothers: 0,
  fullSisters: 0,
  paternalBrothers: 0,
  paternalSisters: 0,
  maternalBrothers: 0,
  maternalSisters: 0,
  hasConsanguineMale: false,
};


// ─── Counter component ────────────────────────────────────────────────────────
function Counter({
  value,
  onChange,
  max = 20,
}: {
  value: number;
  onChange: (n: number) => void;
  max?: number;
}) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <button
        type="button"
        onClick={() => onChange(Math.max(0, value - 1))}
        className="w-11 h-11 rounded-lg border flex items-center justify-center hover:bg-muted active:bg-muted text-base font-semibold flex-shrink-0"
      >
        −
      </button>
      <span className="text-base font-mono w-7 text-center font-semibold flex-1 sm:flex-none">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        className="w-11 h-11 rounded-lg border flex items-center justify-center hover:bg-muted active:bg-muted text-base font-semibold flex-shrink-0"
      >
        +
      </button>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function FaraidCalculator({ onCalculate }: Props) {
  const { t, locale } = useLocale();
  const [form, setForm] = useState<FormState>(() => {
    const base: FormState = {
      ...initialForm,
      currency: (() => { try { return localStorage.getItem("calc_currency") || "MYR"; } catch { return "MYR"; } })(),
    };
    return mergeFromUrl(base, FARAID_URL_SCHEMA);
  });
  useUrlSync(form, FARAID_URL_SCHEMA);
  const [result, setResult] = useState<DistributionResult | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showRefs, setShowRefs] = useState(false);
  const [wasiatLoaded, setWasiatLoaded] = useState(false);

  // Auto-set currency when locale changes — but skip the very first run when
  // the user arrived via a shared link that carries a currency, otherwise we
  // would clobber the sender's choice (e.g. ?cur=USD reverting to MYR).
  const skipNextCurrencyAutoSet = useRef(urlHasSchemaParams(FARAID_URL_SCHEMA));
  useEffect(() => {
    if (skipNextCurrencyAutoSet.current) {
      skipNextCurrencyAutoSet.current = false;
      return;
    }
    const currency = locale === "id" ? "IDR" : "MYR";
    setForm((f) => ({ ...f, currency }));
    try { localStorage.setItem("calc_currency", currency); } catch { /* noop */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  // Load wasiat plan from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("wasiat-plan");
    if (saved) {
      try {
        const plan = JSON.parse(saved);
        const bequests: Array<{ type: string; amount: string }> = plan.bequests ?? [];
        const estateNum = parseFloat((plan.estateValue ?? "").replace(/,/g, "")) || 0;
        const total = bequests.reduce((sum: number, b) => {
          const amt = parseFloat((b.amount ?? "").replace(/,/g, "")) || 0;
          if (b.type === "percentage") {
            return sum + (estateNum > 0 ? (amt / 100) * estateNum : 0);
          }
          return sum + amt;
        }, 0);
        if (total > 0) {
          setForm((f) => ({ ...f, wasiyyah: String(Math.round(total)) }));
          setWasiatLoaded(true);
        }
      } catch {
        // ignore invalid data
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currencySymbol = CURRENCIES.find((c) => c.code === form.currency)?.symbol ?? "RM";

  // Translate heir name (key + optional number suffix)
  const heirName = (heir: ComputedHeir) => {
    const base = t(heir.nameKey as any);
    return heir.nameNum !== undefined ? `${base} ${heir.nameNum}` : base;
  };

  // Translate share sentinel tokens injected by computeDistribution
  const translateShare = (share: string) =>
    share
      .replace("REMAINDER_THIRD", t("faraid.share.thirdOfRemainder"))
      .replace("SIXTH_PLUS_RESIDUAL", t("faraid.share.sixthPlusResidual"))
      .replace("(REDUCED)", `(${t("faraid.share.reduced")})`);


  function parseInput(val: string): number {
    if (!val || val.trim() === "") return 0;
    const cleaned =
      locale === "id"
        ? val.replace(/\./g, "").replace(",", ".")
        : val.replace(/,/g, "");
    return parseFloat(cleaned) || 0;
  }

  function validate(): boolean {
    const errs: ValidationErrors = {};
    const estate = parseInput(form.totalEstate);
    const debts = parseInput(form.debtsAndExpenses);
    const wasiyyah = parseInput(form.wasiyyah);

    if (!form.totalEstate.trim()) {
      errs.totalEstate = t("validation.required");
    } else if (isNaN(estate) || estate <= 0) {
      errs.totalEstate = t("validation.positiveNumber");
    }
    if (form.debtsAndExpenses.trim() && (isNaN(debts) || debts < 0)) {
      errs.debtsAndExpenses = t("validation.positiveNumber");
    }
    if (estate > 0 && debts >= estate) {
      errs.debtsAndExpenses = t("validation.debtsExceedEstate");
    }
    const net = estate - debts;
    if (form.wasiyyah.trim() && (isNaN(wasiyyah) || wasiyyah < 0)) {
      errs.wasiyyah = t("validation.positiveNumber");
    } else if (wasiyyah > net / 3) {
      errs.wasiyyah = t("validation.wasiyyahExceeds");
    }

    const hasHeirs =
      form.hasHusband ||
      form.numberOfWives > 0 ||
      form.hasFather ||
      form.hasPaternalGrandfather ||
      form.hasPaternalGrandmother ||
      form.hasMother ||
      form.hasMaternalGrandmother ||
      form.sons > 0 ||
      form.daughters > 0 ||
      form.grandsons > 0 ||
      form.granddaughters > 0 ||
      form.fullBrothers > 0 ||
      form.fullSisters > 0 ||
      form.paternalBrothers > 0 ||
      form.paternalSisters > 0 ||
      form.maternalBrothers > 0 ||
      form.maternalSisters > 0 ||
      form.hasConsanguineMale;
    if (!hasHeirs) {
      errs.heirs = t("validation.noHeirs");
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  const calculate = useCallback(() => {
    if (!validate()) return;
    const estate = parseInput(form.totalEstate);
    const debts = parseInput(form.debtsAndExpenses);
    const wasiyyah = parseInput(form.wasiyyah);
    const net = estate - debts - wasiyyah;

    const dist = computeDistribution(form, net);
    setResult(dist);

    const expr = `Faraid (${form.currency}): ${form.totalEstate}`;
    const res = `Net: ${formatAmount(net)} | ${dist.heirs.length} heirs`;
    const url = buildShareUrl(form, FARAID_URL_SCHEMA);
    onCalculate(expr, res, url);

    const analyticsPayload = {
      currency: form.currency,
      totalEstate: Math.round(estate),
      netEstate: Math.round(net),
      heirCount: dist.heirs.length,
      blockedHeirCount: dist.blockedHeirs?.length ?? 0,
      hasAwl: dist.hasAwl ?? false,
    };
    track("calculator_complete", { calculator: "faraid", ...analyticsPayload });
    recordServerEvent({ calculator: "faraid", event: "calculator_complete", payload: analyticsPayload });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, locale, onCalculate]);

  const formatAmount = (n: number) => `${currencySymbol} ${formatCurrency(n, locale)}`;

  function handlePrint() {
    window.print();
  }

  // If the form was preloaded from a shared link, kick off the distribution
  // automatically so the recipient sees the results without having to click
  // Calculate. Runs once on mount.
  useEffect(() => {
    if (urlHasSchemaParams(FARAID_URL_SCHEMA) && form.totalEstate) {
      calculate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleShareWhatsApp() {
    if (!result) return;
    const lines = [
      `*Faraid Distribution Results*`,
      `Net Estate: ${formatAmount(result.netEstate)}`,
      ``,
      ...result.heirs.map(
        (h) => `• ${heirName(h)}: ${formatAmount(h.amount)} (${h.percentage.toFixed(1)}%)`
      ),
    ];
    const text = encodeURIComponent(lines.join("\n"));
    window.open(`https://wa.me/?text=${text}`, "_blank");
  }

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, heirs: undefined }));
    if (key === "currency") {
      try { localStorage.setItem("calc_currency", value as string); } catch { /* noop */ }
    }
  }

  const estate = parseInput(form.totalEstate);
  const debts = parseInput(form.debtsAndExpenses);
  const wasiyyah = parseInput(form.wasiyyah);
  const liveNet = Math.max(0, estate - debts - wasiyyah);

  return (
    <div className="w-full">
      <CalculatorHero category="Islamic & Planning" title={t("nav.faraid")} />
      <div className="hk-container py-8">
      <div className="max-w-2xl mx-auto space-y-4 print:space-y-3 min-w-0">
      {/* Disclaimer */}
      <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm print:hidden">
        <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-medium text-amber-800 dark:text-amber-300">
            {t("faraid.disclaimer.title")}
          </p>
          <p className="text-amber-700 dark:text-amber-400 mt-0.5 text-xs">
            {t("faraid.disclaimer.text")}{" "}
            <a
              href="https://wassiyyah.com/blog/islamic-inheritance-table"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-amber-900 dark:hover:text-amber-200"
            >
              {t("faraid.disclaimer.reference")}
            </a>
          </p>
        </div>
      </div>

      {/* Currency selector */}
      <Card>
        <CardContent className="pt-4 pb-3">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm font-medium text-muted-foreground">{t("faraid.currency")}:</span>
            <div className="flex flex-wrap gap-2">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setField("currency", c.code)}
                  className={`px-3.5 py-2.5 rounded-full text-sm font-medium border transition-colors ${
                    form.currency === c.code
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border hover:border-primary/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {c.code} ({c.symbol})
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estate Details */}
      <Card>
        <CardContent className="pt-5 space-y-4">
          <h2 className="text-base font-semibold">{t("faraid.estateDetails")}</h2>

          <div className="space-y-1.5">
            <Label htmlFor="total-estate" className="text-sm">
              <TermTooltip termKey="tooltip.totalEstate">{t("faraid.totalEstate")}</TermTooltip>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">
                {currencySymbol}
              </span>
              <Input
                id="total-estate"
                type="text"
                inputMode="decimal"
                value={form.totalEstate}
                onChange={(e) => {
                  setForm((f) => ({ ...f, totalEstate: formatInputValue(e.target.value, locale) }));
                  setErrors((er) => ({ ...er, totalEstate: undefined }));
                }}
                placeholder={locale === "id" ? "cth. 100.000" : "e.g. 100,000"}
                className={`pl-9 ${errors.totalEstate ? "border-destructive" : ""}`}
              />
            </div>
            {errors.totalEstate && (
              <p className="text-xs text-destructive">{errors.totalEstate}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="debts" className="text-sm">
              <TermTooltip termKey="tooltip.debts">{t("faraid.debts")}</TermTooltip>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">
                {currencySymbol}
              </span>
              <Input
                id="debts"
                type="text"
                inputMode="decimal"
                value={form.debtsAndExpenses}
                onChange={(e) => {
                  setForm((f) => ({ ...f, debtsAndExpenses: formatInputValue(e.target.value, locale) }));
                  setErrors((er) => ({ ...er, debtsAndExpenses: undefined }));
                }}
                placeholder="0"
                className={`pl-9 ${errors.debtsAndExpenses ? "border-destructive" : ""}`}
              />
            </div>
            {errors.debtsAndExpenses && (
              <p className="text-xs text-destructive">{errors.debtsAndExpenses}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wasiyyah" className="text-sm">
              <TermTooltip termKey="tooltip.wasiyyah">{t("faraid.wasiyyah")}</TermTooltip>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">
                {currencySymbol}
              </span>
              <Input
                id="wasiyyah"
                type="text"
                inputMode="decimal"
                value={form.wasiyyah}
                onChange={(e) => {
                  setForm((f) => ({ ...f, wasiyyah: formatInputValue(e.target.value, locale) }));
                  setErrors((er) => ({ ...er, wasiyyah: undefined }));
                }}
                placeholder="0"
                className={`pl-9 ${errors.wasiyyah ? "border-destructive" : ""}`}
              />
            </div>
            {errors.wasiyyah && (
              <p className="text-xs text-destructive">{errors.wasiyyah}</p>
            )}
            {wasiatLoaded && (
              <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-primary/10 border border-primary/20 text-xs print:hidden">
                <span className="text-foreground flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                  Loaded from your Wasiat plan.{" "}
                  <Link href="/wasiat">
                    <span className="text-primary underline cursor-pointer">Edit it</span>
                  </Link>
                </span>
                <button
                  type="button"
                  onClick={() => setWasiatLoaded(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors ml-1"
                  aria-label="Dismiss"
                >
                  ×
                </button>
              </div>
            )}
            {!wasiatLoaded && (
              <Link href="/wasiat">
                <span className="inline-flex items-center gap-1 text-xs text-primary/70 hover:text-primary transition-colors cursor-pointer print:hidden">
                  {t("wasiat.planCTA")}
                </span>
              </Link>
            )}
          </div>

          {/* Live estate breakdown */}
          {estate > 0 && (
            <div className="rounded-lg bg-muted/40 p-3 space-y-1.5 text-xs">
              <p className="font-medium text-xs">{t("faraid.estateBreakdown")}</p>
              <div className="flex justify-between text-muted-foreground">
                <span>{t("faraid.totalEstate")}</span>
                <span className="font-mono">{formatAmount(estate)}</span>
              </div>
              {debts > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>− {t("faraid.debts")}</span>
                  <span className="font-mono text-destructive">−{formatAmount(debts)}</span>
                </div>
              )}
              {wasiyyah > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>− {t("faraid.wasiyyah")}</span>
                  <span className="font-mono text-destructive">−{formatAmount(wasiyyah)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold border-t pt-1.5">
                <span>{t("faraid.netEstate")}</span>
                <span className="font-mono text-primary">{formatAmount(liveNet)}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Heirs */}
      <Card>
        <CardContent className="pt-5 space-y-5">
          <h2 className="text-base font-semibold">{t("faraid.heirs")}</h2>
          {errors.heirs && (
            <p className="text-xs text-destructive flex items-center gap-1">
              <Info className="w-3 h-3" /> {errors.heirs}
            </p>
          )}

          {/* Spouse */}
          <section className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {t("faraid.spouseSection")}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {/* Husband */}
              <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
                <Label htmlFor="hasHusband" className="text-sm cursor-pointer">
                  <TermTooltip termKey="tooltip.husband">{t("faraid.husband")}</TermTooltip>
                </Label>
                <Switch
                  id="hasHusband"
                  checked={form.hasHusband}
                  onCheckedChange={(v) => {
                    setField("hasHusband", v);
                    if (v) setField("numberOfWives", 0);
                  }}
                />
              </div>

              {/* Wives count */}
              <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
                <Label className="text-sm">
                  <TermTooltip termKey="tooltip.numberOfWives">{t("faraid.numberOfWives")}</TermTooltip>
                </Label>
                <Counter
                  value={form.numberOfWives}
                  max={4}
                  onChange={(n) => {
                    setField("numberOfWives", n);
                    if (n > 0) setField("hasHusband", false);
                  }}
                />
              </div>
            </div>
            {form.hasHusband && form.numberOfWives > 0 && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <Info className="w-3 h-3" /> {t("faraid.spouseBothError")}
              </p>
            )}
          </section>

          {/* Parents */}
          <section className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {t("faraid.parentsSection")}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { key: "hasFather", labelKey: "faraid.father", tooltipKey: "tooltip.father" },
                { key: "hasMother", labelKey: "faraid.mother", tooltipKey: "tooltip.mother" },
              ].map(({ key, labelKey, tooltipKey }) => (
                <div key={key} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                  <Label htmlFor={key} className="text-sm cursor-pointer">
                    <TermTooltip termKey={tooltipKey as any}>{t(labelKey as any)}</TermTooltip>
                  </Label>
                  <Switch
                    id={key}
                    checked={form[key as keyof FormState] as boolean}
                    onCheckedChange={(v) => setField(key as keyof FormState, v as any)}
                  />
                </div>
              ))}

              {/* Paternal Grandfather */}
              <div
                className={`flex items-center justify-between p-3 rounded-lg border bg-card ${
                  form.hasFather ? "opacity-50" : ""
                }`}
              >
                <Label htmlFor="hasPaternalGrandfather" className="text-sm cursor-pointer flex-1">
                  <TermTooltip termKey="tooltip.grandfather">{t("faraid.grandfather")}</TermTooltip>
                  {form.hasFather && (
                    <span className="ml-2 text-muted-foreground text-xs">
                      ({t("faraid.blockedNote")} {t("faraid.blocked.father")})
                    </span>
                  )}
                </Label>
                <Switch
                  id="hasPaternalGrandfather"
                  checked={form.hasPaternalGrandfather}
                  disabled={form.hasFather}
                  onCheckedChange={(v) => setField("hasPaternalGrandfather", v)}
                />
              </div>

              {/* Paternal Grandmother (MF) */}
              {(() => {
                const pgmBlocked = form.hasMother || form.hasFather || form.hasPaternalGrandfather;
                const pgmBlockerKey = form.hasMother
                  ? "faraid.blocked.mother"
                  : form.hasFather
                  ? "faraid.blocked.father"
                  : "faraid.blocked.grandfather";
                return (
                  <div className={`flex items-center justify-between p-3 rounded-lg border bg-card ${pgmBlocked ? "opacity-50" : ""}`}>
                    <Label htmlFor="hasPaternalGrandmother" className="text-sm cursor-pointer flex-1">
                      <TermTooltip termKey="tooltip.paternalGrandmother">{t("faraid.paternalGrandmother")}</TermTooltip>
                      {pgmBlocked && (
                        <span className="ml-2 text-muted-foreground text-xs">
                          ({t("faraid.blockedNote")} {t(pgmBlockerKey as any)})
                        </span>
                      )}
                    </Label>
                    <Switch
                      id="hasPaternalGrandmother"
                      checked={form.hasPaternalGrandmother}
                      disabled={pgmBlocked}
                      onCheckedChange={(v) => setField("hasPaternalGrandmother", v)}
                    />
                  </div>
                );
              })()}

              {/* Maternal Grandmother (MM) */}
              {(() => {
                const mgmBlocked = form.hasMother;
                return (
                  <div className={`flex items-center justify-between p-3 rounded-lg border bg-card ${mgmBlocked ? "opacity-50" : ""}`}>
                    <Label htmlFor="hasMaternalGrandmother" className="text-sm cursor-pointer flex-1">
                      <TermTooltip termKey="tooltip.maternalGrandmother">{t("faraid.maternalGrandmother")}</TermTooltip>
                      {mgmBlocked && (
                        <span className="ml-2 text-muted-foreground text-xs">
                          ({t("faraid.blockedNote")} {t("faraid.blocked.mother")})
                        </span>
                      )}
                    </Label>
                    <Switch
                      id="hasMaternalGrandmother"
                      checked={form.hasMaternalGrandmother}
                      disabled={mgmBlocked}
                      onCheckedChange={(v) => setField("hasMaternalGrandmother", v)}
                    />
                  </div>
                );
              })()}
            </div>
          </section>

          {/* Children */}
          <section className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {t("faraid.childrenSection")}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: "sons", labelKey: "faraid.sons", tooltipKey: "tooltip.sons" },
                { key: "daughters", labelKey: "faraid.daughters", tooltipKey: "tooltip.daughters" },
              ].map(({ key, labelKey, tooltipKey }) => (
                <div key={key} className="space-y-1">
                  <Label className="text-sm">
                    <TermTooltip termKey={tooltipKey as any}>{t(labelKey as any)}</TermTooltip>
                  </Label>
                  <Counter
                    value={form[key as keyof FormState] as number}
                    onChange={(n) => setField(key as keyof FormState, n as any)}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Grandchildren */}
          <section className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {t("faraid.grandchildrenSection")}
            </p>
            {form.sons > 0 && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Info className="w-3 h-3 flex-shrink-0" />
                {t("faraid.siblingsBlockedBy")} {t("faraid.blocked.sons")}.
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: "grandsons", labelKey: "faraid.grandsons", tooltipKey: "tooltip.grandsons", blocked: form.sons > 0 },
                { key: "granddaughters", labelKey: "faraid.granddaughters", tooltipKey: "tooltip.granddaughters", blocked: form.sons > 0 || (form.daughters >= 2 && form.grandsons === 0) },
              ].map(({ key, labelKey, tooltipKey, blocked }) => (
                <div key={key} className={`space-y-1 ${blocked ? "opacity-50" : ""}`}>
                  <Label className="text-sm">
                    <TermTooltip termKey={tooltipKey as any}>{t(labelKey as any)}</TermTooltip>
                  </Label>
                  <Counter
                    value={form[key as keyof FormState] as number}
                    onChange={(n) => setField(key as keyof FormState, n as any)}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Siblings */}
          <section className="space-y-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {t("faraid.siblingsSection")}
            </p>

            {/* Full siblings */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">{t("faraid.fullSiblingsSection")}</p>
              {(form.hasFather || form.hasPaternalGrandfather || form.sons > 0 || form.grandsons > 0) && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Info className="w-3 h-3 flex-shrink-0" />
                  {t("faraid.siblingsBlockedBy")}{" "}
                  {form.hasFather
                    ? t("faraid.blocked.father")
                    : form.hasPaternalGrandfather
                    ? t("faraid.blocked.grandfather")
                    : form.grandsons > 0
                    ? t("faraid.blocked.grandsons")
                    : t("faraid.blocked.sons")}
                  .
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { key: "fullBrothers", labelKey: "faraid.fullBrothers", tooltipKey: "tooltip.fullBrothers" },
                  { key: "fullSisters", labelKey: "faraid.fullSisters", tooltipKey: "tooltip.fullSisters" },
                ].map(({ key, labelKey, tooltipKey }) => (
                  <div
                    key={key}
                    className={`space-y-1 ${
                      form.hasFather || form.hasPaternalGrandfather || form.sons > 0 || form.grandsons > 0 ? "opacity-50" : ""
                    }`}
                  >
                    <Label className="text-sm">
                      <TermTooltip termKey={tooltipKey as any}>{t(labelKey as any)}</TermTooltip>
                    </Label>
                    <Counter
                      value={form[key as keyof FormState] as number}
                      onChange={(n) => setField(key as keyof FormState, n as any)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Paternal siblings (half, father's side) */}
            {(() => {
              const psBlocked = form.hasFather || form.hasPaternalGrandfather || form.sons > 0 || form.grandsons > 0 || form.fullBrothers > 0;
              return (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">{t("faraid.paternalSiblingsSection")}</p>
                  {psBlocked && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Info className="w-3 h-3 flex-shrink-0" />
                      {t("faraid.siblingsBlockedBy")}{" "}
                      {form.hasFather
                        ? t("faraid.blocked.father")
                        : form.hasPaternalGrandfather
                        ? t("faraid.blocked.grandfather")
                        : form.sons > 0
                        ? t("faraid.blocked.sons")
                        : form.grandsons > 0
                        ? t("faraid.blocked.grandsons")
                        : t("faraid.blocked.fullBrothers")}
                      .
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { key: "paternalBrothers", labelKey: "faraid.paternalBrothers", tooltipKey: "tooltip.paternalBrothers" },
                      { key: "paternalSisters", labelKey: "faraid.paternalSisters", tooltipKey: "tooltip.paternalSisters" },
                    ].map(({ key, labelKey, tooltipKey }) => (
                      <div key={key} className={`space-y-1 ${psBlocked ? "opacity-50" : ""}`}>
                        <Label className="text-sm">
                          <TermTooltip termKey={tooltipKey as any}>{t(labelKey as any)}</TermTooltip>
                        </Label>
                        <Counter
                          value={form[key as keyof FormState] as number}
                          onChange={(n) => setField(key as keyof FormState, n as any)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Maternal siblings (uterine) */}
            {(() => {
              const mbBlocked = form.sons > 0 || form.daughters > 0 || form.grandsons > 0 || form.granddaughters > 0 || form.hasFather || form.hasPaternalGrandfather;
              const mbBlockerKey = form.hasFather
                ? "faraid.blocked.father"
                : form.hasPaternalGrandfather
                ? "faraid.blocked.grandfather"
                : form.sons > 0
                ? "faraid.blocked.sons"
                : form.grandsons > 0
                ? "faraid.blocked.grandsons"
                : "faraid.blocked.descendants";
              return (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">{t("faraid.maternalSiblingsSection")}</p>
                  {mbBlocked && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Info className="w-3 h-3 flex-shrink-0" />
                      {t("faraid.siblingsBlockedBy")} {t(mbBlockerKey as any)}.
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { key: "maternalBrothers", labelKey: "faraid.maternalBrothers", tooltipKey: "tooltip.maternalBrothers" },
                      { key: "maternalSisters", labelKey: "faraid.maternalSisters", tooltipKey: "tooltip.maternalSisters" },
                    ].map(({ key, labelKey, tooltipKey }) => (
                      <div key={key} className={`space-y-1 ${mbBlocked ? "opacity-50" : ""}`}>
                        <Label className="text-sm">
                          <TermTooltip termKey={tooltipKey as any}>{t(labelKey as any)}</TermTooltip>
                        </Label>
                        <Counter
                          value={form[key as keyof FormState] as number}
                          onChange={(n) => setField(key as keyof FormState, n as any)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </section>

          {/* Other Relatives */}
          <section className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {t("faraid.otherRelativesSection")}
            </p>
            {/* Consanguine male */}
            {(() => {
              const cBlocked = form.hasFather || form.hasPaternalGrandfather || form.sons > 0 || form.grandsons > 0 || form.fullBrothers > 0 || form.paternalBrothers > 0;
              return (
                <div className={`flex items-center justify-between p-3 rounded-lg border bg-card ${cBlocked ? "opacity-50" : ""}`}>
                  <Label htmlFor="hasConsanguineMale" className="text-sm cursor-pointer flex-1">
                    <TermTooltip termKey="tooltip.consanguineMale">{t("faraid.consanguineMale")}</TermTooltip>
                  </Label>
                  <Switch
                    id="hasConsanguineMale"
                    checked={form.hasConsanguineMale}
                    disabled={cBlocked}
                    onCheckedChange={(v) => setField("hasConsanguineMale", v)}
                  />
                </div>
              );
            })()}
            {/* Distant Kindred note */}
            <p className="text-xs text-muted-foreground flex items-start gap-1">
              <Info className="w-3 h-3 flex-shrink-0 mt-0.5" />
              {t("faraid.distantKindredNote")}
            </p>
          </section>
        </CardContent>
      </Card>

      <Button onClick={calculate} className="w-full" size="lg">
        {t("faraid.calculateDist")}
      </Button>

      {/* Results */}
      {result && (
        <>
          <Card className="print:shadow-none overflow-hidden">
            <CardHeader className="pb-2 print:pb-1">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <CardTitle className="text-base">{t("faraid.results")}</CardTitle>
                <div className="flex gap-2 print:hidden flex-wrap">
                  <ShareButton calculator="faraid" state={form} schema={FARAID_URL_SCHEMA} />
                  <SaveButton
                    calculator="faraid"
                    state={form}
                    schema={FARAID_URL_SCHEMA}
                    defaultName={`Faraid ${form.currency} ${form.totalEstate || "scenario"}`}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (!result) return;
                      const estate = parseInput(form.totalEstate);
                      const debts = parseInput(form.debtsAndExpenses);
                      const wasiyyah = parseInput(form.wasiyyah);
                      downloadFaraidPdf({
                        currency: form.currency,
                        currencySymbol,
                        estateValue: estate,
                        debtsAndExpenses: debts,
                        wasiyyah,
                        netEstate: result.netEstate,
                        heirs: result.heirs.map((h) => ({
                          name: t(h.nameKey as TranslationKey) +
                            (h.nameNum && h.nameNum > 1 ? ` (${h.nameNum})` : ""),
                          share: h.share,
                          amount: h.amount,
                          percentage: h.percentage,
                          type: h.type,
                        })),
                        blockedHeirs: result.blockedHeirs.map((b) => ({
                          name: t(b.nameKey as TranslationKey),
                          blockedBy: t(b.blockedByKey as TranslationKey),
                        })),
                        hasAwl: result.hasAwl,
                        awlFactor: result.awlFactor,
                        undistributed: result.undistributed,
                        locale,
                        shareUrl: buildShareUrl(form, FARAID_URL_SCHEMA),
                      });
                    }}
                    className="gap-1.5 text-xs"
                    data-testid="button-download-pdf"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {t("common.downloadPdf")}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleShareWhatsApp} className="gap-1.5 text-xs">
                    <Share2 className="w-3.5 h-3.5" />
                    {t("faraid.shareResults")}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5 text-xs">
                    <Printer className="w-3.5 h-3.5" />
                    {t("faraid.printResults")}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Net estate summary */}
              <div className="rounded-lg bg-primary/5 border border-primary/20 p-3 flex flex-wrap justify-between items-center gap-1">
                <span className="text-sm font-medium">{t("faraid.netEstate")}</span>
                <span className="font-mono font-bold text-primary">{formatAmount(result.netEstate)}</span>
              </div>

              {/* Notes */}
              {result.hasAwl && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 text-sm">
                  <AlertTriangle className="w-3.5 h-3.5 text-orange-500 flex-shrink-0 mt-0.5" />
                  <span className="text-orange-800 dark:text-orange-300">{t("faraid.awlNote")}</span>
                </div>
              )}
              {result.hasUmariyyatain && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-sm">
                  <Info className="w-3.5 h-3.5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <span className="text-blue-800 dark:text-blue-300">{t("faraid.umariyyatainNote")}</span>
                </div>
              )}

              {/* Heirs table */}
              <div className="space-y-1.5">
                {result.heirs.map((heir, idx) => (
                  <div
                    key={heir.key}
                    className="p-3 rounded-lg bg-muted/40 space-y-1.5 overflow-hidden"
                  >
                    {/* Row 1: name + percentage */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <div
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                        />
                        <span className="text-sm font-medium leading-tight truncate">{heirName(heir)}</span>
                      </div>
                      <span className="text-sm text-muted-foreground font-mono flex-shrink-0">
                        {heir.percentage.toFixed(1)}%
                      </span>
                    </div>
                    {/* Row 2: share badge + amount */}
                    <div className="flex items-center justify-between gap-2 pl-[18px] flex-wrap">
                      <Badge variant="secondary" className="text-xs px-2 py-0.5">
                        {translateShare(heir.share)}
                      </Badge>
                      <span className="text-sm font-mono font-semibold">
                        {formatAmount(heir.amount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Blocked heirs */}
              {result.blockedHeirs.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    {t("faraid.blockedHeirs")}
                  </p>
                  {result.blockedHeirs.map((b, i) => (
                    <div
                      key={i}
                      className="flex flex-wrap items-center justify-between gap-1 p-2 rounded-lg bg-muted/20 border border-dashed opacity-60"
                    >
                      <span className="text-sm text-muted-foreground line-through">{t(b.nameKey as any)}</span>
                      <span className="text-xs text-muted-foreground">
                        {t("faraid.blockedNote")}: {t(b.blockedByKey as any)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Undistributed */}
              {result.undistributed > 0 && (
                <div className="p-2.5 rounded-lg bg-muted/30 border border-dashed space-y-1">
                  <div className="flex flex-wrap justify-between text-xs gap-1">
                    <span className="text-muted-foreground">{t("faraid.undistributed")}</span>
                    <span className="font-mono font-medium">{formatAmount(result.undistributed)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{t("faraid.undistributedNote")}</p>
                </div>
              )}

              {/* Total distributed */}
              <div className="pt-1 border-t flex flex-wrap justify-between text-xs gap-1">
                <span className="text-muted-foreground font-medium">{t("faraid.totalDistributed")}</span>
                <span className="font-mono font-semibold">
                  {formatAmount(result.heirs.reduce((s, h) => s + h.amount, 0))}
                </span>
              </div>

              {/* Pie chart */}
              {result.heirs.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-medium mb-2">{t("faraid.distribution")}</p>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={result.heirs.map((h) => ({ name: heirName(h), value: h.amount }))}
                          cx="50%"
                          cy="45%"
                          outerRadius={70}
                          dataKey="value"
                        >
                          {result.heirs.map((_, idx) => (
                            <Cell
                              key={idx}
                              fill={CHART_COLORS[idx % CHART_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <RechartsTooltip
                          formatter={(value: number) => [formatAmount(value), t("faraid.chart.amount")]}
                        />
                        <Legend
                          iconType="circle"
                          iconSize={8}
                          wrapperStyle={{ fontSize: "11px" }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Professional Consultation CTA — lead capture */}
          <LeadCaptureCard
            calculator="faraid"
            intent="consult"
            source="faraid-certified-consultant"
            icon={<Users className="w-4 h-4 text-primary" />}
            title={t("faraid.consultCTA.title")}
            description={t("faraid.consultCTA.text")}
            ctaLabel={t("faraid.consultCTA.button")}
            showPhone
            successTitle={t("faraid.lead.consult.successTitle")}
            successMessage={t("faraid.lead.consult.successDesc")}
            disclaimer={t("faraid.lead.consult.disclaimer")}
            getContext={() => ({
              currency: form.currency,
              estateValue: estate,
              debts,
              wasiyyah,
              netEstate: result?.netEstate,
              heirCount: result?.heirs.length ?? 0,
              hasAwl: result?.hasAwl,
              undistributed: result?.undistributed,
            })}
          />

        </>
      )}

      {/* Quranic & Hadith References */}
      <Card className="print:hidden">
        <CardContent className="pt-5 pb-3">
          <button
            type="button"
            onClick={() => setShowRefs((v) => !v)}
            className="w-full flex items-center justify-between text-sm font-semibold hover:text-primary transition-colors"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" />
              {t("faraid.references.title")}
            </span>
            {showRefs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showRefs && (
            <div className="mt-4 space-y-4 border-t pt-4">
              {[
                { citationKey: "faraid.references.quran411", textKey: "faraid.references.quran411.text" },
                { citationKey: "faraid.references.quran412", textKey: "faraid.references.quran412.text" },
                { citationKey: "faraid.references.quran4176", textKey: "faraid.references.quran4176.text" },
                { citationKey: "faraid.references.hadith", textKey: "faraid.references.hadith.text" },
              ].map(({ citationKey, textKey }) => (
                <div key={citationKey} className="space-y-1.5">
                  <p className="text-sm font-semibold text-primary">
                    {t(citationKey as any)}
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t(textKey as any)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card className="print:hidden">
        <CardContent className="pt-5 pb-3">
          <p className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            {t("faraid.faq.title")}
          </p>
          <Accordion type="multiple" className="w-full">
            {([
              { q: "faraid.faq.noMaternalGrandfather.q", a: "faraid.faq.noMaternalGrandfather.a" },
              { q: "faraid.faq.awl.q", a: "faraid.faq.awl.a" },
              { q: "faraid.faq.hajb.q", a: "faraid.faq.hajb.a" },
              { q: "faraid.faq.wasiyyah.q", a: "faraid.faq.wasiyyah.a" },
            ] as const).map(({ q, a }) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="text-sm text-left font-medium py-4 hover:no-underline hover:text-primary">
                  {t(q)}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-2">
                  {t(a)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
      </div>
      </div>
    </div>
  );
}
