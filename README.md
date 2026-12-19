# ToolHub MY

ToolHub MY is a mobile-first utility tools web app built with Vite + React + wouter routing.

## Current Tool Categories

- **Finance:** Malaysia Salary Calculator, Currency Converter (MYR + 16 currencies, 46 prerendered pair pages like `/en/currency-converter/usd-to-myr`)
- **Math:** Basic Calculator, Scientific Calculator
- **Islamic:** Faraid Calculator, Zakat Calculator
- **Documents:** Wasiat Guide

## Development

```bash
npm install
cp .env.example .env
npm run dev
```

## Environment Variables

### Ads (build-time, Vite)

- `VITE_ADSENSE_CLIENT` – your AdSense publisher ID (e.g. `ca-pub-...`)
- `VITE_ADSENSE_SLOT_TOP` – ad slot ID for the global top ad placement
- `VITE_ADSENSE_SLOT_HOME` – ad slot ID for the homepage ad placement

The sample values in `.env.example` are placeholders; replace them with the IDs from your AdSense account. For Vercel, set the three `VITE_ADSENSE_*` variables in **Project Settings → Environment Variables** for Production, Preview, and Development, then rebuild and redeploy. The client is compiled at build time, so changing runtime-only variables does not update an existing deployment.
AdSense network scripts/requests are only enabled in production builds (`import.meta.env.PROD`).

### Site contact

The About and Contact pages link to the existing site operator at [amammustofa.com](https://amammustofa.com). No direct contact email is currently configured. When the operator has a public support address, set `CONTACT_EMAIL` in `client/src/config/legal.ts`; the contact pages and privacy/terms pages will then expose it as a mail link.

### Analytics (Vercel)

Pageviews and custom events both go to Vercel Web Analytics:

- The `<Analytics />` component in `client/src/App.tsx` collects pageviews automatically once you enable Web Analytics in your Vercel project's **Analytics** tab.
- Custom events (`pageview`, `cta_view`, `cta_click`, `lead_submit_success`, `lead_submit_error`, `calculator_complete`) are emitted from `client/src/lib/analytics.ts` via `@vercel/analytics`'s `track()`. Each is tagged with `calculator`, `intent`, and `source` so you can filter the funnel by tool.

No env vars needed — the package picks up your Vercel project automatically when deployed.

### Lead capture & events (runtime, server)

- `DATABASE_URL` – Postgres connection string used by `server/db.ts` (drizzle + `postgres-js`).

When set, leads from the `LeadCaptureCard` (Faraid, Wasiat, Zakat, Salary) and event pings are persisted to the `leads` and `calculation_events` tables. Run `npx drizzle-kit push` to apply the schema. If unset, the server falls back to in-memory storage so the app still runs locally — leads and events are lost on restart. The endpoints `POST /api/leads` and `POST /api/events` are rate-limited per IP (20 req/min).

**On Vercel** the API runs as Vercel Functions from the root `api/` directory (`leads`, `events`, `salary-percentile`, `metal-prices`). They share their logic with the Express routes through `server/handlers.ts`, so local dev (`npm run dev`) and production behave the same. Because a function instance is discarded between requests, in-memory storage would silently lose sign-ups: with `DATABASE_URL` unset on Vercel, `POST /api/leads` returns `503` instead of pretending to succeed. Set `DATABASE_URL` for Production **and** Preview in **Project Settings → Environment Variables**. The per-IP rate limit is per warm instance there, so treat it as a best-effort brake.

## Setting up Supabase as your DB

Supabase is plain Postgres + a built-in table editor, so it works with the existing `DATABASE_URL` setup with no code changes.

1. Create a project at [supabase.com](https://supabase.com) (free tier is enough). Pick a region close to your Vercel one.
2. In the project dashboard go to **Project Settings → Database → Connection string**.
3. You'll see three tabs. Use them like this:

   | Use case | Tab to copy | Port | Why |
   |---|---|---|---|
   | Vercel runtime (`DATABASE_URL`) | **Transaction pooler** | 6543 | Serverless functions open many short-lived connections; the transaction pooler handles that safely. Our driver already runs with `prepare: false`, which is required here. |
   | Local migrations (`drizzle-kit push`) | **Direct connection** (or **Session pooler** if your network is IPv4-only) | 5432 | Migrations need session-level features that the transaction pooler doesn't allow. |

   Replace `[YOUR-PASSWORD]` in the URL with the database password you set when creating the project.

4. Apply the schema once from your laptop:
   ```bash
   DATABASE_URL="postgres://...:5432/postgres" npx drizzle-kit push
   ```
   This creates the `leads` and `calculation_events` tables.

5. In Vercel: **Project Settings → Environment Variables** → add `DATABASE_URL` with the **transaction pooler** URL (port 6543). Set it for *Production*, *Preview*, and *Development*.

6. Redeploy. Submit a test lead from `/faraid`, `/wasiat`, `/zakat`, or `/salary`, then go to the Supabase **Table Editor** → `leads` to see it land.

Notes:
- Tables created by `drizzle-kit push` are owned by the `postgres` role, so RLS is irrelevant — only your server connects with that role; the client never talks to Supabase directly.
- If you later add a public-readable `/admin/leads` page, gate it with basic auth or a session check; do **not** expose the Supabase anon key from the client.

## Currency converter & FX rates

The converter (`/currency-converter`, plus a prerendered landing page per pair such as `/currency-converter/usd-to-myr` in en/ms/id) reads ECB reference rates from the free [Frankfurter](https://frankfurter.dev) API in the browser, with no API key. A dated snapshot in `client/src/lib/currency.ts` is the offline fallback and the source of the numbers in prerendered HTML. Refresh it before deploying:

```bash
npx tsx script/update-fx-rates.ts && npx tsx script/generate-sitemap.ts
```

Add or remove pairs in `client/src/config/currencyPairs.ts`; routes, copy, sitemap entries and OG images are generated from that list.

## Production Build

```bash
npm run build
npm run start
```

## Vercel Deployment

This repo is ready for Vercel deployment:

- `vercel.json` sets `npm run build` and output to `dist/public`
- Known routes are prerendered as static HTML. Unknown extensionless routes use the noindex 404 fallback, while client-side routing displays the localized not-found page.
- The build excludes localized pages with fewer than 300 visible words from indexing and `sitemap.xml`; add useful original content before submitting those URLs for indexing.

### Suggested Vercel Setup

1. Import this repository into Vercel.
2. Framework preset: **Other**.
3. Build command: `npm run build`.
4. Output directory: `dist/public`.
5. Install command: `npm install`.
6. Add Production Environment Variables:
   - `VITE_ADSENSE_CLIENT`
   - `VITE_ADSENSE_SLOT_TOP`
   - `VITE_ADSENSE_SLOT_HOME`
   - `DATABASE_URL` (Supabase transaction pooler URL — see "Setting up Supabase" above)
7. Open the **Analytics** tab in Vercel and click **Enable** so pageviews + custom events start collecting.

### Subdomain Connection Notes

When you are ready to connect a subdomain (for example `tools.example.com`):

1. In Vercel project settings, open **Domains** and add your subdomain.
2. In your DNS provider, create a `CNAME` record pointing the subdomain to `cname.vercel-dns.com`.
3. Wait for DNS propagation, then verify SSL is issued in Vercel.
4. Optional: set the subdomain as your Production Domain in Vercel.

> If you are using Cloudflare proxy mode, ensure SSL/TLS mode is compatible (typically Full or Full Strict).
