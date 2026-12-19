import { handleRecordEvent } from "../server/handlers.js";
import { readJson, requestIp, toResponse } from "../server/webAdapter.js";

// POST /api/events — anonymous calculator analytics events.
export async function POST(request: Request): Promise<Response> {
  return toResponse(await handleRecordEvent({ body: await readJson(request), ip: requestIp(request) }));
}
