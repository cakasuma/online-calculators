-- HelloKalku D1 schema: mirrors the Postgres tables in shared/schema.ts that
-- the public API writes (leads, calculation_events). JSON columns are TEXT;
-- timestamps are milliseconds since epoch.
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  phone TEXT,
  name TEXT,
  calculator TEXT NOT NULL,
  intent TEXT NOT NULL,
  locale TEXT,
  source TEXT,
  utm TEXT,
  context TEXT,
  user_agent TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS leads_calculator_idx ON leads (calculator);
CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at);

CREATE TABLE IF NOT EXISTS calculation_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  calculator TEXT NOT NULL,
  event TEXT NOT NULL,
  session_id TEXT,
  locale TEXT,
  path TEXT,
  payload TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS events_calculator_event_idx ON calculation_events (calculator, event, created_at);
CREATE INDEX IF NOT EXISTS events_created_at_idx ON calculation_events (created_at);
