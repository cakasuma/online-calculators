// The page an agent's iframe loads: /embed/<widget>?ref=<code>&lang=ms|en.
// It renders one compact calculator with no site header or footer, tells the
// parent page its height so embed.js can size the frame, and records a view
// (with the ref code and the host page's domain) so partners can be shown
// how much their calculator is used.

import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { recordServerEvent } from "@/lib/analytics";
import {
  DEMO_PARTNER,
  EMBED_WIDGETS,
  embedLocale,
  isEmbedWidget,
  partnerFor,
  poweredByUrl,
  sanitizeRef,
  whatsappUrl,
  type EmbedLocale,
  type EmbedPartner,
  type EmbedWidget,
} from "@/config/embed";
import {
  ASB_EMBED_DEFAULTS,
  HOME_LOAN_EMBED_DEFAULTS,
  asbEmbed,
  asbWhatsappText,
  formatRM,
  homeLoanEmbed,
  homeLoanWhatsappText,
  type AsbEmbedInput,
  type HomeLoanEmbedInput,
} from "./embedMath";

const COPY = {
  en: {
    price: "Property price (RM)",
    margin: "Loan margin (%)",
    rate: "Interest rate (% a year)",
    tenure: "Loan tenure (years)",
    firstHome: "First home (Malaysian citizen)",
    monthly: "Monthly instalment",
    loan: "Loan amount",
    down: "Down payment",
    upfront: "Cash needed upfront",
    upfrontNote: "Down payment plus stamp duty, legal and valuation fees.",
    income: "Net income banks look for",
    incomeNote: "Rough guide: the instalment at 60% of net income, if this is your only loan.",
    exempt: "First-home stamp duty exemption applied.",
    opening: "ASB balance now (RM)",
    topUp: "Added every month (RM)",
    dividend: "Dividend rate (sen per unit)",
    yearly: "Dividend for the year",
    perMonth: "Works out to, per month",
    average: "Average monthly minimum balance",
    endBalance: "Balance at year end, before the dividend",
    asbNote: "ASB is open to Bumiputera investors. Past rates don't promise future ones.",
    whatsapp: (name: string) => `Ask ${name} on WhatsApp`,
    by: (name: string) => `Shared by ${name}`,
    powered: "Calculator by HelloKalku",
    estimate: "Estimates only, not a loan offer or financial advice.",
  },
  ms: {
    price: "Harga rumah (RM)",
    margin: "Margin pinjaman (%)",
    rate: "Kadar faedah (% setahun)",
    tenure: "Tempoh pinjaman (tahun)",
    firstHome: "Rumah pertama (warganegara Malaysia)",
    monthly: "Ansuran bulanan",
    loan: "Jumlah pinjaman",
    down: "Bayaran pendahuluan",
    upfront: "Tunai diperlukan di awal",
    upfrontNote: "Bayaran pendahuluan serta duti setem, yuran guaman dan penilaian.",
    income: "Pendapatan bersih yang bank cari",
    incomeNote: "Panduan kasar: ansuran pada 60% pendapatan bersih, jika ini satu-satunya pinjaman.",
    exempt: "Pengecualian duti setem rumah pertama diambil kira.",
    opening: "Baki ASB sekarang (RM)",
    topUp: "Tambahan setiap bulan (RM)",
    dividend: "Kadar dividen (sen seunit)",
    yearly: "Dividen untuk tahun ini",
    perMonth: "Bersamaan, sebulan",
    average: "Purata baki minimum bulanan",
    endBalance: "Baki hujung tahun, sebelum dividen",
    asbNote: "ASB terbuka kepada pelabur Bumiputera. Kadar lepas tidak menjamin kadar akan datang.",
    whatsapp: (name: string) => `Tanya ${name} di WhatsApp`,
    by: (name: string) => `Dikongsi oleh ${name}`,
    powered: "Kalkulator oleh HelloKalku",
    estimate: "Anggaran sahaja, bukan tawaran pinjaman atau nasihat kewangan.",
  },
} as const;

type Copy = (typeof COPY)[EmbedLocale];

function num(raw: string): number {
  const n = Number(raw.replace(/,/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function Field({ id, label, value, onChange, step }: { id: string; label: string; value: number; onChange: (n: number) => void; step?: string }) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id} className="text-xs">{label}</Label>
      <Input
        id={id}
        inputMode="decimal"
        type="number"
        step={step ?? "any"}
        min={0}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(num(e.target.value))}
        className="h-9"
      />
    </div>
  );
}

