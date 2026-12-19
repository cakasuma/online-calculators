import { clientIpFromForwardedFor, type HandlerResult } from "./handlers.js";

// Adapter between the Web-standard Request/Response that Vercel Functions use
// and the framework-agnostic handlers. Lives outside /api so it is not itself
// deployed as a function.

export function toResponse(r: HandlerResult): Response {
  const headers = new Headers(r.headers);
  if (r.body === undefined) return new Response(null, { status: r.status, headers });
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(r.body), { status: r.status, headers });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined; // handlers treat a missing body as invalid input (400)
  }
}

export function requestIp(request: Request): string | undefined {
  return clientIpFromForwardedFor(request.headers.get("x-forwarded-for"));
}
