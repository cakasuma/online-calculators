/**
 * Emails the Cloudflare Worker sends through Resend after a sign-up:
 *
 *  - a short welcome email to the person who signed up, saying honestly what
 *    they will get, with a working unsubscribe link (and the one-click
 *    List-Unsubscribe headers Gmail and Yahoo look for);
 *  - an alert to the site owner for leads someone has to follow up by hand
 *    (embed plan interest from /for-agents, adviser requests), with Reply-To
 *    set to the lead so a reply goes straight to them.
 *
 * Abuse guards, so the sign-up form can't be used to mail strangers:
 *  - at most one welcome per address per 30 days, and never to an address
 *    that unsubscribed (both kept in D1, see migrations/0002_email.sql);
 *  - at most 3 welcomes per IP per hour (per isolate, best effort) on top of
 *    the 20/min request limit in apiCore;
 *  - rolling 24-hour caps (see DAILY_CAP), under Resend's free 100/day.
 * Each send first reserves its email_log row in one atomic INSERT ... SELECT,
 * so overlapping sign-ups can't both pass the checks; a failed send removes
 * its reservation.
 *
 * Secrets (set with `wrangler secret put`, never in code or wrangler.jsonc):
 *   RESEND_API_KEY      sending-only key limited to mail.hellokalku.com
 *   UNSUBSCRIBE_SECRET  random string that signs unsubscribe links
 *   LEAD_NOTIFY_EMAIL   where lead alerts go
 * With RESEND_API_KEY or UNSUBSCRIBE_SECRET missing, nothing is sent and
 * sign-ups still save normally.
 */
import type { D1DatabaseLike } from "../server/d1Storage.js";

export interface EmailEnv {
  RESEND_API_KEY?: string;
  UNSUBSCRIBE_SECRET?: string;
  LEAD_NOTIFY_EMAIL?: string;
  /** Optional overrides, mainly for tests. */
  EMAIL_FROM?: string;
  SITE_URL?: string;
}

export interface SignupLead {
  id: number;
  email: string;
  name?: string;
  phone?: string;
  calculator: string;
  intent: string;
  locale?: string;
  source?: string;
  context?: Record<string, unknown>;
}

type Lang = "en" | "ms" | "id";

const DEFAULT_FROM = "HelloKalku <noreply@mail.hellokalku.com>";
const DEFAULT_SITE = "https://hellokalku.com";
const RESEND_URL = "https://api.resend.com/emails";

export const WELCOME_REPEAT_MS = 30 * 24 * 60 * 60 * 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;
/**
 * Rolling 24-hour caps. Together they stay under Resend's free 100/day, and
 * welcomes can never use up the room owner alerts need.
 */
export const DAILY_CAP: Record<"welcome" | "notify" | "total", number> = { welcome: 70, notify: 30, total: 90 };
const IP_WINDOW_MS = 60 * 60 * 1000;
const IP_MAX_WELCOMES = 3;

/** Lead kinds that a person has to follow up by hand. */
const NOTIFY_INTENTS = new Set(["embed", "consult", "partner"]);

// ── Copy ─────────────────────────────────────────────────────────────────────
// Keep these in step with what each form promises (client/src/lib/i18n.ts).
type Copy = Record<Lang, string>;

