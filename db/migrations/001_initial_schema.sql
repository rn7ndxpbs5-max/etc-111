-- ETC (Egyptian Tax for Consultation) — Initial PostgreSQL 16 Schema
-- Migration: 001_initial_schema.sql
-- Purpose: Google-independent relational persistence mirroring existing Firestore
--          collections and Express durable store entities while preserving original
--          string IDs (TEXT PRIMARY KEY) and original timestamps (TIMESTAMPTZ).

BEGIN;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  description TEXT NOT NULL,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1. Site Settings (mirrors site_settings/primary)
CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'primary',
  company_name_en TEXT NOT NULL,
  company_name_ar TEXT NOT NULL,
  short_name TEXT NOT NULL DEFAULT 'ETC',
  established_year INTEGER NOT NULL DEFAULT 2009,
  primary_email TEXT NOT NULL DEFAULT 'etc@etc-et.com',
  secondary_email TEXT NOT NULL DEFAULT 'mohamed@etc-et.com',
  primary_phone TEXT NOT NULL DEFAULT '01004549800',
  secondary_phone TEXT NOT NULL DEFAULT '01027766844',
  facebook_url TEXT,
  office_address_en TEXT NOT NULL,
  office_address_ar TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Service Overrides (mirrors services/{serviceId})
CREATE TABLE IF NOT EXISTS service_overrides (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE,
  division_id TEXT,
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published'
    CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_service_overrides_status ON service_overrides (status);
CREATE INDEX IF NOT EXISTS idx_service_overrides_division ON service_overrides (division_id);

-- 3. Articles & Knowledge Center (mirrors articles/{articleId})
CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  category TEXT,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  author TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_articles_status_published ON articles (status, published_at DESC);

-- 4. Editable Site Content Blocks (mirrors site_content/{contentKey})
CREATE TABLE IF NOT EXISTS site_content (
  content_key TEXT PRIMARY KEY,
  value_en TEXT,
  value_ar TEXT,
  image_url TEXT,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  draft_payload JSONB,
  version_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Job Openings / Careers (mirrors job_openings/{id})
CREATE TABLE IF NOT EXISTS careers (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  department TEXT,
  location TEXT,
  employment_type TEXT,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'closed', 'archived')),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_careers_status ON careers (status);

-- 6. Client Requests / Inquiries / RFPs (mirrors client_requests/{ref})
CREATE TABLE IF NOT EXISTS client_requests (
  id TEXT PRIMARY KEY,
  reference_id TEXT NOT NULL UNIQUE,
  request_type TEXT NOT NULL DEFAULT 'rfp'
    CHECK (request_type IN ('rfp', 'contact', 'career', 'consultation')),
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'in_review', 'awaiting_client', 'quoted', 'resolved', 'archived')),
  full_name TEXT NOT NULL,
  company_name TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  service_name TEXT,
  message TEXT,
  locale TEXT NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
  assigned_to TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_client_requests_status ON client_requests (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_client_requests_email ON client_requests (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_client_requests_type ON client_requests (request_type, created_at DESC);

-- 7. Contact Messages Log (mirrors contact_messages/{id})
CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  request_id TEXT REFERENCES client_requests(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_request_id ON contact_messages (request_id);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON contact_messages (created_at DESC);

-- 8. Internal Request Notes (mirrors client_requests/{id}/notes)
CREATE TABLE IF NOT EXISTS request_notes (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES client_requests(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_request_notes_request_id ON request_notes (request_id, created_at ASC);

-- 9. File Attachments Metadata (actual bytes stored privately outside web root)
CREATE TABLE IF NOT EXISTS file_attachments (
  file_id TEXT PRIMARY KEY,
  request_id TEXT REFERENCES client_requests(id) ON DELETE SET NULL,
  stored_name TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL CHECK (size_bytes >= 0),
  sha256 TEXT NOT NULL,
  storage_backend TEXT NOT NULL DEFAULT 'local'
    CHECK (storage_backend IN ('local', 's3')),
  storage_key TEXT NOT NULL,
  stored_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_file_attachments_request_id ON file_attachments (request_id);

-- 10. Transactional Email Notifications & Delivery Tracking (Resend)
CREATE TABLE IF NOT EXISTS email_notifications (
  id TEXT PRIMARY KEY,
  request_id TEXT REFERENCES client_requests(id) ON DELETE SET NULL,
  direction TEXT NOT NULL DEFAULT 'internal'
    CHECK (direction IN ('internal', 'customer_reply')),
  recipients TEXT[] NOT NULL DEFAULT ARRAY['etc@etc-et.com', 'mohamed@etc-et.com']::TEXT[],
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'sent', 'delivered', 'bounced', 'failed', 'retry_scheduled')),
  provider TEXT NOT NULL DEFAULT 'resend',
  provider_message_id TEXT,
  idempotency_key TEXT UNIQUE,
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_notifications_status ON email_notifications (status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_notifications_request_id ON email_notifications (request_id);
CREATE INDEX IF NOT EXISTS idx_email_notifications_provider_id ON email_notifications (provider_message_id);

-- 11. Audit Logs (mirrors cms_audit_logs)
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_uid TEXT,
  actor_email TEXT,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT,
  summary TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs (action);

INSERT INTO schema_migrations (version, description)
VALUES ('001_initial_schema', 'Initial Google-independent PostgreSQL schema for ETC')
ON CONFLICT (version) DO NOTHING;

COMMIT;
