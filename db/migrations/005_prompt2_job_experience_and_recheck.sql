-- ============================================================================
-- BIO-INEXA Prompt 2 Additive Migration 005
-- Adds optional `experience_level` and `recheck_date` columns to `jobs` so
-- real experience requirements and explicit verification recheck dates persist
-- without fabricating placeholder defaults.
--
-- Safety:
--   - Additive only; preserves all existing rows, IDs, applications, and logs.
--   - Idempotent (`ADD COLUMN IF NOT EXISTS`).
--
-- Rollback instructions:
--   ALTER TABLE jobs DROP COLUMN IF EXISTS experience_level;
--   ALTER TABLE jobs DROP COLUMN IF EXISTS recheck_date;
-- ============================================================================

ALTER TABLE jobs
  ADD COLUMN IF NOT EXISTS experience_level TEXT DEFAULT '';

ALTER TABLE jobs
  ADD COLUMN IF NOT EXISTS recheck_date TEXT DEFAULT '';