const WHAT_BY_SOURCE: Record<string, Copy> = {
  "seasonal-yearend": {
    en: "one email in March, when e-Filing opens, with the 2026 tax reliefs worth claiming and the receipts to keep.",
    ms: "satu e-mel pada bulan Mac, semasa e-Filing dibuka, tentang pelepasan cukai 2026 yang patut dituntut dan resit yang perlu disimpan.",
    id: "satu email di bulan Maret, saat e-Filing dibuka, berisi keringanan pajak 2026 yang layak diklaim dan bukti yang perlu disimpan.",
  },
  "seasonal-fd": {
    en: "a short email when a bank on our fixed deposit table changes its rate or runs a promotion above its board rate.",
    ms: "e-mel ringkas apabila bank dalam jadual simpanan tetap kami menukar kadar atau menawarkan promosi melebihi kadar papan.",
    id: "email singkat saat bank di tabel deposito kami mengubah suku bunga atau memberi promo di atas suku bunga papan.",
  },
  "seasonal-asb": {
    en: "one email when ASNB announces the 2027 dividend, with what it means for your balance.",
    ms: "satu e-mel apabila ASNB mengumumkan dividen 2027, berserta kesannya pada baki anda.",
    id: "satu email saat ASNB mengumumkan dividen 2027, beserta artinya untuk saldo Anda.",
  },
  "seasonal-zakatincome": {
    en: "one email before Ramadan with the latest nisab for your state and a link to work out your zakat again.",
    ms: "satu e-mel sebelum Ramadan berserta nisab terkini negeri anda dan pautan untuk mengira semula zakat anda.",
    id: "satu email sebelum Ramadan berisi nisab terbaru dan tautan untuk menghitung ulang zakat Anda.",
  },
  "seasonal-bonus": {
    en: "one email a month on tax, EPF and savings moves for the year your bonus lands.",
    ms: "satu e-mel sebulan tentang langkah cukai, KWSP dan simpanan untuk tahun bonus anda masuk.",
    id: "satu email per bulan tentang langkah pajak, EPF, dan tabungan untuk tahun bonus Anda masuk.",
  },
  "seasonal-savings": {
    en: "a monthly reminder to top up your savings, with the bank board rates we last checked.",
    ms: "peringatan bulanan untuk menambah simpanan, berserta kadar papan bank yang terakhir kami semak.",
    id: "pengingat bulanan untuk menambah tabungan, beserta suku bunga papan bank yang terakhir kami cek.",
  },
  "salary-tax-tips": {
    en: "one email a month with the tax relief and EPF moves that fit your salary.",
    ms: "satu e-mel sebulan tentang langkah pelepasan cukai dan KWSP yang sesuai dengan gaji anda.",
    id: "satu email per bulan tentang langkah keringanan pajak dan EPF yang sesuai dengan gaji Anda.",
  },
  "zakat-yearly-reminder": {
    en: "a reminder next year around your haul date, with the updated nisab and a link to work out your zakat again.",
    ms: "peringatan pada tahun depan menjelang tarikh haul anda, berserta nisab terkini dan pautan untuk mengira semula zakat anda.",
    id: "pengingat tahun depan menjelang tanggal haul Anda, beserta nisab terbaru dan tautan untuk menghitung ulang zakat Anda.",
  },
  "wasiat-shariah-lawyer": {
    en: "an email once we have a Shariah-compliant will writer ready. There's no obligation, and we won't pass on your details without asking you first.",
    ms: "e-mel sebaik sahaja kami ada penulis wasiat patuh Syariah. Tiada sebarang obligasi, dan kami tidak akan memberikan butiran anda kepada sesiapa tanpa bertanya dahulu.",
    id: "email setelah kami punya penyusun wasiat sesuai Syariah. Tanpa kewajiban, dan kami tidak akan meneruskan data Anda tanpa bertanya terlebih dahulu.",
  },
  "faraid-certified-consultant": {
    en: "an email once a vetted faraid adviser is available. We won't pass on your details without asking you first.",
    ms: "e-mel sebaik sahaja perunding faraid yang disemak sudah ada. Kami tidak akan memberikan butiran anda kepada sesiapa tanpa bertanya dahulu.",
    id: "email setelah konsultan faraid terverifikasi tersedia. Kami tidak akan meneruskan data Anda tanpa bertanya terlebih dahulu.",
  },
  "for-agents": {
    en: "a personal reply about putting HelloKalku calculators on your website. You can keep using the free embed code on the For agents page in the meantime.",
    ms: "balasan peribadi tentang cara meletakkan kalkulator HelloKalku di laman web anda. Sementara itu, anda boleh terus menggunakan kod benam percuma di halaman Untuk ejen.",
    id: "balasan pribadi tentang cara memasang kalkulator HelloKalku di situs Anda. Sementara itu, Anda tetap bisa memakai kode sematan gratis di halaman Untuk agen.",
  },
};

