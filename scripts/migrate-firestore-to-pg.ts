#!/usr/bin/env tsx
/**
 * ETC — Firestore Export JSON -> PostgreSQL 16 Migration & Verification Script
 *
 * Google-independent runtime: reads a portable JSON snapshot exported from
 * Firestore (or the Express durable store backup) without bundling any Google SDK.
 *
 * Usage:
 *   npx tsx scripts/migrate-firestore-to-pg.ts --input ./backup/firestore-export.json --dry-run
 *   DATABASE_URL=postgres://... npx tsx scripts/migrate-firestore-to-pg.ts --input ./backup/firestore-export.json --apply
 *   npx tsx scripts/migrate-firestore-to-pg.ts --help
 *
 * Expected JSON format:
 * {
 *   "exportedAt": "2026-12-22T00:00:00Z",
 *   "collections": {
 *     "site_settings": [{ "id": "primary", ... }],
 *     "services": [{ "id": "...", ... }],
 *     "articles": [{ "id": "...", ... }],
 *     "site_content": [{ "id": "...", ... }],
 *     "job_openings": [{ "id": "...", ... }],
 *     "client_requests": [{ "id": "...", ... }],
 *     "contact_messages": [{ "id": "...", ... }],
 *     "request_notes": [{ "id": "...", "requestId": "...", ... }],
 *     "file_attachments": [{ "fileId": "...", ... }],
 *     "email_notifications": [{ "id": "...", ... }],
 *     "cms_audit_logs": [{ "id": "...", ... }]
 *   }
 * }
 *
 * Note on live Firestore exports:
 *   This script does NOT connect to Google Cloud directly. Exporting live
 *   Firestore data requires authorized operator credentials (e.g. an approved
 *   gcloud/Firebase export to JSON). Do NOT delete or alter source Firestore data
 *   until row counts and integrity checks pass on PostgreSQL.
 */

import fs from 'fs';
import path from 'path';

export interface FirestoreExportDocument {
  id?: string;
  fileId?: string;
  referenceId?: string;
  requestId?: string;
  createdAt?: string | { _seconds?: number; seconds?: number };
  updatedAt?: string | { _seconds?: number; seconds?: number };
  publishedAt?: string | { _seconds?: number; seconds?: number };
  storedAt?: string | { _seconds?: number; seconds?: number };
  [key: string]: unknown;
}

export interface FirestoreExportSnapshot {
  exportedAt?: string;
  source?: string;
  collections: Record<string, FirestoreExportDocument[]>;
}

export interface CollectionIntegrityReport {
  sourceCollection: string;
  targetTable: string;
  sourceCount: number;
  validCount: number;
  duplicateIds: string[];
  missingIds: number;
  orphanReferences: number;
}

export interface MigrationVerificationReport {
  mode: 'dry-run' | 'apply';
  inputFile: string;
  exportedAt: string | null;
  totalSourceRecords: number;
  totalValidRecords: number;
  totalErrors: number;
  collections: CollectionIntegrityReport[];
  appliedCounts: Record<string, number>;
  errors: string[];
}

const COLLECTION_TABLE_MAP: Array<{ source: string; target: string; idField: 'id' | 'fileId' }> = [
  { source: 'site_settings', target: 'site_settings', idField: 'id' },
  { source: 'services', target: 'service_overrides', idField: 'id' },
  { source: 'articles', target: 'articles', idField: 'id' },
  { source: 'site_content', target: 'site_content', idField: 'id' },
  { source: 'job_openings', target: 'careers', idField: 'id' },
  { source: 'client_requests', target: 'client_requests', idField: 'id' },
  { source: 'contact_messages', target: 'contact_messages', idField: 'id' },
  { source: 'request_notes', target: 'request_notes', idField: 'id' },
  { source: 'file_attachments', target: 'file_attachments', idField: 'fileId' },
  { source: 'email_notifications', target: 'email_notifications', idField: 'id' },
  { source: 'cms_audit_logs', target: 'audit_logs', idField: 'id' },
];

