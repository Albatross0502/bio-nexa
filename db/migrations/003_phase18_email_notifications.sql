-- BIO-INEXA Phase 18: Transactional Email & Notification System Schema
-- Adds email_notification_logs, email_preferences, and in-app notification deduplication.

ALTER TABLE IF EXISTS user_notifications
  ADD COLUMN IF NOT EXISTS dedupe_key TEXT DEFAULT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_user_notifications_dedupe
  ON user_notifications (user_role, user_id, dedupe_key)
  WHERE dedupe_key IS NOT NULL;

CREATE TABLE IF NOT EXISTS email_notification_logs (
  id TEXT PRIMARY KEY,
  dedupe_key TEXT DEFAULT NULL,
  event_type TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'transactional',
  recipient_email TEXT NOT NULL,
  recipient_role TEXT NOT NULL DEFAULT 'public',
  recipient_user_id TEXT DEFAULT '',
  subject TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'none',
  status TEXT NOT NULL DEFAULT 'not_configured',
  provider_message_id TEXT DEFAULT '',
  error_message TEXT DEFAULT '',
  attempt_count INTEGER NOT NULL DEFAULT 0,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at TIMESTAMPTZ DEFAULT NULL
);

CREATE INDEX IF NOT EXISTS idx_email_logs_created ON email_notification_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_logs_recipient ON email_notification_logs(recipient_email, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_logs_owner ON email_notification_logs(recipient_role, recipient_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_logs_status ON email_notification_logs(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_logs_dedupe ON email_notification_logs(dedupe_key) WHERE dedupe_key IS NOT NULL;

CREATE TABLE IF NOT EXISTS email_preferences (
  email TEXT PRIMARY KEY,
  user_role TEXT NOT NULL DEFAULT 'public',
  user_id TEXT DEFAULT '',
  optional_opportunity_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  optional_workshop_updates BOOLEAN NOT NULL DEFAULT TRUE,
  optional_course_updates BOOLEAN NOT NULL DEFAULT TRUE,
  optional_newsletter BOOLEAN NOT NULL DEFAULT TRUE,
  unsubscribed_all_optional BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row-Level Security (server-side service role accesses these tables exclusively)
ALTER TABLE email_notification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_preferences ENABLE ROW LEVEL SECURITY;