const WHAT_BY_INTENT: Record<string, Copy> = {
  newsletter: {
    en: "one short email a month with practical notes on salary, tax, zakat and planning in Malaysia.",
    ms: "satu e-mel ringkas sebulan dengan nota praktikal tentang gaji, cukai, zakat dan perancangan kewangan di Malaysia.",
    id: "satu email singkat per bulan berisi catatan praktis tentang gaji, pajak, zakat, dan perencanaan keuangan di Malaysia.",
  },
  reminder: {
    en: "a reminder when the date you asked about comes round.",
    ms: "peringatan apabila tiba tarikh yang anda minta.",
    id: "pengingat saat tanggal yang Anda minta tiba.",
  },
  consult: {
    en: "an email once an adviser is available. We won't pass on your details without asking you first.",
    ms: "e-mel sebaik sahaja perunding sudah ada. Kami tidak akan memberikan butiran anda kepada sesiapa tanpa bertanya dahulu.",
    id: "email setelah konsultan tersedia. Kami tidak akan meneruskan data Anda tanpa bertanya terlebih dahulu.",
  },
};

const WHAT_DEFAULT: Copy = {
  en: "emails about what you signed up for, and nothing else.",
  ms: "e-mel tentang perkara yang anda daftar sahaja, tidak lebih.",
  id: "email tentang hal yang Anda daftarkan saja, tidak lebih.",
};

const T = {
  subject: {
    en: "Thanks for signing up with HelloKalku",
    ms: "Terima kasih kerana mendaftar dengan HelloKalku",
    id: "Terima kasih sudah mendaftar di HelloKalku",
  },
  hi: { en: "Hi,", ms: "Hai,", id: "Halo," },
  thanks: {
    en: "Thanks for signing up on HelloKalku.",
    ms: "Terima kasih kerana mendaftar di HelloKalku.",
    id: "Terima kasih sudah mendaftar di HelloKalku.",
  },
  whatLabel: { en: "What you'll get:", ms: "Apa yang anda akan terima:", id: "Yang akan Anda terima:" },
  only: {
    en: "We'll only email you about this, and we never share your address.",
    ms: "Kami hanya akan menghantar e-mel tentang perkara ini, dan kami tidak berkongsi alamat e-mel anda dengan sesiapa.",
    id: "Kami hanya akan mengirim email tentang hal ini, dan kami tidak pernah membagikan alamat email Anda.",
  },
  notYou: {
    en: "If you didn't sign up, someone may have typed your address by mistake. You can ignore this email, or unsubscribe below and you won't hear from us again.",
    ms: "Jika anda tidak mendaftar, mungkin ada orang tersalah taip alamat anda. Anda boleh abaikan e-mel ini, atau berhenti melanggan di bawah dan kami tidak akan menghubungi anda lagi.",
    id: "Jika Anda tidak mendaftar, mungkin seseorang salah mengetik alamat Anda. Anda bisa mengabaikan email ini, atau berhenti berlangganan di bawah dan kami tidak akan menghubungi Anda lagi.",
  },
  unsubscribe: { en: "Unsubscribe", ms: "Berhenti melanggan", id: "Berhenti berlangganan" },
  noReply: {
    en: "This address doesn't take replies.",
    ms: "Alamat ini tidak menerima balasan.",
    id: "Alamat ini tidak menerima balasan.",
  },
} satisfies Record<string, Copy>;

export function langOf(locale?: string | null): Lang {
  const l = (locale ?? "").toLowerCase();
  if (l.startsWith("ms")) return "ms";
  if (l.startsWith("id")) return "id";
  return "en";
}

