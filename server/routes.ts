import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import {
  clientIpFromForwardedFor,
  handleCreateLead,
  handleMetalPrices,
  handleRecordEvent,
  handleSalaryPercentile,
  type HandlerResult,
} from "./handlers.js";

// Express adapter. The logic lives in ./handlers (shared with the Vercel
// Functions in /api); this file only maps requests and responses.

function clientIp(req: Request): string | undefined {
  return clientIpFromForwardedFor(req.headers["x-forwarded-for"]) ?? req.socket.remoteAddress ?? undefined;
}

function send(res: Response, r: HandlerResult) {
  if (r.headers) res.set(r.headers);
  if (r.body === undefined) return res.status(r.status).end();
  return res.status(r.status).json(r.body);
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/leads", async (req, res) => {
    send(
      res,
      await handleCreateLead({ body: req.body, ip: clientIp(req), userAgent: req.headers["user-agent"] }),
    );
  });

  app.post("/api/events", async (req, res) => {
    send(res, await handleRecordEvent({ body: req.body, ip: clientIp(req) }));
  });

  app.get("/api/salary-percentile", async (_req, res) => {
    send(res, await handleSalaryPercentile());
  });

  app.get("/api/metal-prices", async (req, res) => {
    send(res, await handleMetalPrices(typeof req.query.currency === "string" ? req.query.currency : undefined));
  });

  return createServer(app);
}