function toIsoTimestamp(value: unknown): string {
  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) {
    return new Date(value).toISOString();
  }
  if (value && typeof value === 'object') {
    const obj = value as { _seconds?: number; seconds?: number };
    const secs = typeof obj._seconds === 'number' ? obj._seconds : obj.seconds;
    if (typeof secs === 'number' && Number.isFinite(secs)) {
      return new Date(secs * 1000).toISOString();
    }
  }
  return new Date().toISOString();
}

function getString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function parseArgs(argv: string[]): {
  help: boolean;
  dryRun: boolean;
  apply: boolean;
  input: string;
} {
  let help = false;
  let dryRun = true;
  let apply = false;
  let input = '';

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') help = true;
    else if (arg === '--dry-run') {
      dryRun = true;
      apply = false;
    } else if (arg === '--apply') {
      apply = true;
      dryRun = false;
    } else if (arg === '--input' && argv[i + 1]) {
      input = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--input=')) {
      input = arg.slice('--input='.length);
    }
  }
  return { help, dryRun, apply, input };
}

export function validateSnapshot(
  snapshot: FirestoreExportSnapshot,
  inputFile: string,
  mode: 'dry-run' | 'apply'
): MigrationVerificationReport {
  const collections = snapshot.collections || {};
  const requestIds = new Set<string>();
  for (const doc of collections.client_requests || []) {
    if (typeof doc.id === 'string' && doc.id.trim()) requestIds.add(doc.id.trim());
    if (typeof doc.referenceId === 'string' && doc.referenceId.trim()) {
      requestIds.add(doc.referenceId.trim());
    }
  }

  const reports: CollectionIntegrityReport[] = [];
  const errors: string[] = [];
  let totalSourceRecords = 0;
  let totalValidRecords = 0;

  for (const mapping of COLLECTION_TABLE_MAP) {
    const docs = Array.isArray(collections[mapping.source]) ? collections[mapping.source] : [];
    const seen = new Set<string>();
    const duplicateIds: string[] = [];
    let missingIds = 0;
    let orphanReferences = 0;
    let validCount = 0;

    for (const doc of docs) {
      const rawId = mapping.idField === 'fileId' ? doc.fileId || doc.id : doc.id;
      const id = typeof rawId === 'string' ? rawId.trim() : '';
      if (!id) {
        missingIds += 1;
        errors.push(`${mapping.source}: record missing required ${mapping.idField}`);
        continue;
      }
      if (seen.has(id)) {
        duplicateIds.push(id);
        errors.push(`${mapping.source}: duplicate ID "${id}"`);
        continue;
      }
      seen.add(id);

      if (
        (mapping.source === 'request_notes' ||
          mapping.source === 'contact_messages' ||
          mapping.source === 'file_attachments' ||
          mapping.source === 'email_notifications') &&
        typeof doc.requestId === 'string' &&
        doc.requestId.trim() &&
        !requestIds.has(doc.requestId.trim())
      ) {
        orphanReferences += 1;
        if (mapping.source === 'request_notes') {
          errors.push(
            `request_notes:${id}: references missing client_requests ID "${doc.requestId}"`
          );
          continue;
        }
      }
      validCount += 1;
    }

    totalSourceRecords += docs.length;
    totalValidRecords += validCount;
    reports.push({
      sourceCollection: mapping.source,
      targetTable: mapping.target,
      sourceCount: docs.length,
      validCount,
      duplicateIds,
      missingIds,
      orphanReferences,
    });
  }

  return {
    mode,
    inputFile,
    exportedAt: snapshot.exportedAt || null,
    totalSourceRecords,
    totalValidRecords,
    totalErrors: errors.length,
    collections: reports,
    appliedCounts: {},
    errors,
  };
}