function Row({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex items-start justify-between gap-3 py-1.5 border-t border-border first:border-t-0">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        {note && <p className="text-[11px] text-muted-foreground/80 leading-snug">{note}</p>}
      </div>
      <p className="text-sm font-semibold tabular-nums whitespace-nowrap">{value}</p>
    </div>
  );
}

const whatsappClass = "flex items-center justify-center gap-2 w-full rounded-md bg-[#25D366] text-white text-sm font-semibold h-10";

function WhatsappButton({ partner, text, copy, onClick, demo }: { partner?: EmbedPartner; text: string; copy: Copy; onClick: () => void; demo?: boolean }) {
  if (demo && partner) {
    // The /for-agents preview: show the partner button without a real number behind it.
    return (
      <span role="img" aria-label={copy.whatsapp(partner.name)} className={`${whatsappClass} cursor-default`}>
        <MessageCircle className="w-4 h-4" />
        {copy.whatsapp(partner.name)}
      </span>
    );
  }
  if (!partner?.whatsapp) return null;
  const href = whatsappUrl(partner.whatsapp, text);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={`${whatsappClass} hover:opacity-90`}
    >
      <MessageCircle className="w-4 h-4" />
      {copy.whatsapp(partner.name)}
    </a>
  );
}

function HomeLoanWidget({ copy, lang, partner, demo, onUse, onWhatsapp }: WidgetProps) {
  const [input, setInput] = useState<HomeLoanEmbedInput>(HOME_LOAN_EMBED_DEFAULTS);
  const result = useMemo(() => homeLoanEmbed(input), [input]);
  const set = (patch: Partial<HomeLoanEmbedInput>) => {
    onUse();
    setInput((prev) => ({ ...prev, ...patch }));
  };
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2"><Field id="price" label={copy.price} value={input.price} onChange={(price) => set({ price })} step="1000" /></div>
        <Field id="margin" label={copy.margin} value={input.marginPct} onChange={(marginPct) => set({ marginPct: Math.min(100, marginPct) })} step="5" />
        <Field id="rate" label={copy.rate} value={input.rate} onChange={(rate) => set({ rate })} step="0.05" />
        <Field id="tenure" label={copy.tenure} value={input.tenureYears} onChange={(tenureYears) => set({ tenureYears: Math.min(40, tenureYears) })} step="1" />
        <div className="flex items-end gap-2 pb-1">
          <Switch id="first" checked={input.firstHome} onCheckedChange={(firstHome) => set({ firstHome })} />
          <Label htmlFor="first" className="text-xs leading-tight">{copy.firstHome}</Label>
        </div>
      </div>
      <div className="rounded-lg bg-primary/[0.06] border border-primary/20 p-3 text-center">
        <p className="text-xs text-muted-foreground">{copy.monthly}</p>
        <p className="text-2xl font-bold tabular-nums">{formatRM(result.monthly)}</p>
      </div>
      <div>
        <Row label={copy.loan} value={formatRM(result.loanAmount)} />
        <Row label={copy.down} value={formatRM(result.downPayment)} />
        <Row label={copy.upfront} value={formatRM(result.upfrontCash)} note={result.firstHomeExempt ? `${copy.upfrontNote} ${copy.exempt}` : copy.upfrontNote} />
        <Row label={copy.income} value={formatRM(result.incomeNeeded)} note={copy.incomeNote} />
      </div>
      <WhatsappButton partner={partner} demo={demo} text={homeLoanWhatsappText(input, result, lang)} copy={copy} onClick={onWhatsapp} />
    </>
  );
}

function AsbWidget({ copy, lang, partner, demo, onUse, onWhatsapp }: WidgetProps) {
  const [input, setInput] = useState<AsbEmbedInput>(ASB_EMBED_DEFAULTS);
  const result = useMemo(() => asbEmbed(input), [input]);
  const set = (patch: Partial<AsbEmbedInput>) => {
    onUse();
    setInput((prev) => ({ ...prev, ...patch }));
  };
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Field id="opening" label={copy.opening} value={input.opening} onChange={(opening) => set({ opening })} step="100" />
        <Field id="topup" label={copy.topUp} value={input.monthlyTopUp} onChange={(monthlyTopUp) => set({ monthlyTopUp })} step="50" />
        <div className="col-span-2"><Field id="sen" label={copy.dividend} value={input.senPerUnit} onChange={(senPerUnit) => set({ senPerUnit })} step="0.05" /></div>
      </div>
      <div className="rounded-lg bg-primary/[0.06] border border-primary/20 p-3 text-center">
        <p className="text-xs text-muted-foreground">{copy.yearly}</p>
        <p className="text-2xl font-bold tabular-nums">{formatRM(result.yearly, 2)}</p>
      </div>
      <div>
        <Row label={copy.perMonth} value={formatRM(result.perMonth, 2)} />
        <Row label={copy.average} value={formatRM(result.averageBalance, 2)} />
        <Row label={copy.endBalance} value={formatRM(result.endBalance)} />
      </div>
      <p className="text-[11px] text-muted-foreground leading-snug">{copy.asbNote}</p>
      <WhatsappButton partner={partner} demo={demo} text={asbWhatsappText(input, result, lang)} copy={copy} onClick={onWhatsapp} />
    </>
  );
}

