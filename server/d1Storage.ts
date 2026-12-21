/**
 * Cloudflare D1 (SQLite) storage for the Worker. Implements only what the
 * public API needs (leads, calculator events, salary percentiles).
 *
 * The D1 types are declared locally (structurally) so the Node build and
 * tests don't need @cloudflare/workers-types.
 */
import type { CalculationEvent, InsertCalculationEvent, InsertLead, Lead } from "../shared/schema.js";
import type { ApiStore } from "./apiCore.js";
import { SALARY_WINDOW_DAYS, distributionFrom, type SalaryDistribution } from "./percentiles.js";

export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}
export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
}

const json = (v: unknown) => (v === undefined || v === null ? null : JSON.stringify(v));
export class D1Storage implements ApiStore {
  constructor(private readonly db: D1DatabaseLike) {}

  async createLead(input: InsertLead): Promise<Lead> {
    const createdAt = new Date();
    const row = await this.db
      .prepare(
        `INSERT INTO leads (email, phone, name, calculator, intent, locale, source, utm, context, user_agent, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      )
      .bind(
        input.email,
        input.phone ?? null,
        input.name ?? null,
        input.calculator,
        input.intent,
        input.locale ?? null,
        input.source ?? null,
        json(input.utm),
        json(input.context),
        input.userAgent ?? null,
        createdAt.getTime(),
      )
      .first<{ id: number }>();
    if (!row) throw new Error("D1 insert into leads returned no row");
    return {
      id: row.id,
      email: input.email,
      phone: input.phone ?? null,
      name: input.name ?? null,
      calculator: input.calculator,
      intent: input.intent,
      locale: input.locale ?? null,
      source: input.source ?? null,
      utm: input.utm ?? null,
      context: input.context ?? null,
      userAgent: input.userAgent ?? null,
      createdAt,
    };
  }

  async recordEvent(input: InsertCalculationEvent): Promise<CalculationEvent> {
    const createdAt = new Date();
    const row = await this.db
      .prepare(
        `INSERT INTO calculation_events (calculator, event, session_id, locale, path, payload, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      )
      .bind(
        input.calculator,
        input.event,
        input.sessionId ?? null,
        input.locale ?? null,
        input.path ?? null,
        json(input.payload),
        createdAt.getTime(),
      )
      .first<{ id: number }>();
    if (!row) throw new Error("D1 insert into calculation_events returned no row");
    return {
      id: row.id,
      calculator: input.calculator,
      event: input.event,
      sessionId: input.sessionId ?? null,
      locale: input.locale ?? null,
      path: input.path ?? null,
      payload: input.payload ?? null,
      createdAt,
    };
  }

  async getSalaryDistribution(): Promise<SalaryDistribution | null> {
    const windowStart = Date.now() - SALARY_WINDOW_DAYS * 24 * 60 * 60 * 1000;
    // json_type guards against rows where monthlySalary isn't a number
    // (/api/events accepts arbitrary JSON payloads).
    const { results } = await this.db
      .prepare(
        `SELECT json_extract(payload, '$.monthlySalary') AS v
         FROM calculation_events
         WHERE calculator = 'salary' AND event = 'calculator_complete' AND created_at >= ?
           AND json_valid(payload) AND json_type(payload, '$.monthlySalary') IN ('integer', 'real')`,
      )
      .bind(windowStart)
      .all<{ v: number }>();
    return distributionFrom(
      results.map((r) => Number(r.v)),
      windowStart,
    );
  }
}

