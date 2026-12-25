import { useMemo, useState } from "react";
import { Check, CheckCircle2, Copy, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/hooks/use-locale";
import { apiRequest } from "@/lib/queryClient";
import { getUtmParams, recordServerEvent } from "@/lib/analytics";
import { forAgentsCopy } from "@/config/forAgents";
import { EMBED_WIDGETS, EMBED_WIDGET_KEYS, embedSnippet, sanitizeWhatsapp, type EmbedLocale, type EmbedWidget } from "@/config/embed";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const selectClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function WidgetPicker({ value, onChange, lang }: { value: EmbedWidget; onChange: (w: EmbedWidget) => void; lang: EmbedLocale }) {
  return (
    <div className="inline-flex rounded-lg border border-border p-0.5">
      {EMBED_WIDGET_KEYS.map((w) => (
        <button
          key={w}
          type="button"
          onClick={() => onChange(w)}
          className={`px-3 py-1.5 text-sm rounded-md ${value === w ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          {EMBED_WIDGETS[w].title[lang]}
        </button>
      ))}
    </div>
  );
}

export default function ForAgents() {
  const { locale } = useLocale();
  const copy = forAgentsCopy[locale];
  const lang: EmbedLocale = locale === "ms" ? "ms" : "en";

  const [demoWidget, setDemoWidget] = useState<EmbedWidget>("home-loan");
  const [snippetLang, setSnippetLang] = useState<EmbedLocale>(lang);
  const [copied, setCopied] = useState(false);
  const snippet = useMemo(() => embedSnippet(demoWidget, { lang: snippetLang }), [demoWidget, snippetLang]);

  const [form, setForm] = useState({ name: "", email: "", whatsapp: "", agency: "", website: "", role: "property-agent", widget: "home-loan" as EmbedWidget });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      recordServerEvent({ calculator: EMBED_WIDGETS[demoWidget].calculator, event: "embed_code_copy", payload: { widget: demoWidget, lang: snippetLang } });
    } catch {
      /* clipboard blocked: the code is still selectable in the box */
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    const email = form.email.trim();
    if (!EMAIL_RE.test(email)) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    try {
      await apiRequest("POST", "/api/leads", {
        email,
        name: form.name.trim().slice(0, 120) || undefined,
        phone: sanitizeWhatsapp(form.whatsapp),
        calculator: EMBED_WIDGETS[form.widget].calculator,
        intent: "embed",
        locale,
        source: "for-agents",
        utm: getUtmParams(),
        context: {
          role: form.role,
          agency: form.agency.trim().slice(0, 120) || null,
          website: form.website.trim().slice(0, 200) || null,
          widget: form.widget,
        },
      });
      setStatus("done");
      recordServerEvent({ calculator: EMBED_WIDGETS[form.widget].calculator, event: "embed_interest", payload: { role: form.role, widget: form.widget } });
    } catch {
      setStatus("error");
    }
  }

  const set = (patch: Partial<typeof form>) => setForm((prev) => ({ ...prev, ...patch }));

  return (
    <article className="max-w-4xl mx-auto space-y-10">
      <header className="space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{copy.title}</h1>
        <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">{copy.lead}</p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button asChild><a href="#partner">{copy.form.heading}</a></Button>
          <Button asChild variant="outline"><a href="#embed-code">{copy.snippetHeading}</a></Button>
        </div>
      </header>

      <section className="grid md:grid-cols-[1fr_minmax(300px,420px)] gap-6 items-start">
        <div className="space-y-6">
          {copy.sections.map((s) => (
            <div key={s.heading} className="space-y-2">
              <h2 className="text-xl font-semibold">{s.heading}</h2>
              {s.paragraphs.map((p) => <p key={p} className="text-sm leading-relaxed text-muted-foreground">{p}</p>)}
            </div>
          ))}
        </div>
        <div className="space-y-3 md:sticky md:top-20">
          <p className="text-sm font-semibold">{copy.demoHeading}</p>
          <p className="text-xs text-muted-foreground">{copy.demoNote}</p>
          <WidgetPicker value={demoWidget} onChange={setDemoWidget} lang={lang} />
          {/* Same-origin on purpose, so previews show this branch's embed. */}
          <iframe
            key={`${demoWidget}-${lang}`}
            src={`/embed/${demoWidget}?lang=${lang}&demo=partner`}
            title={EMBED_WIDGETS[demoWidget].title[lang]}
            className="w-full border-0 rounded-xl"
            style={{ height: demoWidget === "home-loan" ? 640 : 520 }}
            loading="lazy"
          />
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        {copy.plans.map((plan, i) => (
          <Card key={plan.name} className={i === 1 ? "border-primary" : undefined}>
            <CardContent className="p-5 space-y-3">
              <div>
                <p className="text-sm font-semibold">{plan.name}</p>
                <p className="text-2xl font-bold">{plan.price}</p>
              </div>
              <ul className="space-y-1.5">
                {plan.points.map((pt) => (
                  <li key={pt} className="flex gap-2 text-sm"><Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />{pt}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </section>

      <section id="embed-code" className="space-y-3 scroll-mt-20">
        <h2 className="text-xl font-semibold">{copy.snippetHeading}</h2>
        <ol className="list-decimal pl-5 space-y-1 text-sm text-muted-foreground">
          {copy.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
        <p className="text-sm">{copy.snippetHelp}</p>
        <div className="flex flex-wrap gap-3 items-center">
          <WidgetPicker value={demoWidget} onChange={setDemoWidget} lang={lang} />
          <select aria-label="Language" value={snippetLang} onChange={(e) => setSnippetLang(e.target.value === "en" ? "en" : "ms")} className={`${selectClass} w-auto`}>
            <option value="ms">Bahasa Malaysia</option>
            <option value="en">English</option>
          </select>
        </div>
        <pre className="rounded-lg bg-muted p-3 text-xs overflow-x-auto whitespace-pre-wrap break-all select-all">{snippet}</pre>
        <Button type="button" variant="outline" onClick={copySnippet}>
          {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
          {copied ? copy.copied : copy.copy}
        </Button>
      </section>

      <section id="partner" className="scroll-mt-20">
        <Card className="border-primary/30">
          <CardContent className="p-5 md:p-6 space-y-4">
            <div>
              <h2 className="text-xl font-semibold">{copy.form.heading}</h2>
              <p className="text-sm text-muted-foreground mt-1">{copy.form.intro}</p>
            </div>
            {status === "done" ? (
              <p className="flex items-start gap-2 text-sm"><CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />{copy.form.success}</p>
            ) : (
              <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1"><Label htmlFor="fa-name">{copy.form.name}</Label><Input id="fa-name" value={form.name} onChange={(e) => set({ name: e.target.value })} maxLength={120} autoComplete="name" /></div>
                <div className="space-y-1"><Label htmlFor="fa-email">{copy.form.email}</Label><Input id="fa-email" type="email" required value={form.email} onChange={(e) => set({ email: e.target.value })} maxLength={254} autoComplete="email" /></div>
                <div className="space-y-1"><Label htmlFor="fa-wa">{copy.form.whatsapp}</Label><Input id="fa-wa" type="tel" value={form.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} maxLength={20} placeholder="+60 12 345 6789" autoComplete="tel" /></div>
                <div className="space-y-1"><Label htmlFor="fa-agency">{copy.form.agency}</Label><Input id="fa-agency" value={form.agency} onChange={(e) => set({ agency: e.target.value })} maxLength={120} autoComplete="organization" /></div>
                <div className="space-y-1 sm:col-span-2"><Label htmlFor="fa-site">{copy.form.website}</Label><Input id="fa-site" value={form.website} onChange={(e) => set({ website: e.target.value })} maxLength={200} placeholder="https://" /></div>
                <div className="space-y-1">
                  <Label htmlFor="fa-role">{copy.form.role}</Label>
                  <select id="fa-role" value={form.role} onChange={(e) => set({ role: e.target.value })} className={selectClass}>
                    {copy.form.roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="fa-widget">{copy.form.widget}</Label>
                  <select id="fa-widget" value={form.widget} onChange={(e) => set({ widget: e.target.value === "asb" ? "asb" : "home-loan" })} className={selectClass}>
                    {EMBED_WIDGET_KEYS.map((w) => <option key={w} value={w}>{EMBED_WIDGETS[w].title[lang]}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2 space-y-2">
                  {status === "error" && <p className="text-sm text-destructive">{copy.form.error}</p>}
                  <Button type="submit" disabled={status === "sending"}>
                    {status === "sending" && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {copy.form.submit}
                  </Button>
                  <p className="text-xs text-muted-foreground">{copy.form.privacy}</p>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        {copy.faq.map((f) => (
          <div key={f.question} className="space-y-1">
            <h3 className="font-semibold">{f.question}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{f.answer}</p>
          </div>
        ))}
      </section>
    </article>
  );
}
