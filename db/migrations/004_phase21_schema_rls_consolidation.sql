-- =========================================================================
-- BIO-INEXA Migration 004: Consolidated Phase 14-18 Schema & RLS Hardening
--
-- Idempotent PostgreSQL/Supabase migration for existing deployments that
-- ran 001..003. Ensures:
--   1. All Phase 14-16 student, company, saved-item, redirect & notification
--      tables exist with indexes and strict Row-Level Security (zero anon access).
--   2. user_notifications allows user_role = 'admin' (for Phase 18 Admin
--      Notification Center) and includes dedupe_key uniqueness.
--   3. All Phase 18 email_notification_logs & email_preferences tables exist
--      with RLS enabled.
--   4. Service-role-only RLS is explicitly active on every private table.
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Phase 14: Student Accounts, Sessions & DPDP Deletion Requests
CREATE TABLE IF NOT EXISTS student_accounts (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    email VARCHAR(320) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'student' CHECK (role IN ('student')),
    degree_title VARCHAR(255) DEFAULT '',
    institution VARCHAR(255) DEFAULT '',
    specialization VARCHAR(255) DEFAULT '',
    graduation_year VARCHAR(16) DEFAULT '',
    location VARCHAR(255) DEFAULT '',
    skills JSONB NOT NULL DEFAULT '[]'::jsonb,
    bio TEXT DEFAULT '',
    linkedin_url TEXT DEFAULT '',
    orcid_id VARCHAR(64) DEFAULT '',
    profile_visibility VARCHAR(32) NOT NULL DEFAULT 'private' CHECK (profile_visibility IN ('private')),
    email_verified BOOLEAN NOT NULL DEFAULT false,
    email_verified_at TIMESTAMPTZ,
    verification_token_hash VARCHAR(128),
    verification_expires_at TIMESTAMPTZ,
    reset_token_hash VARCHAR(128),
    reset_expires_at TIMESTAMPTZ,
    privacy_consent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    account_status VARCHAR(32) NOT NULL DEFAULT 'active'
        CHECK (account_status IN ('active', 'deletion_pending', 'suspended')),
    deletion_requested_at TIMESTAMPTZ,
    deletion_reason TEXT,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_sessions (
    jti TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES student_accounts(id) ON DELETE CASCADE,
    token_hash VARCHAR(128) UNIQUE NOT NULL,
    user_agent TEXT DEFAULT '',
    ip_address_masked VARCHAR(64) DEFAULT 'unknown',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS student_deletion_requests (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    student_id TEXT NOT NULL,
    email_hash VARCHAR(128) NOT NULL,
    reason TEXT DEFAULT '',
    status VARCHAR(32) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'completed', 'cancelled')),
    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMPTZ
);

