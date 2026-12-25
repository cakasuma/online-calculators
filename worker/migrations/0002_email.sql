-- Welcome emails and lead alerts sent through Resend (worker/email.ts).
-- email_log keeps one row per email we sent, so the Worker can send at most
-- one welcome per address per 30 days and stay under a daily cap.
-- unsubscribes holds every address that clicked the unsubscribe link; nothing
-- is ever emailed to an address in it.
CREATE TABLE IF NOT EXISTS email_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  kind TEXT NOT NULL,
  lead_id INTEGER,
  resend_id TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS email_log_email_kind_idx ON email_log (email, kind, created_at);
CREATE INDEX IF NOT EXISTS email_log_kind_created_idx ON email_log (kind, created_at);

CREATE TABLE IF NOT EXISTS unsubscribes (
  email TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);