async function applyToPostgres(
  snapshot: FirestoreExportSnapshot,
  report: MigrationVerificationReport
): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required when running with --apply.');
  }

  // Dynamic import so dry-run validation works without optional pg runtime installed
  const pgModuleName = 'pg';
  const pgModule = (await import(pgModuleName)) as {
    Client: new (config: { connectionString: string }) => {
      connect(): Promise<void>;
      query(text: string, values?: unknown[]): Promise<{ rowCount: number | null }>;
      end(): Promise<void>;
    };
  };

  const client = new pgModule.Client({ connectionString: databaseUrl });
  await client.connect();

  try {
    await client.query('BEGIN');
    const c = snapshot.collections || {};
    const applied: Record<string, number> = {};

    const insertBatch = async (
      table: string,
      docs: FirestoreExportDocument[] | undefined,
      fn: (doc: FirestoreExportDocument) => Promise<void>
    ) => {
      const list = Array.isArray(docs) ? docs : [];
      let count = 0;
      for (const doc of list) {
        await fn(doc);
        count += 1;
      }
      applied[table] = count;
    };

    await insertBatch('site_settings', c.site_settings, async (doc) => {
      const id = getString(doc.id, 'primary');
      await client.query(
        `INSERT INTO site_settings (id, company_name_en, company_name_ar, office_address_en, office_address_ar, payload, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
         ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = EXCLUDED.updated_at`,
        [
          id,
          getString(doc.companyNameEn, 'Egyptian Tax for Consultation (ETC)'),
          getString(doc.companyNameAr, 'المصرية للاستشارات الضريبية (ETC)'),
          getString(doc.officeAddressEn, '41 Al Batal Ahmed Abdel Aziz Street, El Agouza, Giza, Egypt.'),
          getString(doc.officeAddressAr, '41 شارع البطل أحمد عبد العزيز، العجوزة، الجيزة، مصر.'),
          JSON.stringify(doc),
          toIsoTimestamp(doc.updatedAt),
        ]
      );
    });

    await insertBatch('service_overrides', c.services, async (doc) => {
      const id = getString(doc.id);
      if (!id) return;
      await client.query(
        `INSERT INTO service_overrides (id, slug, division_id, title_en, title_ar, status, payload, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9)
         ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = EXCLUDED.updated_at`,
        [
          id,
          getString(doc.slug) || null,
          getString(doc.divisionId) || null,
          getString(doc.titleEn, id),
          getString(doc.titleAr, id),
          getString(doc.status, 'published'),
          JSON.stringify(doc),
          toIsoTimestamp(doc.createdAt),
          toIsoTimestamp(doc.updatedAt),
        ]
      );
    });

    await insertBatch('articles', c.articles, async (doc) => {
      const id = getString(doc.id);
      const slug = getString(doc.slug, id);
      if (!id || !slug) return;
      await client.query(
        `INSERT INTO articles (id, slug, title_en, title_ar, category, status, published_at, author, payload, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11)
         ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, status = EXCLUDED.status, updated_at = EXCLUDED.updated_at`,
        [
          id,
          slug,
          getString(doc.titleEn, slug),
          getString(doc.titleAr, slug),
          getString(doc.category) || null,
          getString(doc.status, 'draft'),
          doc.publishedAt ? toIsoTimestamp(doc.publishedAt) : null,
          getString(doc.author) || null,
          JSON.stringify(doc),
          toIsoTimestamp(doc.createdAt),
          toIsoTimestamp(doc.updatedAt),
        ]
      );
    });

    await insertBatch('site_content', c.site_content, async (doc) => {
      const key = getString(doc.id);
      if (!key) return;
      await client.query(
        `INSERT INTO site_content (content_key, value_en, value_ar, image_url, enabled, draft_payload, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
         ON CONFLICT (content_key) DO UPDATE SET value_en = EXCLUDED.value_en, value_ar = EXCLUDED.value_ar, updated_at = EXCLUDED.updated_at`,
        [
          key,
          getString(doc.valueEn) || null,
          getString(doc.valueAr) || null,
          getString(doc.imageUrl) || null,
          doc.enabled !== false,
          doc.draft ? JSON.stringify(doc.draft) : null,
          toIsoTimestamp(doc.updatedAt),
        ]
      );
    });

    await insertBatch('careers', c.job_openings, async (doc) => {
      const id = getString(doc.id);
      if (!id) return;
      await client.query(
        `INSERT INTO careers (id, title_en, title_ar, department, location, employment_type, status, payload, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10)
         ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, status = EXCLUDED.status, updated_at = EXCLUDED.updated_at`,
        [
          id,
          getString(doc.titleEn, id),
          getString(doc.titleAr, id),
          getString(doc.department) || null,
          getString(doc.location) || null,
          getString(doc.employmentType) || null,
          getString(doc.status, 'draft'),
          JSON.stringify(doc),
          toIsoTimestamp(doc.createdAt),
          toIsoTimestamp(doc.updatedAt),
        ]
      );
    });

    await insertBatch('client_requests', c.client_requests, async (doc) => {
      const id = getString(doc.id);
      if (!id) return;
      await client.query(
        `INSERT INTO client_requests (id, reference_id, request_type, status, full_name, company_name, email, phone, service_name, message, locale, metadata, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13, $14)
         ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, metadata = EXCLUDED.metadata, updated_at = EXCLUDED.updated_at`,
        [
          id,
          getString(doc.referenceId, id),
          getString(doc.requestType, 'rfp'),
          getString(doc.status, 'new'),
          getString(doc.fullName, 'Unknown'),
          getString(doc.companyName) || null,
          getString(doc.email, 'unknown@invalid'),
          getString(doc.phone) || null,
          getString(doc.serviceName) || null,
          getString(doc.message) || null,
          doc.locale === 'ar' ? 'ar' : 'en',
          JSON.stringify(doc),
          toIsoTimestamp(doc.createdAt),
          toIsoTimestamp(doc.updatedAt),
        ]
      );
    });

    await insertBatch('contact_messages', c.contact_messages, async (doc) => {
      const id = getString(doc.id);
      if (!id) return;
      await client.query(
        `INSERT INTO contact_messages (id, request_id, full_name, email, phone, subject, message, locale, metadata, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
         ON CONFLICT (id) DO NOTHING`,
        [
          id,
          getString(doc.requestId) || null,
          getString(doc.fullName, 'Unknown'),
          getString(doc.email, 'unknown@invalid'),
          getString(doc.phone) || null,
          getString(doc.subject) || null,
          getString(doc.message, ''),
          doc.locale === 'ar' ? 'ar' : 'en',
          JSON.stringify(doc),
          toIsoTimestamp(doc.createdAt),
        ]
      );
    });

    await insertBatch('request_notes', c.request_notes, async (doc) => {
      const id = getString(doc.id);
      const reqId = getString(doc.requestId);
      if (!id || !reqId) return;
      await client.query(
        `INSERT INTO request_notes (id, request_id, author, body, created_at)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [id, reqId, getString(doc.author, 'owner'), getString(doc.body, ''), toIsoTimestamp(doc.createdAt)]
      );
    });

    await insertBatch('file_attachments', c.file_attachments, async (doc) => {
      const fileId = getString(doc.fileId || doc.id);
      if (!fileId) return;
      await client.query(
        `INSERT INTO file_attachments (file_id, request_id, stored_name, original_name, mime_type, size_bytes, sha256, storage_backend, storage_key, stored_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (file_id) DO NOTHING`,
        [
          fileId,
          getString(doc.requestId) || null,
          getString(doc.storedName, fileId),
          getString(doc.originalName, fileId),
          getString(doc.mimeType, 'application/octet-stream'),
          Number(doc.size || doc.sizeBytes || 0),
          getString(doc.sha256, ''),
          getString(doc.storageBackend, 'local'),
          getString(doc.storageKey, getString(doc.storedName, fileId)),
          toIsoTimestamp(doc.storedAt || doc.createdAt),
        ]
      );
    });

    await insertBatch('email_notifications', c.email_notifications, async (doc) => {
      const id = getString(doc.id);
      if (!id) return;
      const recipients = Array.isArray(doc.recipients)
        ? doc.recipients.filter((r): r is string => typeof r === 'string')
        : ['etc@etc-et.com', 'mohamed@etc-et.com'];
      await client.query(
        `INSERT INTO email_notifications (id, request_id, direction, recipients, subject, status, provider, provider_message_id, idempotency_key, attempts, last_error, payload, created_at, updated_at)
         VALUES ($1, $2, $3, $4::text[], $5, $6, 'resend', $7, $8, $9, $10, $11::jsonb, $12, $13)
         ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, updated_at = EXCLUDED.updated_at`,
        [
          id,
          getString(doc.requestId) || null,
          getString(doc.direction, 'internal'),
          recipients,
          getString(doc.subject, 'ETC Notification'),
          getString(doc.status, 'pending'),
          getString(doc.providerMessageId) || null,
          getString(doc.idempotencyKey) || null,
          Number(doc.attempts || 0),
          getString(doc.lastError) || null,
          JSON.stringify(doc),
          toIsoTimestamp(doc.createdAt),
          toIsoTimestamp(doc.updatedAt),
        ]
      );
    });

    await insertBatch('audit_logs', c.cms_audit_logs, async (doc) => {
      const id = getString(doc.id);
      if (!id) return;
      await client.query(
        `INSERT INTO audit_logs (id, actor_uid, actor_email, action, target_type, target_id, summary, metadata, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
         ON CONFLICT (id) DO NOTHING`,
        [
          id,
          getString(doc.actorUid) || null,
          getString(doc.actorEmail) || null,
          getString(doc.action, 'unknown'),
          getString(doc.targetType, 'system'),
          getString(doc.targetId) || null,
          getString(doc.summary) || null,
          JSON.stringify(doc),
          toIsoTimestamp(doc.createdAt),
        ]
      );
    });

    await client.query('COMMIT');
    report.appliedCounts = applied;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    await client.end();
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.input) {
    console.log(
      [
        'ETC Firestore JSON -> PostgreSQL 16 Migration Tool',
        '',
        'Usage:',
        '  npx tsx scripts/migrate-firestore-to-pg.ts --input <export.json> --dry-run',
        '  DATABASE_URL=postgres://... npx tsx scripts/migrate-firestore-to-pg.ts --input <export.json> --apply',
        '',
        'Options:',
        '  --input <path>  Path to portable Firestore JSON export snapshot',
        '  --dry-run       Validate schema, IDs, and foreign keys without writing (default)',
        '  --apply         Apply records transactionally to PostgreSQL (requires DATABASE_URL and pg package)',
        '  --help          Show this help text',
      ].join('\n')
    );
    process.exit(args.help ? 0 : 1);
  }

  const resolvedPath = path.resolve(args.input);
  if (!fs.existsSync(resolvedPath)) {
    console.error(`ERROR: Export file not found: ${resolvedPath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(resolvedPath, 'utf8');
  const snapshot = JSON.parse(raw) as FirestoreExportSnapshot;
  const mode = args.apply ? 'apply' : 'dry-run';
  const report = validateSnapshot(snapshot, resolvedPath, mode);

  if (args.apply) {
    if (report.totalErrors > 0) {
      console.error('ABORTED: Validation errors must be resolved before --apply.');
      console.log(JSON.stringify(report, null, 2));
      process.exit(1);
    }
    await applyToPostgres(snapshot, report);
  }

  console.log(JSON.stringify(report, null, 2));
  process.exit(report.totalErrors > 0 ? 1 : 0);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]).endsWith('migrate-firestore-to-pg.ts');
if (isDirectRun) {
  main().catch((err) => {
    console.error('Migration failed:', err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
