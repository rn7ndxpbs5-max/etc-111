-- ETC (Egyptian Tax for Consultation) — Rollback for 001_initial_schema.sql
-- WARNING: Drops all ETC PostgreSQL tables. Run only after taking a verified pg_dump backup.

BEGIN;

DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS email_notifications;
DROP TABLE IF EXISTS file_attachments;
DROP TABLE IF EXISTS request_notes;
DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS client_requests;
DROP TABLE IF EXISTS careers;
DROP TABLE IF EXISTS site_content;
DROP TABLE IF EXISTS articles;
DROP TABLE IF EXISTS service_overrides;
DROP TABLE IF EXISTS site_settings;
DELETE FROM schema_migrations WHERE version = '001_initial_schema';

COMMIT;
