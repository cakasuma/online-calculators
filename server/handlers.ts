/**
 * API handlers bound to the Node storage (Postgres when DATABASE_URL is set,
 * otherwise in-memory). Used by the Express server (server/routes.ts) and the
 * Vercel Functions under /api. The logic itself lives in ./apiCore.ts, which
 * the Cloudflare Worker shares with its own D1 storage.
 *
 * NOTE: imports use explicit `.js` extensions because Vercel runs this as
 * native ESM ("type": "module"), where extensionless relative imports fail.
 */
import { storage } from "./storage.js";
import * as core from "./apiCore.js";

export {
  type HandlerResult,
  type ApiStore,
  rateLimited,
  resetRateLimits,
  clientIpFromForwardedFor,
  handleMetalPrices,
} from "./apiCore.js";

// Without DATABASE_URL, storage falls back to process memory. That is fine for
// local dev, but on Vercel the instance is discarded between requests, so a
// "successful" signup would be silently lost. Refuse instead of lying.
function leadStorageDurable(): boolean {
  return !(Boolean(process.env.VERCEL) && !process.env.DATABASE_URL);
}

export function handleCreateLead(input: { body: unknown; ip?: string; userAgent?: string | null }) {
  return core.handleCreateLead(input, storage, leadStorageDurable());
}

export function handleRecordEvent(input: { body: unknown; ip?: string }) {
  return core.handleRecordEvent(input, storage);
}

export function handleSalaryPercentile() {
  return core.handleSalaryPercentile(storage);
}
