-- ============================================================================
-- BIO-INEXA Migration 005 — Persist Job Experience Level & Recheck Date
-- ============================================================================
-- Purpose:
--   Stores actual per-job experience level and verification recheck date on
--   `jobs` instead of synthesizing hardcoded placeholders in API/UI mappers.
--
-- Safety:
--   - Additive only: adds nullable/defaulted columns with zero data loss.
--   - Preserves all existing jobs, verification audit records, and applications.
--
-- Rollback (if ever needed):
--   ALTER TABLE public.jobs
--     DROP COLUMN IF EXISTS recheck_date,
--     DROP COLUMN IF EXISTS experience_level;
-- ============================================================================

ALTER TABLE public.jobs
  ADD COLUMN IF NOT EXISTS experience_level TEXT NOT NULL DEFAULT 'Not Specified',
  ADD COLUMN IF NOT EXISTS recheck_date TEXT NOT NULL DEFAULT '';
