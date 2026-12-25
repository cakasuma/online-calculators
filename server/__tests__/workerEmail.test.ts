import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker, { type Env } from "../../worker/index";
import { resetRateLimits } from "../apiCore";
import { buildNotify, buildWelcome, resetEmailLimits, unsubscribeToken, unsubscribeUrl, DAILY_CAP } from "../../worker/email";
import { createFakeD1 } from "./fakeD1";

// Welcome emails and lead alerts: the Worker posts to Resend after a sign-up.
// fetch is stubbed, so nothing leaves the test.

type Sent = { url: string; headers: Record<string, string>; body: Record<string, any> };
let sent: Sent[];
let resendStatus = 200;
let env: Env & { DB: ReturnType<typeof createFakeD1> };

const req = (url: string, init: RequestInit & { json?: unknown; ip?: string } = {}) =>
  new Request(`https://hellokalku.com${url}`, {
    ...init,
    headers: { "content-type": "application/json", "cf-connecting-ip": init.ip ?? "9.9.9.9", ...(init.headers ?? {}) },
    body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
  });

const signup = (json: Record<string, unknown>, ip?: string) => worker.fetch(req("/api/leads", { method: "POST", json, ip }), env);
const lead = { email: "Reader@Example.com", calculator: "fd", intent: "newsletter", source: "seasonal-fd", locale: "ms" };

beforeEach(() => {
  resetRateLimits();
  resetEmailLimits();
  sent = [];
  resendStatus = 200;
  env = {
    DB: createFakeD1(),
    ASSETS: { fetch: async () => new Response("asset") },
    RESEND_API_KEY: "re_test",
    UNSUBSCRIBE_SECRET: "s3cret",
    LEAD_NOTIFY_EMAIL: "owner@example.com",
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      sent.push({ url, headers: init.headers as Record<string, string>, body: JSON.parse(String(init.body)) });
      return new Response(JSON.stringify({ id: `email_${sent.length}` }), { status: resendStatus });
    }),
  );
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("welcome email", () => {
  it("sends one welcome in the page's language with a signed unsubscribe link", async () => {
    expect((await signup(lead)).status).toBe(201);
    expect(sent).toHaveLength(1);
    const [msg] = sent;
    expect(msg.url).toBe("https://api.resend.com/emails");
    expect(msg.headers.Authorization).toBe("Bearer re_test");
    expect(msg.headers["Idempotency-Key"]).toBe("welcome-1");
    expect(msg.body.to).toEqual(["reader@example.com"]);
    expect(msg.body.from).toBe("HelloKalku <noreply@mail.hellokalku.com>");
    expect(msg.body.subject).toBe("Terima kasih kerana mendaftar dengan HelloKalku");
    expect(msg.body.text).toContain("jadual simpanan tetap");
    const unsub = await unsubscribeUrl("reader@example.com", "ms", env);
    expect(msg.body.text).toContain(unsub);
    expect(msg.body.headers["List-Unsubscribe"]).toBe(`<${unsub}>`);
    expect(msg.body.headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    expect(await env.DB.prepare("SELECT email, kind, resend_id FROM email_log").first()).toEqual({
      email: "reader@example.com",
      kind: "welcome",
      resend_id: "email_1",
    });
  });

  it("falls back to English and to the intent's copy", async () => {
    await signup({ email: "a@example.com", calculator: "salary", intent: "newsletter", source: "first-save" });
    expect(sent[0].body.subject).toBe("Thanks for signing up with HelloKalku");
    expect(sent[0].body.text).toContain("one short email a month");
  });

  it("sends at most one welcome per address per 30 days", async () => {
    await signup(lead);
    await signup({ ...lead, email: "reader@example.com" });
    expect(sent).toHaveLength(1);
    expect(await env.DB.prepare("SELECT count(*) AS n FROM leads").first()).toEqual({ n: 2 });
  });

  it("never emails an address that unsubscribed", async () => {
    env.DB.exec("INSERT INTO unsubscribes (email, created_at) VALUES ('reader@example.com', 1)");
    expect((await signup(lead)).status).toBe(201);
    expect(sent).toHaveLength(0);
  });

  it("limits welcomes per IP so the form can't mail strangers", async () => {
    for (let i = 0; i < 5; i++) await signup({ ...lead, email: `p${i}@example.com` });
    expect(sent).toHaveLength(3);
    await signup({ ...lead, email: "other@example.com" }, "8.8.8.8");
    expect(sent).toHaveLength(4);
  });

  it("stops at the daily cap", async () => {
    const now = Date.now();
    for (let i = 0; i < DAILY_CAP.welcome; i++) env.DB.exec(`INSERT INTO email_log (email, kind, created_at) VALUES ('x${i}@e.com', 'welcome', ${now})`);
    await signup(lead);
    expect(sent).toHaveLength(0);
  });

  it("sends one welcome when two sign-ups for the same address overlap", async () => {
    await Promise.all([signup(lead, "1.1.1.1"), signup({ ...lead, email: "reader@example.com" }, "2.2.2.2")]);
    expect(sent.filter((s) => s.body.to[0] === "reader@example.com")).toHaveLength(1);
    expect(await env.DB.prepare("SELECT count(*) AS n FROM email_log WHERE kind = 'welcome'").first()).toEqual({ n: 1 });
  });

  it("stops at the combined daily cap so alerts and welcomes stay under 100", async () => {
    const now = Date.now();
    for (let i = 0; i < DAILY_CAP.total; i++) env.DB.exec(`INSERT INTO email_log (email, kind, created_at) VALUES ('o@e.com', 'notify', ${now})`);
    await signup(lead);
    expect(sent).toHaveLength(0);
    expect(DAILY_CAP.total).toBeLessThan(100);
    expect(DAILY_CAP.welcome).toBeLessThan(DAILY_CAP.total);
  });

  it("frees the reservation when the send throws, so a retry can welcome them", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("network down"); }));
    expect((await signup(lead)).status).toBe(201);
    expect(await env.DB.prepare("SELECT count(*) AS n FROM email_log").first()).toEqual({ n: 0 });
  });

  it("keeps the sign-up when Resend fails, and logs nothing", async () => {
    resendStatus = 500;
    expect((await signup(lead)).status).toBe(201);
    expect(await env.DB.prepare("SELECT count(*) AS n FROM email_log").first()).toEqual({ n: 0 });
  });

  it("sends nothing without the secrets", async () => {
    delete env.RESEND_API_KEY;
    expect((await signup(lead)).status).toBe(201);
    expect(sent).toHaveLength(0);
  });

  it("does not email for rejected sign-ups", async () => {
    expect((await signup({ ...lead, email: "nope" })).status).toBe(400);
    expect(sent).toHaveLength(0);
  });

  it("escapes HTML in the email body", () => {
    const { html } = buildWelcome({ id: 1, email: "a@b.co", calculator: "fd", intent: "newsletter" }, 'https://x/?a="<b>');
    expect(html).not.toContain('"<b>');
    expect(html).toContain("&quot;&lt;b&gt;");
  });
});

