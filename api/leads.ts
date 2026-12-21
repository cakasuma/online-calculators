import { handleCreateLead } from "../server/handlers.js";
import { readJson, requestIp, toResponse } from "../server/webAdapter.js";

// POST /api/leads — email sign-ups ("Send me tax-saving tips" etc.).
export async function POST(request: Request): Promise<Response> {
  return toResponse(
    await handleCreateLead({
      body: await readJson(request),
      ip: requestIp(request),
      userAgent: request.headers.get("user-agent"),
    }),
  );
}
