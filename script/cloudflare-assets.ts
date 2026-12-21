/**
 * Writes Cloudflare Workers Static Assets config files into dist/public:
 *   _redirects  from vercel.json "redirects" (path-only ones)
 *   _headers    from vercel.json "headers"
 * so vercel.json stays the single source of truth while both hosts exist.
 *
 * Host-based redirects (www.hellokalku.com -> hellokalku.com) can't be
 * expressed in _redirects; they are a Cloudflare Redirect Rule on the zone.
 *
 * Run after the normal build: `npm run build:cf`.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

interface VercelRedirect {
  source: string;
  destination: string;
  permanent?: boolean;
  statusCode?: number;
  has?: unknown[];
}
interface VercelHeaderRule {
  source: string;
  headers: { key: string; value: string }[];
}
interface VercelConfig {
  redirects?: VercelRedirect[];
  headers?: VercelHeaderRule[];
}

/**
 * Convert a Vercel path pattern to one or more Cloudflare patterns.
 *  - `:name(a|b|c)`  expands into one pattern per alternative
 *  - `:name*` / `(.*)` become a `*` splat
 *  - plain `:name` stays a placeholder (Cloudflare supports these)
 */
export function vercelPatternToCloudflare(source: string): string[] {
  const alt = source.match(/:(\w+)\(([\w|-]+)\)/);
  if (alt) {
    return alt[2]
      .split("|")
      .flatMap((choice) => vercelPatternToCloudflare(source.replace(alt[0], choice)));
  }
  const converted = source.replace(/:\w+\*/g, "*").replace(/\(\.\*\)/g, "*");
  if (/[()]/.test(converted)) throw new Error(`Unsupported vercel.json pattern for Cloudflare: ${source}`);
  return [converted];
}

export function buildRedirects(config: VercelConfig): string {
  const lines: string[] = [];
  for (const r of config.redirects ?? []) {
    if (r.has?.length) continue; // host/header conditions: handled by a zone Redirect Rule
    const code = r.statusCode ?? (r.permanent === false ? 307 : 308);
    for (const src of vercelPatternToCloudflare(r.source)) {
      const dest = r.destination.replace(/:\w+\*/g, ":splat");
      lines.push(`${src} ${dest} ${code}`);
    }
  }
  return lines.join("\n") + "\n";
}

export function buildHeaders(config: VercelConfig): string {
  const blocks: string[] = [];
  for (const rule of config.headers ?? []) {
    for (const src of vercelPatternToCloudflare(rule.source)) {
      blocks.push([src, ...rule.headers.map((h) => `  ${h.key}: ${h.value}`)].join("\n"));
    }
  }
  return blocks.join("\n") + "\n";
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const outDir = path.join(root, "dist/public");
  if (!existsSync(path.join(outDir, "404.html"))) {
    console.error("[cloudflare-assets] dist/public/404.html missing; run `npm run build` first");
    process.exit(1);
  }
  const config = JSON.parse(readFileSync(path.join(root, "vercel.json"), "utf8")) as VercelConfig;
  writeFileSync(path.join(outDir, "_redirects"), buildRedirects(config), "utf8");
  writeFileSync(path.join(outDir, "_headers"), buildHeaders(config), "utf8");
  console.log("[cloudflare-assets] wrote dist/public/_redirects and dist/public/_headers");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