export function whatYoullGet(lead: Pick<SignupLead, "source" | "intent">, lang: Lang): string {
  const copy = (lead.source && WHAT_BY_SOURCE[lead.source]) || WHAT_BY_INTENT[lead.intent] || WHAT_DEFAULT;
  return copy[lang];
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export function buildWelcome(lead: SignupLead, unsubscribeUrl: string) {
  const lang = langOf(lead.locale);
  const what = whatYoullGet(lead, lang);
  const text = [
    T.hi[lang],
    "",
    T.thanks[lang],
    "",
    `${T.whatLabel[lang]} ${what}`,
    "",
    T.only[lang],
    "",
    T.notYou[lang],
    "",
    `${T.unsubscribe[lang]}: ${unsubscribeUrl}`,
    "",
    "HelloKalku · hellokalku.com",
    T.noReply[lang],
  ].join("\n");
  const p = (s: string) => `<p style="margin:0 0 16px">${s}</p>`;
  const html = `<!doctype html><html lang="${lang}"><body style="margin:0;padding:24px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;color:#1f2937">
<div style="max-width:520px;margin:0 auto">
${p(escapeHtml(T.hi[lang]))}
${p(escapeHtml(T.thanks[lang]))}
${p(`<strong>${escapeHtml(T.whatLabel[lang])}</strong> ${escapeHtml(what)}`)}
${p(escapeHtml(T.only[lang]))}
${p(escapeHtml(T.notYou[lang]))}
${p(`<a href="${escapeHtml(unsubscribeUrl)}" style="color:#2563eb">${escapeHtml(T.unsubscribe[lang])}</a>`)}
<p style="margin:24px 0 0;font-size:13px;color:#6b7280">HelloKalku · <a href="https://hellokalku.com" style="color:#6b7280">hellokalku.com</a><br>${escapeHtml(T.noReply[lang])}</p>
</div></body></html>`;
  return { subject: T.subject[lang], text, html };
}

const clip = (v: unknown, max = 200) =>
  String(v ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, max);

export function buildNotify(lead: SignupLead) {
  const ctx = lead.context ?? {};
  const kind = lead.intent === "embed" ? "embed plan interest" : lead.intent === "consult" ? "adviser request" : lead.intent;
  const rows: [string, unknown][] = [
    ["Email", lead.email],
    ["Name", lead.name],
    ["WhatsApp/phone", lead.phone],
    ["Agency", ctx.agency],
    ["Website", ctx.website],
    ["Role", ctx.role],
    ["Widget", ctx.widget],
    ["Calculator", lead.calculator],
    ["Form", lead.source],
    ["Language", lead.locale],
    ["Lead id", lead.id],
  ];
  const text = [
    `Someone left their details on hellokalku.com (${kind}).`,
    "",
    ...rows.filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => `${k}: ${clip(v)}`),
    "",
    "Reply to this email to answer them directly.",
  ].join("\n");
  return { subject: clip(`New HelloKalku lead: ${kind} (${lead.calculator})`, 120), text };
}

// ── Unsubscribe links ────────────────────────────────────────────────────────
const b64url = (bytes: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export async function unsubscribeToken(email: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`unsubscribe:${normalizeEmail(email)}`));
  return b64url(sig).slice(0, 32);
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function unsubscribeUrl(email: string, lang: Lang, env: EmailEnv): Promise<string> {
  const t = await unsubscribeToken(email, env.UNSUBSCRIBE_SECRET ?? "");
  const q = new URLSearchParams({ e: normalizeEmail(email), t, l: lang });
  return `${env.SITE_URL ?? DEFAULT_SITE}/api/unsubscribe?${q.toString()}`;
}

const PAGE = {
  title: { en: "Unsubscribe", ms: "Berhenti melanggan", id: "Berhenti berlangganan" },
  confirm: {
    en: "Stop all emails from HelloKalku to this address?",
    ms: "Hentikan semua e-mel daripada HelloKalku ke alamat ini?",
    id: "Hentikan semua email dari HelloKalku ke alamat ini?",
  },
  button: { en: "Unsubscribe", ms: "Berhenti melanggan", id: "Berhenti berlangganan" },
  done: {
    en: "You're unsubscribed. We won't email this address again.",
    ms: "Anda telah berhenti melanggan. Kami tidak akan menghantar e-mel ke alamat ini lagi.",
    id: "Anda sudah berhenti berlangganan. Kami tidak akan mengirim email ke alamat ini lagi.",
  },
  bad: {
    en: "This unsubscribe link isn't valid. Please use the link in the email exactly as it came.",
    ms: "Pautan berhenti melanggan ini tidak sah. Sila gunakan pautan dalam e-mel tanpa sebarang perubahan.",
    id: "Tautan berhenti berlangganan ini tidak valid. Gunakan tautan di email persis seperti aslinya.",
  },
  home: { en: "Back to HelloKalku", ms: "Kembali ke HelloKalku", id: "Kembali ke HelloKalku" },
} satisfies Record<string, Copy>;

function page(status: number, lang: Lang, body: string): Response {
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${PAGE.title[lang]} · HelloKalku</title></head>
<body style="margin:0;padding:40px 20px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1f2937"><main style="max-width:440px;margin:0 auto">
<h1 style="font-size:22px">${PAGE.title[lang]}</h1>${body}
<p style="margin-top:32px"><a href="/" style="color:#2563eb">${PAGE.home[lang]}</a></p></main></body></html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
      "Referrer-Policy": "no-referrer",
    },
  });
}