-- 2. Phase 15: Company Accounts, Sessions, Audit Logs & Jobs Employer Metadata
CREATE TABLE IF NOT EXISTS company_accounts (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    contact_title TEXT NOT NULL DEFAULT '',
    contact_phone TEXT NOT NULL DEFAULT '',
    organization_name TEXT NOT NULL,
    organization_type TEXT NOT NULL DEFAULT 'Private Biopharma',
    official_website TEXT NOT NULL DEFAULT '',
    headquarters_location TEXT NOT NULL DEFAULT '',
    organization_size TEXT NOT NULL DEFAULT '',
    founded_year TEXT NOT NULL DEFAULT '',
    industry_focus TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    registration_identifier TEXT NOT NULL DEFAULT '',
    linkedin_url TEXT NOT NULL DEFAULT '',
    default_application_destination_type TEXT NOT NULL DEFAULT 'external_url',
    default_application_url TEXT NOT NULL DEFAULT '',
    default_application_email TEXT NOT NULL DEFAULT '',
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    email_verified_at TIMESTAMPTZ,
    verification_token_hash TEXT,
    verification_token_expires_at TIMESTAMPTZ,
    reset_token_hash TEXT,
    reset_token_expires_at TIMESTAMPTZ,
    verification_status TEXT NOT NULL DEFAULT 'unverified',
    verification_submitted_at TIMESTAMPTZ,
    verification_evidence_url TEXT NOT NULL DEFAULT '',
    verification_notes TEXT NOT NULL DEFAULT '',
    verified_by TEXT,
    verified_at TIMESTAMPTZ,
    rejection_reason TEXT NOT NULL DEFAULT '',
    account_status TEXT NOT NULL DEFAULT 'active',
    suspended_at TIMESTAMPTZ,
    suspended_by TEXT,
    suspension_reason TEXT NOT NULL DEFAULT '',
    privacy_consent_accepted BOOLEAN NOT NULL DEFAULT FALSE,
    privacy_consent_at TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS company_sessions (
    jti TEXT PRIMARY KEY,
    company_id TEXT NOT NULL REFERENCES company_accounts(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    user_agent TEXT NOT NULL DEFAULT '',
    ip_masked TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS company_audit_logs (
    id TEXT PRIMARY KEY,
    company_id TEXT NOT NULL,
    actor_type TEXT NOT NULL DEFAULT 'company',
    actor_id TEXT NOT NULL DEFAULT '',
    actor_email TEXT NOT NULL DEFAULT '',
    action TEXT NOT NULL,
    target_type TEXT NOT NULL DEFAULT 'company',
    target_id TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'success',
    ip_masked TEXT NOT NULL DEFAULT '',
    details TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE IF EXISTS jobs ADD COLUMN IF NOT EXISTS company_account_id TEXT NOT NULL DEFAULT '';
ALTER TABLE IF EXISTS jobs ADD COLUMN IF NOT EXISTS application_destination_type TEXT NOT NULL DEFAULT 'external_url';
ALTER TABLE IF EXISTS jobs ADD COLUMN IF NOT EXISTS application_email TEXT NOT NULL DEFAULT '';
ALTER TABLE IF EXISTS jobs ADD COLUMN IF NOT EXISTS application_instructions TEXT NOT NULL DEFAULT '';

-- 3. Phase 16: Saved Items, External Redirect Tracking & Notifications
CREATE TABLE IF NOT EXISTS student_saved_items (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES student_accounts(id) ON DELETE CASCADE,
    item_type VARCHAR(32) NOT NULL CHECK (item_type IN ('job', 'internship', 'workshop', 'course', 'opportunity')),
    item_id TEXT NOT NULL,
    title TEXT NOT NULL,
    organization TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT '',
    url TEXT NOT NULL DEFAULT '',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, item_type, item_id)
);

CREATE TABLE IF NOT EXISTS student_external_redirects (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES student_accounts(id) ON DELETE CASCADE,
    opportunity_id TEXT NOT NULL,
    opportunity_type VARCHAR(32) NOT NULL CHECK (opportunity_type IN ('job', 'internship', 'workshop', 'course', 'opportunity')),
    title TEXT NOT NULL,
    organization TEXT NOT NULL DEFAULT '',
    external_url TEXT NOT NULL,
    self_status VARCHAR(64) NOT NULL DEFAULT 'Redirect Opened'
        CHECK (self_status IN (
            'Redirect Opened',
            'Applied Externally (Self-Reported)',
            'Interviewing (Self-Reported)',
            'Archived'
        )),
    notes TEXT NOT NULL DEFAULT '',
    opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, opportunity_type, opportunity_id)
);

CREATE TABLE IF NOT EXISTS user_notifications (
    id TEXT PRIMARY KEY,
    user_role VARCHAR(16) NOT NULL CHECK (user_role IN ('student', 'company', 'admin')),
    user_id TEXT NOT NULL,
    category VARCHAR(32) NOT NULL DEFAULT 'system'
        CHECK (category IN ('account', 'verification', 'application', 'opportunity', 'system')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    link TEXT NOT NULL DEFAULT '',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    dedupe_key TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Upgrade legacy user_notifications constraint to allow 'admin' alerts cleanly
ALTER TABLE IF EXISTS user_notifications DROP CONSTRAINT IF EXISTS user_notifications_user_role_check;
ALTER TABLE IF EXISTS user_notifications
    ADD CONSTRAINT user_notifications_user_role_check
    CHECK (user_role IN ('student', 'company', 'admin'));
ALTER TABLE IF EXISTS user_notifications ADD COLUMN IF NOT EXISTS dedupe_key TEXT DEFAULT NULL;

-- 4. Phase 18: Transactional Email Logs & Preferences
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

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_student_accounts_email ON student_accounts(email);
CREATE INDEX IF NOT EXISTS idx_student_sessions_student_id ON student_sessions(student_id);
CREATE INDEX IF NOT EXISTS idx_student_sessions_token_hash ON student_sessions(token_hash);
CREATE INDEX IF NOT EXISTS idx_student_deletion_student ON student_deletion_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_company_accounts_email ON company_accounts(email);
CREATE INDEX IF NOT EXISTS idx_company_accounts_verify_status ON company_accounts(verification_status);
CREATE INDEX IF NOT EXISTS idx_company_sessions_company_id ON company_sessions(company_id);
CREATE INDEX IF NOT EXISTS idx_company_sessions_token_hash ON company_sessions(token_hash);
CREATE INDEX IF NOT EXISTS idx_company_audit_logs_company_id ON company_audit_logs(company_id);
CREATE INDEX IF NOT EXISTS idx_jobs_company_account_id ON jobs(company_account_id);
CREATE INDEX IF NOT EXISTS idx_student_saved_student ON student_saved_items(student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_student_ext_redirects_student ON student_external_redirects(student_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_notifications_owner ON user_notifications(user_role, user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_notifications_unread ON user_notifications(user_role, user_id, is_read);
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_notifications_dedupe
    ON user_notifications (user_role, user_id, dedupe_key)
    WHERE dedupe_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_email_logs_created ON email_notification_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_logs_recipient ON email_notification_logs(recipient_email, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_logs_status ON email_notification_logs(status, created_at DESC);

-- 6. Strict Row-Level Security Enforcement across ALL Phase 14-18 Private Tables
-- With RLS enabled and zero anon/authenticated policies, Supabase blocks all direct
-- client access and restricts reads/writes exclusively to server-side service_role calls.
ALTER TABLE student_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_deletion_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_saved_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_external_redirects ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_notification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_preferences ENABLE ROW LEVEL SECURITY;

-- Explicitly revoke direct anon/public DML privileges on private account/session/notification tables
REVOKE ALL ON TABLE
    student_accounts,
    student_sessions,
    student_deletion_requests,
    company_accounts,
    company_sessions,
    company_audit_logs,
    student_saved_items,
    student_external_redirects,
    user_notifications,
    email_notification_logs,
    email_preferences
FROM anon, authenticated;
