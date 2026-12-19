/**
 * Framework-agnostic API handlers that take their storage explicitly.
 *
 * Three hosts sit on top of these: the Express dev/prod server
 * (server/routes.ts) and the Vercel Functions under /api go through
 * ./handlers.ts, which binds the Postgres/in-memory storage; the Cloudflare
 * Worker (worker/index.ts) passes its D1 storage. This module imports no
 * database driver, so the Worker bundle stays small.
 *
 * Each handler takes plain inputs and returns `{ status, body?, headers? }`.
 *
 * NOTE: imports use explicit `.js` extensions because Vercel runs this as
 * native ESM ("type": "module"), where extensionless relative imports fail.
 */
import type { IStorage } from "./storage.js";
import { fetchMetalPrices } from "./metalPrices.js";
import { insertLeadSchema, insertEventSchema } from "../shared/schema.js";

/** The storage operations the public API needs. */
export type ApiStore = Pick<IStorage, "createLead" | "recordEvent" | "getSalaryDistribution">;

export interface HandlerResult {
  status: number;
  body?: unknown;
  headers?: Record<string, string>;
}

// ── Rate limiting ────────────────────────────────────────────────────────────
// In-memory and therefore per-instance: on Vercel each warm function instance,
// and on Cloudflare each Worker isolate, keeps its own bucket. That is a
// best-effort brake on abuse, not a guarantee.
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 20;
const rateBucket = new Map<string, { count: number; reset: number }>();

export function rateLimited(key: string, now = Date.now()): boolean {
  const bucket = rateBucket.get(key);
  if (!bucket || bucket.reset < now) {
    rateBucket.set(key, { count: 1, reset: now + RATE_WINDOW_MS });
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_MAX;
}

export function resetRateLimits(): void {
  rateBucket.clear();
}

/** First hop of x-forwarded-for, which is the client on Vercel and behind most proxies. */
export function clientIpFromForwardedFor(header: string | string[] | null | undefined): string | undefined {
  const raw = Array.isArray(header) ? header[0] : header;
  return raw?.split(",")[0]?.trim() || undefined;
}

// ── Handlers ─────────────────────────────────────────────────────────────────
export async function handleCreateLead(
  input: { body: unknown; ip?: string; userAgent?: string | null },
  store: ApiStore,
  /** False when leads would be lost (e.g. serverless with no database). */
  durable = true,
): Promise<HandlerResult> {
  if (rateLimited(`lead:${input.ip ?? "unknown"}`)) {
    return { status: 429, body: { error: "Too many requests" } };
  }

  const parsed = insertLeadSchema.safeParse(input.body);
  if (!parsed.success) {
    return { status: 400, body: { error: "Invalid input", details: parsed.error.flatten() } };
  }

  if (!durable) {
    console.error("[lead] no durable storage configured; refusing to accept a lead that would be lost");
    return { status: 503, body: { error: "Sign-ups are temporarily unavailable" } };
  }

  try {
    const userAgent = input.userAgent?.toString().slice(0, 500);
    const lead = await store.createLead({ ...parsed.data, userAgent });
    return { status: 201, body: { id: lead.id, ok: true } };
  } catch (err) {
    console.error("[lead] failed to persist", err);
    return { status: 500, body: { error: "Failed to save lead" } };
  }
}

export async function handleRecordEvent(input: { body: unknown; ip?: string }, store: ApiStore): Promise<HandlerResult> {
  if (rateLimited(`evt:${input.ip ?? "unknown"}`)) {
    return { status: 429, body: { error: "Too many requests" } };
  }

  const parsed = insertEventSchema.safeParse(input.body);
  if (!parsed.success) {
    return { status: 400, body: { error: "Invalid input" } };
  }

  try {
    await store.recordEvent({ ...parsed.data });
    return { status: 204 };
  } catch (err) {
    console.error("[event] failed to record", err);
    return { status: 500, body: { error: "Failed to record event" } };
  }
}

export async function handleSalaryPercentile(store: ApiStore): Promise<HandlerResult> {
  try {
    const dist = await store.getSalaryDistribution();
    // Cache for 1 hour to absorb load — percentiles change slowly and the
    // window is 180 days, so this stays accurate enough for the UI.
    const headers = { "Cache-Control": "public, max-age=3600, s-maxage=3600" };
    if (!dist) return { status: 200, headers, body: { available: false } };
    return {
      status: 200,
      headers,
      body: {
        available: true,
        sampleSize: dist.sampleSize,
        windowStart: dist.windowStart,
        breakpoints: dist.breakpoints,
      },
    };
  } catch (err) {
    console.error("[salary-percentile] failed", err);
    return { status: 500, body: { available: false } };
  }
}

export async function handleMetalPrices(currency?: string | null): Promise<HandlerResult> {
  const result = await fetchMetalPrices(currency || "MYR");
  if (result.ok) return { status: 200, body: result.data };
  return { status: 500, body: { error: result.error } };
}