/**
 * GET shows a confirm button (so link scanners that open URLs don't
 * unsubscribe people); POST, from that button or from a mail app's one-click
 * List-Unsubscribe-Post, records the unsubscribe.
 */
export async function handleUnsubscribe(request: Request, env: EmailEnv, db: D1DatabaseLike): Promise<Response> {
  const url = new URL(request.url);
  const lang = langOf(url.searchParams.get("l"));
  if (request.method !== "GET" && request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "GET, POST" } });
  }
  const email = normalizeEmail(url.searchParams.get("e") ?? "");
  const token = url.searchParams.get("t") ?? "";
  const valid =
    !!env.UNSUBSCRIBE_SECRET &&
    email.length > 3 &&
    email.length <= 254 &&
    email.includes("@") &&
    safeEqual(token, await unsubscribeToken(email, env.UNSUBSCRIBE_SECRET));
  if (!valid) return page(400, lang, `<p>${PAGE.bad[lang]}</p>`);

  if (request.method === "GET") {
    const action = escapeHtml(`/api/unsubscribe?${url.searchParams.toString()}`);
    return page(
      200,
      lang,
      `<p>${PAGE.confirm[lang]}</p><form method="post" action="${action}"><button type="submit" style="font-size:16px;padding:10px 18px;border-radius:8px;border:0;background:#2563eb;color:#fff;cursor:pointer">${PAGE.button[lang]}</button></form>`,
    );
  }
  try {
    await db.prepare("INSERT OR IGNORE INTO unsubscribes (email, created_at) VALUES (?, ?)").bind(email, Date.now()).first();
  } catch (err) {
    console.error("[unsubscribe] failed to record", err);
    return page(500, lang, `<p>${escapeHtml("Something went wrong. Please try again in a minute.")}</p>`);
  }
  return page(200, lang, `<p>${PAGE.done[lang]}</p>`);
}

// ── Sending ──────────────────────────────────────────────────────────────────
const ipWelcomes = new Map<string, { count: number; reset: number }>();
export function resetEmailLimits(): void {
  ipWelcomes.clear();
}
function ipAllowsWelcome(ip: string, now: number): boolean {
  const b = ipWelcomes.get(ip);
  if (!b || b.reset < now) {
    ipWelcomes.set(ip, { count: 1, reset: now + IP_WINDOW_MS });
    return true;
  }
  b.count += 1;
  return b.count <= IP_MAX_WELCOMES;
}

async function countSince(db: D1DatabaseLike, sql: string, ...values: unknown[]): Promise<number> {
  const row = await db.prepare(sql).bind(...values).first<{ n: number }>();
  return Number(row?.n ?? 0);
}

async function sendViaResend(env: EmailEnv, payload: Record<string, unknown>, idempotencyKey: string): Promise<SendResult> {
  const res = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) return { ok: false, status: res.status };
  const body = (await res.json().catch(() => ({}))) as { id?: string };
  return { ok: true, id: body.id };
}

/**
 * Atomically reserves an email_log row for a send, only if the caps (and, for
 * a welcome, the one-per-address rule) still allow it. Returns the row id, or
 * null when the send must not happen.
 */
async function reserveSend(db: D1DatabaseLike, email: string, kind: "welcome" | "notify", leadId: number, now: number): Promise<number | null> {
  const dayAgo = now - DAY_MS;
  const onePerAddress = kind === "welcome" ? "AND NOT EXISTS (SELECT 1 FROM email_log WHERE email = ? AND kind = 'welcome' AND created_at >= ?)" : "";
  const values: unknown[] = [email, kind, leadId, now, dayAgo, DAILY_CAP.total, kind, dayAgo, DAILY_CAP[kind]];
  if (kind === "welcome") values.push(email, now - WELCOME_REPEAT_MS);
  const row = await db
    .prepare(
      `INSERT INTO email_log (email, kind, lead_id, created_at)
       SELECT ?, ?, ?, ?
       WHERE (SELECT count(*) FROM email_log WHERE created_at >= ?) < ?
         AND (SELECT count(*) FROM email_log WHERE kind = ? AND created_at >= ?) < ?
         ${onePerAddress}
       RETURNING id`,
    )
    .bind(...values)
    .first<{ id: number }>();
  return row ? Number(row.id) : null;
}

