import { handleMetalPrices } from "../server/handlers.js";
import { toResponse } from "../server/webAdapter.js";

// GET /api/metal-prices?currency=MYR — live gold/silver per gram for the zakat calculator.
export async function GET(request: Request): Promise<Response> {
  const currency = new URL(request.url).searchParams.get("currency");
  return toResponse(await handleMetalPrices(currency));
}
