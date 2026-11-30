-- =============================================================================
-- Migration 006: Prompt 3 — BIO-INEXA Career Directory & Employer Suggestions
-- Strictly ADDITIVE & IDEMPOTENT migration.
-- Preserves 100% of existing jobs, internships, workshops, courses, student,
-- company, notification, and admin tables without destructive modifications.
--
-- ROLLBACK INSTRUCTIONS (manual, only if reverting Prompt 3 tables):
--   DROP TABLE IF EXISTS public.career_directory_suggestions;
--   DROP TABLE IF EXISTS public.career_directory_employers;
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.career_directory_employers (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  alternate_names JSONB NOT NULL DEFAULT '[]'::jsonb,
  category TEXT NOT NULL,
  sector_id TEXT NOT NULL,
  sector_name TEXT NOT NULL,
  description TEXT NOT NULL,
  biotech_activities JSONB NOT NULL DEFAULT '[]'::jsonb,
  headquarters TEXT NOT NULL,
  headquarters_state TEXT NOT NULL,
  verified_locations JSONB NOT NULL DEFAULT '[]'::jsonb,
  common_job_families JSONB NOT NULL DEFAULT '[]'::jsonb,
  common_qualifications JSONB NOT NULL DEFAULT '[]'::jsonb,
  useful_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  official_website TEXT NOT NULL,
  official_careers_url TEXT,
  source_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  source_url TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'Verified'
    CHECK (verification_status IN ('Verified', 'Partially Verified', 'Unverified / Needs Review', 'Outdated', 'Link Unavailable')),
  last_checked_date TEXT NOT NULL,
  confidence_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cd_employers_sector ON public.career_directory_employers (sector_id);
CREATE INDEX IF NOT EXISTS idx_cd_employers_state ON public.career_directory_employers (headquarters_state);
CREATE INDEX IF NOT EXISTS idx_cd_employers_category ON public.career_directory_employers (category);

CREATE TABLE IF NOT EXISTS public.career_directory_suggestions (
  id TEXT PRIMARY KEY,
  organization_name TEXT NOT NULL,
  category TEXT NOT NULL,
  sector_id TEXT NOT NULL,
  headquarters TEXT NOT NULL,
  headquarters_state TEXT NOT NULL,
  official_website TEXT NOT NULL,
  official_careers_url TEXT,
  description TEXT NOT NULL,
  biotech_activities TEXT DEFAULT '',
  submitter_name TEXT NOT NULL,
  submitter_email TEXT NOT NULL,
  source_reference_url TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_notes TEXT NOT NULL DEFAULT '',
  reviewed_by TEXT NOT NULL DEFAULT '',
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cd_suggestions_status ON public.career_directory_suggestions (status);

-- Row Level Security (Supabase / PostgreSQL)
ALTER TABLE public.career_directory_employers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_directory_suggestions ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'career_directory_employers'
      AND policyname = 'Public read career directory employers'
  ) THEN
    CREATE POLICY "Public read career directory employers"
      ON public.career_directory_employers
      FOR SELECT
      USING (true);
  END IF;
END $$;

-- Suggestions table intentionally has NO public SELECT/UPDATE policy;
-- writes and admin reviews go through service-role API routes with validation & admin RBAC.