interface WidgetProps {
  copy: Copy;
  lang: EmbedLocale;
  partner?: EmbedPartner;
  demo?: boolean;
  onUse: () => void;
  onWhatsapp: () => void;
}

/** Hostname of the page the frame sits in, or "direct" when opened on its own. */
function hostPage(): string {
  try {
    if (window.parent === window) return "direct";
    return document.referrer ? new URL(document.referrer).hostname.slice(0, 120) : "unknown";
  } catch {
    return "unknown";
  }
}

export function parseEmbedLocation(pathname: string, search: string): { widget?: EmbedWidget; ref?: string; lang: EmbedLocale; demo: boolean } {
  const slug = pathname.replace(/^\/embed\/?/, "").replace(/\/+$/, "");
  const params = new URLSearchParams(search);
  return {
    widget: isEmbedWidget(slug) ? slug : undefined,
    ref: sanitizeRef(params.get("ref")),
    lang: embedLocale(params.get("lang")),
    demo: params.get("demo") === "partner",
  };
}

export default function EmbedApp() {
  const { widget, ref, lang, demo } = useMemo(() => parseEmbedLocation(window.location.pathname, window.location.search), []);
  const copy = COPY[lang];
  const partner = demo ? DEMO_PARTNER[lang] : partnerFor(ref);
  const rootRef = useRef<HTMLDivElement>(null);
  const usedRef = useRef(false);
  const host = useMemo(hostPage, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    if (widget) document.title = `${EMBED_WIDGETS[widget].title[lang]} | HelloKalku`;
  }, [lang, widget]);

  useEffect(() => {
    if (!widget || demo) return;
    recordServerEvent({ calculator: EMBED_WIDGETS[widget].calculator, event: "embed_view", payload: { widget, ref: ref ?? null, host } });
  }, [widget, ref, host, demo]);

  // Tell embed.js how tall the calculator is, so the frame never scrolls.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || window.parent === window) return;
    const post = () => window.parent.postMessage({ type: "hellokalku:resize", widget, height: Math.ceil(el.getBoundingClientRect().height) + 2 }, "*");
    post();
    const observer = new ResizeObserver(post);
    observer.observe(el);
    return () => observer.disconnect();
  }, [widget]);

  if (!widget) {
    return <p className="p-4 text-sm">Unknown calculator. See https://hellokalku.com/ms/for-agents</p>;
  }

  const calculator = EMBED_WIDGETS[widget].calculator;
  const onUse = () => {
    if (demo || usedRef.current) return;
    usedRef.current = true;
    recordServerEvent({ calculator, event: "embed_use", payload: { widget, ref: ref ?? null, host } });
  };
  const onWhatsapp = () => recordServerEvent({ calculator, event: "embed_whatsapp", payload: { widget, ref: ref ?? null, host } });
  const props: WidgetProps = { copy, lang, partner, demo, onUse, onWhatsapp };

  return (
    <div ref={rootRef} className="bg-background text-foreground">
      <Card className="rounded-xl shadow-none">
        <CardContent className="p-4 space-y-4">
          <div>
            <h1 className="text-base font-semibold leading-tight">{EMBED_WIDGETS[widget].title[lang]}</h1>
            {partner && <p className="text-xs text-muted-foreground mt-0.5">{copy.by(partner.name)}</p>}
          </div>
          {widget === "home-loan" ? <HomeLoanWidget {...props} /> : <AsbWidget {...props} />}
          <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-muted-foreground">
            <span className="leading-snug">{copy.estimate}</span>
            <a href={poweredByUrl(widget, lang, ref)} target="_blank" rel="noopener" className="font-medium underline whitespace-nowrap hover:text-foreground">
              {copy.powered}
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