type SendResult = { ok: true; id?: string } | { ok: false; status: number };

/**
 * Reserves, sends, then keeps the reservation (with Resend's id) on success
 * or removes it if the send failed or threw. Returns null when the
 * reservation was refused.
 */
async function sendReserved(db: D1DatabaseLike, reserve: () => Promise<number | null>, send: () => Promise<SendResult>): Promise<SendResult | null> {
  const id = await reserve();
  if (id === null) return null;
  let sent: SendResult;
  try {
    sent = await send();
  } catch (err) {
    await db.prepare("DELETE FROM email_log WHERE id = ?").bind(id).first();
    throw err;
  }
  if (sent.ok) await db.prepare("UPDATE email_log SET resend_id = ? WHERE id = ?").bind(sent.id ?? null, id).first();
  else await db.prepare("DELETE FROM email_log WHERE id = ?").bind(id).first();
  return sent;
}

export type SendOutcome = { welcome: string; notify: string };

/**
 * Sends the welcome email and, for leads that need a person, the owner alert.
 * Never throws: a failure here must not affect the saved sign-up.
 */
export async function sendSignupEmails(lead: SignupLead, env: EmailEnv, db: D1DatabaseLike, ip = "unknown"): Promise<SendOutcome> {
  const out: SendOutcome = { welcome: "skipped", notify: "skipped" };
  if (!env.RESEND_API_KEY || !env.UNSUBSCRIBE_SECRET) {
    out.welcome = out.notify = "not-configured";
    return out;
  }
  const from = env.EMAIL_FROM ?? DEFAULT_FROM;
  const email = normalizeEmail(lead.email);
  const now = Date.now();

  try {
    const unsubscribed = await db.prepare("SELECT 1 AS x FROM unsubscribes WHERE email = ?").bind(email).first();
    if (unsubscribed) out.welcome = "unsubscribed";
    else if ((await countSince(db, "SELECT count(*) AS n FROM email_log WHERE email = ? AND kind = 'welcome' AND created_at >= ?", email, now - WELCOME_REPEAT_MS)) > 0)
      out.welcome = "already-welcomed";
    else if (!ipAllowsWelcome(ip, now)) out.welcome = "ip-limit";
    else {
      const lang = langOf(lead.locale);
      const unsub = await unsubscribeUrl(email, lang, env);
      const msg = buildWelcome(lead, unsub);
      const sent = await sendReserved(
        db,
        () => reserveSend(db, email, "welcome", lead.id, now),
        () =>
          sendViaResend(
            env,
            {
              from,
              to: [email],
              subject: msg.subject,
              text: msg.text,
              html: msg.html,
              headers: { "List-Unsubscribe": `<${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
              tags: [{ name: "kind", value: "welcome" }],
            },
            `welcome-${lead.id}`,
          ),
      );
      if (sent === null) out.welcome = "limit";
      else if (sent.ok) out.welcome = "sent";
      else {
        console.error(`[email] welcome send failed with HTTP ${sent.status}`);
        out.welcome = `error-${sent.status}`;
      }
    }
  } catch (err) {
    console.error("[email] welcome failed", err);
    out.welcome = "error";
  }

  if (NOTIFY_INTENTS.has(lead.intent) && env.LEAD_NOTIFY_EMAIL) {
    try {
      const to = env.LEAD_NOTIFY_EMAIL;
      const msg = buildNotify(lead);
      const sent = await sendReserved(db, () => reserveSend(db, normalizeEmail(to), "notify", lead.id, now), () =>
        sendViaResend(
          env,
          { from, to: [to], reply_to: email, subject: msg.subject, text: msg.text, tags: [{ name: "kind", value: "notify" }] },
          `notify-${lead.id}`,
        ),
      );
      if (sent === null) out.notify = "daily-cap";
      else if (sent.ok) out.notify = "sent";
      else {
        console.error(`[email] lead alert failed with HTTP ${sent.status}`);
        out.notify = `error-${sent.status}`;
      }
    } catch (err) {
      console.error("[email] lead alert failed", err);
      out.notify = "error";
    }
  }
  return out;
}
