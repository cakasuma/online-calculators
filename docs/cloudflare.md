# Hosting on Cloudflare Workers (free plan)

HelloKalku runs as one Cloudflare Worker named `hellokalku`:

- **Pages and files** (`dist/public`) are Workers Static Assets: free and
  unlimited, no Worker code runs for them.
- **`/api/*`** runs `worker/index.ts`, which uses the same handlers as the
  Express server and the Vercel Functions (`server/apiCore.ts`).
- **Storage** is a D1 (SQLite) database `hellokalku`
  (id `34737026-e5f9-4b15-ba77-3f7040db4f48`) with the `leads` and
  `calculation_events` tables from `worker/migrations/`.
- **PR previews** (Workers Builds runs `npx wrangler preview` on each branch)
  use a separate D1 database `hellokalku-preview`
  (id `bac363a7-207e-4ce6-8ef4-dc9d150e03d0`), set in the `previews` block of
  `wrangler.jsonc`, so test sign-ups on a preview never reach the live data.
  After adding a migration, apply it to both databases.
- **Analytics** is Cloudflare Web Analytics (cookie-free beacon), injected by
  `<SiteAnalytics />` when the build has `VITE_HOSTING=cloudflare`.

Free-plan limits that matter: 100,000 Worker requests a day (only `/api/*`
counts), 10 ms CPU per request, D1 5M rows read and 100k rows written a day.

## Commands

```sh
npm run build:cf      # site build for Cloudflare + _redirects/_headers from vercel.json
npx wrangler dev      # local Worker on http://localhost:8787 (local D1)
npm run db:cf:migrate # apply D1 migrations to the real database
npx wrangler deploy   # deploy (Workers Builds runs this on every push)
```

`vercel.json` stays the source of truth for redirects and headers;
`script/cloudflare-assets.ts` converts them. The `www` → apex redirect is a
host rule, so on Cloudflare it is a zone Redirect Rule instead.

Differences from Vercel: unknown paths return a real `404` status (Vercel
returned `200` with the 404 page). Currency-pair URLs such as
`/en/currency-converter/usd-myr` have no prerendered file, so they also come
back as `404` with the app shell; the page still renders in the browser, and
those URLs were already `noindex`.

## Cutover checklist (do not start without the owner's yes)

The domain stays registered at Vercel. Only its nameservers change.

1. Add `hellokalku.com` as a zone on the Cloudflare free plan.
2. Recreate these records in the Cloudflare zone **before** changing nameservers:

   | Type | Name | Value | Why |
   | --- | --- | --- | --- |
   | TXT | `@` | `google-site-verification=q9E8dmU7xAmczhN6Uj4B9MwFLrFIjN3zGz9UMi3vXQ4` | Search Console ownership; must stay |
   | CAA | `@` | `0 issue "pki.goog"` | certificate authority |
   | CAA | `@` | `0 issue "sectigo.com"` | certificate authority |
   | CAA | `@` | `0 issue "letsencrypt.org"` | certificate authority |

   Do not copy Vercel's two `ALIAS` records (`@` and `*`); they point at
   Vercel. There are no MX records (no email on this domain).
3. Change the nameservers at the registrar (Vercel → Domains → hellokalku.com)
   to the two Cloudflare gives for the zone.
4. Once the zone is active: Worker `hellokalku` → Settings → Domains → add
   Custom Domains `hellokalku.com` and `www.hellokalku.com`.
5. Zone → Rules → Redirect Rules: `www.hellokalku.com/*` →
   `https://hellokalku.com/${1}`, 301, keep query string.
6. Check `/en`, a calculator, the sign-up, `/api/metal-prices?currency=MYR`
   and an unknown URL on hellokalku.com; then re-submit the sitemap in
   Search Console.
7. Keep the Vercel project for a week as a fallback, then remove its domain.
