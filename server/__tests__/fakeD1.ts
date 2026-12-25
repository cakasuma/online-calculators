// A tiny D1 stand-in over Node's built-in SQLite, so the Worker's SQL runs for
// real in tests (D1 is SQLite too). Loaded with createRequire because
// node:sqlite is still flagged experimental in Node 22.
import { createRequire } from "node:module";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { D1DatabaseLike, D1PreparedStatementLike } from "../d1Storage";

const require = createRequire(import.meta.url);

export function createFakeD1(): D1DatabaseLike & { exec(sql: string): void } {
  // Typed locally: @types/node 20 predates node:sqlite.
  type Stmt = { get(...v: unknown[]): unknown; all(...v: unknown[]): unknown[] };
  type Db = { exec(sql: string): void; prepare(sql: string): Stmt };
  const { DatabaseSync } = require("node:sqlite") as { DatabaseSync: new (path: string) => Db };
  const db = new DatabaseSync(":memory:");
  const dir = path.resolve(import.meta.dirname, "../../worker/migrations");
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".sql")).sort()) {
    db.exec(readFileSync(path.join(dir, f), "utf8"));
  }
  const prepare = (query: string, bound: unknown[] = []): D1PreparedStatementLike => ({
    bind: (...values: unknown[]) => prepare(query, values),
    first: async <T,>() => ((db.prepare(query).get(...bound) as T | undefined) ?? null),
    all: async <T,>() => ({ results: db.prepare(query).all(...bound) as T[] }),
  });
  return { prepare: (q: string) => prepare(q), exec: (sql: string) => db.exec(sql) };
}
