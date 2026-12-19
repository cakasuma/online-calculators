import { handleSalaryPercentile } from "../server/handlers.js";
import { toResponse } from "../server/webAdapter.js";

// GET /api/salary-percentile — salary distribution from recent calculator events.
export async function GET(): Promise<Response> {
  return toResponse(await handleSalaryPercentile());
}