describe("lead alert to the owner", () => {
  const embed = {
    email: "agent@agency.my",
    name: "Aina",
    phone: "+60123456789",
    calculator: "housing",
    intent: "embed",
    source: "for-agents",
    locale: "en",
    context: { agency: "Best Homes", website: "https://besthomes.my", role: "property-agent", widget: "home-loan" },
  };

  it("emails the owner with the lead's details and Reply-To set to the lead", async () => {
    expect((await signup(embed)).status).toBe(201);
    expect(sent).toHaveLength(2);
    const alert = sent.find((s) => s.body.to[0] === "owner@example.com")!;
    expect(alert.body.reply_to).toBe("agent@agency.my");
    expect(alert.body.subject).toBe("New HelloKalku lead: embed plan interest (housing)");
    expect(alert.body.text).toContain("Agency: Best Homes");
    expect(alert.body.text).toContain("WhatsApp/phone: +60123456789");
    expect(alert.body.html).toBeUndefined();
  });

  it("does not alert for newsletter sign-ups", async () => {
    await signup(lead);
    expect(sent.every((s) => s.body.to[0] !== "owner@example.com")).toBe(true);
  });

  it("flattens line breaks in what the lead typed", () => {
    const { text } = buildNotify({ id: 1, email: "a@b.co", calculator: "housing", intent: "embed", name: "x\r\nBcc: evil@x.com" });
    expect(text).toContain("Name: x Bcc: evil@x.com");
  });
});

describe("/api/unsubscribe", () => {
  const link = async (email = "reader@example.com") => {
    const u = new URL(await unsubscribeUrl(email, "en", env));
    return u.pathname + u.search;
  };

  it("GET shows a confirm button and does not unsubscribe", async () => {
    const res = await worker.fetch(req(await link()), env);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
    expect(await res.text()).toContain('<form method="post"');
    expect(await env.DB.prepare("SELECT count(*) AS n FROM unsubscribes").first()).toEqual({ n: 0 });
  });

  it("POST (button or one-click) records the unsubscribe, and later sign-ups get no email", async () => {
    const res = await worker.fetch(req(await link(), { method: "POST", body: "List-Unsubscribe=One-Click", headers: { "content-type": "application/x-www-form-urlencoded" } }), env);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("unsubscribed");
    await worker.fetch(req(await link(), { method: "POST" }), env); // repeat is harmless
    expect(await env.DB.prepare("SELECT count(*) AS n FROM unsubscribes").first()).toEqual({ n: 1 });
    await signup(lead);
    expect(sent).toHaveLength(0);
  });

  it("rejects a forged or edited link", async () => {
    const forged = `/api/unsubscribe?e=someone%40example.com&t=${await unsubscribeToken("reader@example.com", "s3cret")}`;
    expect((await worker.fetch(req(forged, { method: "POST" }), env)).status).toBe(400);
    expect((await worker.fetch(req("/api/unsubscribe?e=a%40b.co&t=x", { method: "POST" }), env)).status).toBe(400);
    expect(await env.DB.prepare("SELECT count(*) AS n FROM unsubscribes").first()).toEqual({ n: 0 });
  });

  it("rejects every link when the secret is not set", async () => {
    const l = await link();
    delete env.UNSUBSCRIBE_SECRET;
    expect((await worker.fetch(req(l), env)).status).toBe(400);
  });
});
