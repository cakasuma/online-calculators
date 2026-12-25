/**
 * Cloudflare Worker entry for hellokalku.com.
 *
 * Static files (the prerendered pages in dist/public) are served by Workers
 * Static Assets without running this code; dist/public/_redirects and
 * _headers (generated from vercel.json by script/cloudflare-assets.ts) carry
 * the redirects and headers. wrangler.jsonc sends only /api/* here first.
 *
 * The API logic is server/apiCore.ts, the same code the Express server and
 * the Vercel Functions use, with D1 as storage.
 */
import {
  handleCreateLead,
  handleMetalPrices,
  handleRecordEvent,
  handleSalaryPercentile,
  clientIpFromForwardedFor,
  type HandlerResult,
} from "../server/apiCore.js";
import { D1Storage, type D1DatabaseLike } from "../server/d1Storage.js";
import { insertLeadSchema } from "../shared/schema.js";
import { handleUnsubscribe, sendSignupEmails, type EmailEnv } from "./email.js";

export interface Env extends EmailEnv {
  DB: D1DatabaseLike;
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/** The part of Cloudflare's ExecutionContext we use; absent in unit tests. */
export interface Ctx {
  waitUntil(promise: Promise<unknown>): void;
}

function toResponse(r: HandlerResult): Response {
  const headers = new Headers(r.headers);
  if (r.body === undefined) return new Response(null, { status: r.status, headers });
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(r.body), { status: r.status, headers });
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined; // handlers treat a missing body as invalid input (400)
  }
}

function clientIp(request: Request): string | undefined {
  return request.headers.get("cf-connecting-ip") ?? clientIpFromForwardedFor(request.headers.get("x-forwarded-for"));
}

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  toResponse({ status, body, headers });

type Route = {
  method: string;
  run: (request: Request, store: D1Storage, env: Env, ctx?: Ctx) => Promise<HandlerResult>;
};

const ROUTES: Record<string, Route> = {
  "/api/leads": {
    method: "POST",
    run: async (req, store, env, ctx) => {
      const body = await readJson(req);
      const ip = clientIp(req);
      const result = await handleCreateLead({ body, ip, userAgent: req.headers.get("user-agent") }, store);
      const id = (result.body as { id?: unknown } | undefined)?.id;
      const parsed = insertLeadSchema.safeParse(body);
      if (result.status === 201 && typeof id === "number" && parsed.success) {
        // Send after responding, so the form never waits on (or fails with) email.
        const sending = sendSignupEmails({ ...parsed.data, id }, env, env.DB, ip);
        if (ctx) ctx.waitUntil(sending);
        else await sending;
      }
      return result;
    },
  },
  "/api/events": {
    method: "POST",
    run: async (req, store) => handleRecordEvent({ body: await readJson(req), ip: clientIp(req) }, store),
  },
  "/api/salary-percentile": {
    method: "GET",
    run: async (_req, store) => handleSalaryPercentile(store),
  },
  "/api/metal-prices": {
    method: "GET",
    run: async (req) => handleMetalPrices(new URL(req.url).searchParams.get("currency")),
  },
};

export async function handleApi(request: Request, env: Env, ctx?: Ctx): Promise<Response> {
  const { pathname } = new URL(request.url);
  const path = pathname.replace(/\/+$/, "");
  if (path === "/api/unsubscribe") return handleUnsubscribe(request, env, env.DB);
  const route = ROUTES[path];
  if (!route) return json(404, { error: "Not found" });
  if (request.method !== route.method) {
    return json(405, { error: "Method not allowed" }, { Allow: route.method });
  }
  return toResponse(await route.run(request, new D1Storage(env.DB), env, ctx));
}

export default {
  async fetch(request: Request, env: Env, ctx?: Ctx): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/api" || pathname.startsWith("/api/")) return handleApi(request, env, ctx);
    // Anything else that reaches the Worker is a path with no matching file;
    // hand it back to the assets layer, which serves 404.html with a 404.
    return env.ASSETS.fetch(request);
  },
};
