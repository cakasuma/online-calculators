/**
 * Which host this build targets. Set at build time:
 *   npm run build      -> Vercel (default)
 *   npm run build:cf   -> Cloudflare Workers (VITE_HOSTING=cloudflare)
 *
 * Read through `import.meta.env` in the browser bundle (Vite) and through
 * `process.env` when the prerender script imports config under tsx.
 */
type Env = Record<string, string | undefined>;
const viteEnv: Env | undefined = import.meta.env;
const nodeEnv: Env | undefined = typeof process !== "undefined" ? process.env : undefined;
const read = (key: string): string | undefined => viteEnv?.[key] ?? nodeEnv?.[key];

export type Hosting = "vercel" | "cloudflare";
export const HOSTING: Hosting = read("VITE_HOSTING") === "cloudflare" ? "cloudflare" : "vercel";

/** Public Cloudflare Web Analytics site token (it is visible in the page by design). */
export const CF_ANALYTICS_TOKEN = read("VITE_CF_ANALYTICS_TOKEN")?.trim() || "";

export const HOSTING_LABELS: Record<Hosting, { analytics: string; host: string }> = {
  vercel: { analytics: "Vercel Analytics", host: "Vercel" },
  cloudflare: { analytics: "Cloudflare Web Analytics", host: "Cloudflare" },
};
