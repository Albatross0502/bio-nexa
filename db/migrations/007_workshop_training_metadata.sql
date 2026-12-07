-- BIO-INEXA Additive Migration 007: Workshop Training & Verification Metadata
-- Non-destructive column additions supporting eligibility, certificate details,
-- official source attribution, and editorial verification tracking on workshops.

ALTER TABLE public.workshops ADD COLUMN IF NOT EXISTS eligibility TEXT DEFAULT '';
ALTER TABLE public.workshops ADD COLUMN IF NOT EXISTS certificate_info TEXT DEFAULT '';
ALTER TABLE public.workshops ADD COLUMN IF NOT EXISTS official_source TEXT DEFAULT '';
ALTER TABLE public.workshops ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'Verified';
ALTER TABLE public.workshops ADD COLUMN IF NOT EXISTS verified_by TEXT DEFAULT '';
ALTER TABLE public.workshops ADD COLUMN IF NOT EXISTS last_checked_date TEXT DEFAULT '';
