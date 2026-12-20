import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import {
  applyWebhookEvent,
  attemptSendJob,
  buildSecureFileLink,
  chooseAttachmentDeliveryMode,
  enqueueAndSendNotification,
  getEmailConfigStatus,
  isDataDirWritable,
  loadJobs,
  PRIVATE_DATA_DIR,
  resumePendingRetries,
  sendCustomerReply,
  setUploadDirForEmailAttachments,
  verifyFileDownloadToken,
  verifyResendWebhookSignature,
} from './server/emailService.ts';
import {
  changeAccountPassword,
  claimInitialOwnerPassword,
  configureOwnerAuth,
  enableMfaForAccount,
  generateTotpSecretBase32,
  getEffectiveAccountAuth,
  getEffectiveOwnerAuth,
  listInternalAccountSummaries,
  OWNER_DISPLAY_NAME,
  OWNER_USERNAME,
  provisionOrResetRequestManager,
  REQUEST_MANAGER_USERNAME,
  resetMfaForRequestManager,
  savePendingMfaSecretForAccount,
  setRequestManagerActive,
  signAccountToken,
  verifyAccountCredentials,
  verifyOwnerToken,
  verifyTotpCode,
} from './server/ownerAuth.ts';
import {
  addClientRequestNote,
  applyWebhookEventToReplies,
  configureRequestsDataDir,
  findReplyByIdempotencyKey,
  getClientRequestByRef,
  isFileAuthorizedForRequests,
  listClientRequests,
  recordClientRequestReply,
  updateClientRequestStatus,
  upsertClientRequestFromSubmission,
} from './server/requestsStore.ts';
import {
  appendCmsAuditLog,
  configureCmsDataDir,
  getAllSiteContent,
  getPublishedSiteContent,
  getStoredSiteSettings,
  importArticlesBatch,
  listAllArticles,
  listCmsAuditLogs,
  listPublishedArticles,
  listStoredServiceOverrides,
  removeArticle,
  saveSiteContentBlock,
  saveStoredSiteSettings,
  upsertArticle,
  upsertStoredServiceOverride,
} from './server/cmsStore.ts';
import { buildSitemapXml } from './src/utils/articleHelpers.ts';
import { pushContentVersion } from './src/utils/cmsHelpers.ts';
import { VERIFIED_TAX_KNOWLEDGE_LIBRARY } from './src/data/taxKnowledgeArticles.ts';
import type {
  ArticleRecord,
  ClientRequestReply,
  ServiceItem,
  SiteContentBlock,
  SiteContentKey,
  SiteSettings,
  UnifiedRequestStatus,
} from './src/types/domain.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const BOOTSTRAP_OWNER_EMAIL = 'ah7me3d2007@gmail.com';

// Read public Firebase web config (contains only public project identifiers & web API key)
let firebaseWebApiKey = '';
let firebaseProjectId = '';
let firebaseDatabaseId = '(default)';
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const rawCfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    firebaseWebApiKey = String(rawCfg.apiKey || '');
    firebaseProjectId = String(rawCfg.projectId || '');
    firebaseDatabaseId = String(rawCfg.firestoreDatabaseId || '(default)');
  }
} catch {
  // Handled cleanly if absent in custom environments
}

// Private upload directory outside public/ and dist/ (mount persistent volume in Docker)
const PRIVATE_UPLOAD_DIR = process.env.UPLOAD_DIR?.trim()
  ? path.resolve(process.env.UPLOAD_DIR.trim())
  : process.env.STORAGE_DIR?.trim()
    ? path.resolve(process.env.STORAGE_DIR.trim(), 'uploads')
    : path.resolve(__dirname, '.private_uploads');
if (!fs.existsSync(PRIVATE_UPLOAD_DIR)) {
  fs.mkdirSync(PRIVATE_UPLOAD_DIR, { recursive: true, mode: 0o700 });
}
setUploadDirForEmailAttachments(PRIVATE_UPLOAD_DIR);
configureOwnerAuth({ dataDir: PRIVATE_DATA_DIR });
configureCmsDataDir(PRIVATE_DATA_DIR);
configureRequestsDataDir(PRIVATE_DATA_DIR);

interface StoredFileMeta {
  fileId: string;
  storedName: string;
  originalName: string;
  mimeType: string;
  size: number;
  sha256: string;
  requestId?: string;
  storedAt: string;
}

const FILE_META_PATH = path.join(PRIVATE_DATA_DIR, 'file_metadata.json');

function loadFileMetadata(): StoredFileMeta[] {
  try {
    if (!fs.existsSync(FILE_META_PATH)) return [];
    const parsed = JSON.parse(fs.readFileSync(FILE_META_PATH, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFileMetadata(items: StoredFileMeta[]) {
  try {
    if (!fs.existsSync(PRIVATE_DATA_DIR)) {
      fs.mkdirSync(PRIVATE_DATA_DIR, { recursive: true, mode: 0o700 });
    }
    const tmp = `${FILE_META_PATH}.${crypto.randomUUID()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(items.slice(0, 5000), null, 2), { mode: 0o600 });
    fs.renameSync(tmp, FILE_META_PATH);
  } catch {
    // Non-fatal metadata write failure logged by caller if needed
  }
}

function isUploadDirWritable(): boolean {
  try {
    if (!fs.existsSync(PRIVATE_UPLOAD_DIR)) {
      fs.mkdirSync(PRIVATE_UPLOAD_DIR, { recursive: true, mode: 0o700 });
    }
    fs.accessSync(PRIVATE_UPLOAD_DIR, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

function parseAllowedOrigins(): Set<string> {
  const origins = new Set<string>();
  const addUrl = (raw?: string) => {
    const trimmed = raw?.trim();
    if (!trimmed) return;
    try {
      const u = new URL(trimmed);
      if (u.protocol === 'http:' || u.protocol === 'https:') {
        origins.add(u.origin);
        if (u.hostname.startsWith('www.')) {
          origins.add(`${u.protocol}//${u.hostname.slice(4)}${u.port ? `:${u.port}` : ''}`);
        } else if (u.hostname.includes('.') && !/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname)) {
          origins.add(`${u.protocol}//www.${u.hostname}${u.port ? `:${u.port}` : ''}`);
        }
      }
    } catch {
      // Ignore malformed origin entries
    }
  };

  addUrl(process.env.PUBLIC_SITE_URL);
  addUrl(process.env.APP_URL);
  const rawList = process.env.ALLOWED_ORIGINS || '';
  rawList.split(',').forEach((item) => addUrl(item));
  return origins;
}

const ALLOWED_ORIGINS = parseAllowedOrigins();
const CANONICAL_HOST = (() => {
  const explicit = process.env.CANONICAL_HOST?.trim().toLowerCase();
  if (explicit) return explicit;
  const siteUrl = process.env.PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    try {
      return new URL(siteUrl).hostname.toLowerCase();
    } catch {
      return '';
    }
  }
  return '';
})();
const ENABLE_CANONICAL_REDIRECT = process.env.ENABLE_CANONICAL_REDIRECT === 'true';
const ENABLE_FRAME_GUARD = process.env.ENABLE_FRAME_GUARD === 'true';

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx', '.xlsx', '.png', '.jpg', '.jpeg']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/png',
  'image/jpeg',
]);
const MAX_UPLOAD_BYTES = Number(process.env.MAX_UPLOAD_BYTES || 10 * 1024 * 1024); // 10MB default

// Lightweight in-memory sliding-window rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function sanitizeBaseName(original: string): string {
  const base = path.basename(original).replace(/[^a-zA-Z0-9._-]/g, '_');
  return base.slice(0, 120) || 'attachment';
}

function safeLog(level: 'info' | 'warn' | 'error', event: string, meta?: Record<string, unknown>) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    event,
    ...(meta || {}),
  };
  console.log(JSON.stringify(entry));
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const notificationPayloadSchema = z.object({
  referenceId: z.string().trim().min(4).max(64).regex(/^[a-zA-Z0-9_-]+$/),
  idempotencyKey: z.string().trim().min(8).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  requestType: z.enum(['rfp', 'contact', 'consultation', 'career', 'inquiry']),
  customerName: z.string().trim().min(1).max(180),
  companyName: z.string().trim().max(180).optional(),
  customerEmail: z.string().trim().email().max(254),
  phoneNumber: z.string().trim().max(40).optional(),
  serviceTitle: z.string().trim().max(240).optional(),
  projectDetails: z.string().trim().min(1).max(6000),
  locale: z.enum(['en', 'ar']).default('en'),
  attachments: z
    .array(
      z.object({
        fileId: z.string().trim().regex(UUID_REGEX),
        originalName: z.string().trim().min(1).max(180),
      })
    )
    .max(5)
    .optional(),
  honeypot: z.string().max(100).optional(),
});

interface VerifiedAdminCaller {
  uid: string;
  email: string;
  displayName: string;
  role: string;
  accountRole: 'WEBSITE_OWNER' | 'REQUEST_MANAGER' | 'CONTENT_EDITOR' | 'VIEWER';
  provider: 'owner_password' | 'firebase';
}

function isOwnerCaller(caller: VerifiedAdminCaller): boolean {
  return caller.accountRole === 'WEBSITE_OWNER' || ['owner', 'administrator'].includes(caller.role);
}

function isRequestManagerOrOwner(caller: VerifiedAdminCaller): boolean {
  return isOwnerCaller(caller) || caller.accountRole === 'REQUEST_MANAGER' || caller.role === 'request_manager';
}

function isSafeHttpUrlServer(raw: string | undefined): boolean {
  if (!raw) return true;
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

async function verifyAdminBearerToken(req: Request): Promise<VerifiedAdminCaller | null> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) return null;

  // 1. Check server-issued password session token (HMAC-SHA256, live active & tokenVersion verified)
  const tokenPayload = verifyOwnerToken(idToken);
  if (tokenPayload) {
    return {
      uid: `account:${tokenPayload.sub}`,
      email: tokenPayload.sub,
      displayName: tokenPayload.displayName,
      role: tokenPayload.role,
      accountRole: tokenPayload.accountRole,
      provider: 'owner_password',
    };
  }

  // 2. Fallback: verify Firebase Google Sign-In ID token & Firestore staff role
  if (!firebaseWebApiKey) return null;

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!lookupRes.ok) return null;
    const lookupData = (await lookupRes.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean; displayName?: string }>;
    };
    const user = lookupData?.users?.[0];
    if (!user?.localId || !user?.email || !user.emailVerified) return null;

    const emailLower = user.email.toLowerCase();
    if (emailLower === BOOTSTRAP_OWNER_EMAIL.toLowerCase()) {
      return {
        uid: user.localId,
        email: user.email,
        displayName: user.displayName || OWNER_DISPLAY_NAME,
        role: 'owner',
        accountRole: 'WEBSITE_OWNER',
        provider: 'firebase',
      };
    }

    // Check Firestore users/{uid} role using caller's verified ID token
    if (!firebaseProjectId) return null;
    const fsUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseProjectId
    )}/databases/${encodeURIComponent(firebaseDatabaseId)}/documents/users/${encodeURIComponent(user.localId)}`;
    const fsRes = await fetch(fsUrl, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!fsRes.ok) return null;
    const fsDoc = (await fsRes.json()) as {
      fields?: {
        active?: { booleanValue?: boolean };
        role?: { stringValue?: string };
        displayName?: { stringValue?: string };
      };
    };
    const active = fsDoc?.fields?.active?.booleanValue === true;
    const role = fsDoc?.fields?.role?.stringValue || '';
    if (!active || !['owner', 'administrator', 'content_editor', 'request_manager'].includes(role)) {
      return null;
    }
    const accountRole =
      role === 'owner' || role === 'administrator'
        ? 'WEBSITE_OWNER'
        : role === 'request_manager'
          ? 'REQUEST_MANAGER'
          : 'CONTENT_EDITOR';
    return {
      uid: user.localId,
      email: user.email,
      displayName: fsDoc?.fields?.displayName?.stringValue || user.email,
      role,
      accountRole,
      provider: 'firebase',
    };
  } catch {
    return null;
  }
}

function logForbiddenAttempt(caller: VerifiedAdminCaller, action: string, targetId: string) {
  safeLog('warn', 'rbac_forbidden_action', {
    actor: caller.email,
    role: caller.accountRole,
    action,
    targetId,
  });
  appendCmsAuditLog({
    actorUid: caller.uid,
    actorEmail: caller.email,
    action: 'forbidden_access_attempt',
    targetType: 'rbac',
    targetId,
    summary: `${caller.email} (${caller.accountRole}) blocked from ${action}.`,
  });
}

function getBaseUrl(req: Request): string {
  const configured = (process.env.PUBLIC_SITE_URL || process.env.APP_URL)?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

interface RawBodyRequest extends Request {
  rawBody?: string;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers (HSTS when served over HTTPS in production; frame guard opt-in for embedded previews)
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (ENABLE_FRAME_GUARD) {
      res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    }
    const proto = String(req.get('x-forwarded-proto') || req.protocol || '').toLowerCase();
    if (isProduction && proto === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // Optional canonical domain redirect (e.g. www.etc-et.com -> https://etc-et.com)
  if (ENABLE_CANONICAL_REDIRECT && CANONICAL_HOST) {
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path === '/health' || req.path === '/api/health') {
        next();
        return;
      }
      const reqHostHeader = String(req.get('x-forwarded-host') || req.get('host') || '').toLowerCase();
      const reqHostname = reqHostHeader.split(':')[0];
      if (reqHostname && reqHostname === `www.${CANONICAL_HOST}`) {
        res.redirect(301, `https://${CANONICAL_HOST}${req.originalUrl}`);
        return;
      }
      next();
    });
  }

  // Strict CORS handling for API routes (never wildcard * on authenticated/state-changing routes)
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const origin = req.get('origin');
    if (!origin) {
      next();
      return;
    }
    const reqProto = req.get('x-forwarded-proto') || req.protocol || 'http';
    const reqHost = req.get('x-forwarded-host') || req.get('host') || '';
    const sameOrigin = reqHost ? `${reqProto}://${reqHost}` : '';

    if (origin === sameOrigin || ALLOWED_ORIGINS.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
      next();
      return;
    }

    if (req.method === 'OPTIONS') {
      res.status(403).end();
      return;
    }
    res.status(403).json({ error: 'Origin not allowed by CORS policy.' });
  });

  // Preserve raw JSON body strictly for webhook HMAC signature verification
  app.use(
    express.json({
      limit: '15mb',
      verify: (req, _res, buf) => {
        if ((req as Request).originalUrl?.startsWith('/api/webhooks/resend')) {
          (req as RawBodyRequest).rawBody = buf.toString('utf8');
        }
      },
    })
  );

  // Health endpoints for Docker, Render, Railway, DigitalOcean, and reverse proxy probes
  const healthHandler = (_req: Request, res: Response) => {
    const emailCfg = getEmailConfigStatus();
    const uploadsWritable = isUploadDirWritable();
    const dataWritable = isDataDirWritable();
    const healthy = uploadsWritable && dataWritable;
    res.status(healthy ? 200 : 503).json({
      status: healthy ? 'ok' : 'degraded',
      service: 'etc',
      emailConfigured: emailCfg.resendConfigured && emailCfg.senderConfigured,
      storage: {
        uploadsWritable,
        dataWritable,
      },
      timestamp: new Date().toISOString(),
    });
  };
  app.get('/health', healthHandler);
  app.get('/api/health', healthHandler);

  // Server-side validated document upload endpoint (stores privately outside static root)
  app.post('/api/upload', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`upload:${ip}`, 15, 60 * 1000)) {
      res.status(429).json({ error: 'Too many upload requests. Please wait a minute and retry.' });
      return;
    }

    const body = req.body as {
      fileName?: unknown;
      mimeType?: unknown;
      size?: unknown;
      contentBase64?: unknown;
    };

    if (
      typeof body?.fileName !== 'string' ||
      typeof body?.mimeType !== 'string' ||
      typeof body?.contentBase64 !== 'string'
    ) {
      res.status(400).json({ error: 'Invalid upload payload.' });
      return;
    }

    const ext = path.extname(body.fileName).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(body.mimeType)) {
      res.status(400).json({ error: 'Unsupported file format. Allowed: PDF, DOCX, XLSX, PNG, JPG.' });
      return;
    }

    const buffer = Buffer.from(body.contentBase64, 'base64');
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_UPLOAD_BYTES) {
      res.status(400).json({
        error: `File size must be between 1 byte and ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB.`,
      });
      return;
    }

    const headerHex = buffer.subarray(0, 4).toString('hex').toLowerCase();
    const validMagic =
      (ext === '.pdf' && buffer.subarray(0, 4).toString('ascii') === '%PDF') ||
      (ext === '.png' && headerHex === '89504e47') ||
      ((ext === '.jpg' || ext === '.jpeg') && headerHex.startsWith('ffd8ff')) ||
      ((ext === '.docx' || ext === '.xlsx') && headerHex.startsWith('504b0304'));

    if (!validMagic) {
      res.status(400).json({ error: 'File content does not match the declared file type.' });
      return;
    }

    const fileId = crypto.randomUUID();
    const storedName = `${fileId}${ext}`;
    const targetPath = path.resolve(PRIVATE_UPLOAD_DIR, storedName);

    if (!targetPath.startsWith(PRIVATE_UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid storage path.' });
      return;
    }

    try {
      const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
      const storedAt = new Date().toISOString();
      const originalName = sanitizeBaseName(body.fileName);
      fs.writeFileSync(targetPath, buffer, { mode: 0o600 });
      const metaList = loadFileMetadata();
      metaList.unshift({
        fileId,
        storedName,
        originalName,
        mimeType: body.mimeType,
        size: buffer.byteLength,
        sha256,
        storedAt,
      });
      saveFileMetadata(metaList);
      safeLog('info', 'private_upload_stored', {
        fileId,
        ext,
        bytes: buffer.byteLength,
      });
      res.status(201).json({
        fileId,
        originalName,
        mimeType: body.mimeType,
        size: buffer.byteLength,
        sha256,
        storedAt,
      });
    } catch (err) {
      safeLog('error', 'private_upload_failed', { message: err instanceof Error ? err.message : 'unknown' });
      res.status(500).json({ error: 'Unable to store attachment at this time.' });
    }
  });

  // Expiring HMAC-signed download route for uploaded documents (referenced inside emails)
  app.get('/api/files/:fileId', (req: Request, res: Response) => {
    const fileId = String(req.params.fileId || '');
    const expires = String(req.query.expires || '');
    const sig = String(req.query.sig || '');
    if (!UUID_REGEX.test(fileId) || !verifyFileDownloadToken(fileId, expires, sig)) {
      res.status(403).json({ error: 'Invalid or expired download link.' });
      return;
    }

    const files = fs.readdirSync(PRIVATE_UPLOAD_DIR);
    const match = files.find((name) => name.startsWith(`${fileId}.`));
    if (!match) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }
    const resolved = path.resolve(PRIVATE_UPLOAD_DIR, match);
    if (!resolved.startsWith(PRIVATE_UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid path.' });
      return;
    }
    res.setHeader('Content-Disposition', `attachment; filename="${sanitizeBaseName(match)}"`);
    res.sendFile(resolved);
  });

  // Real Resend email notification endpoint (called after DB persistence)
  app.post('/api/notifications/send', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`notify:${ip}`, 10, 60 * 1000)) {
      res.status(429).json({ error: 'Too many notification requests. Please wait and try again.' });
      return;
    }

    const parsed = notificationPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid notification payload.',
        details: parsed.error.issues[0]?.message,
      });
      return;
    }

    // Silent honeypot spam drop
    if (parsed.data.honeypot && parsed.data.honeypot.length > 0) {
      res.status(200).json({ status: 'failed', configured: false, lastError: 'Ignored' });
      return;
    }

    const baseUrl = getBaseUrl(req);
    const metaList = loadFileMetadata();
    let metaDirty = false;
    let cumulativeAttachedBytes = 0;
    const secureFileLinks = (parsed.data.attachments || []).map((att) => {
      const cleanName = sanitizeBaseName(att.originalName);
      const meta = metaList.find((m) => m.fileId === att.fileId);
      if (meta && !meta.requestId) {
        meta.requestId = parsed.data.referenceId;
        metaDirty = true;
      }
      let size = meta?.size || 0;
      if (!size) {
        try {
          const match = fs.readdirSync(PRIVATE_UPLOAD_DIR).find((n) => n.startsWith(`${att.fileId}.`));
          if (match) {
            const p = path.resolve(PRIVATE_UPLOAD_DIR, match);
            if (p.startsWith(PRIVATE_UPLOAD_DIR + path.sep)) {
              size = fs.statSync(p).size;
            }
          }
        } catch {
          size = 0;
        }
      }
      const deliveryMode = chooseAttachmentDeliveryMode(size, cumulativeAttachedBytes);
      if (deliveryMode === 'attached') {
        cumulativeAttachedBytes += size;
      }
      return {
        fileId: att.fileId,
        originalName: cleanName,
        size,
        deliveryMode,
        url: buildSecureFileLink(baseUrl, att.fileId, 72),
      };
    });
    if (metaDirty) {
      saveFileMetadata(metaList);
    }

    try {
      const { job, duplicate, config } = await enqueueAndSendNotification({
        referenceId: parsed.data.referenceId,
        idempotencyKey: parsed.data.idempotencyKey,
        requestType: parsed.data.requestType,
        customerName: parsed.data.customerName,
        companyName: parsed.data.companyName,
        customerEmail: parsed.data.customerEmail,
        phoneNumber: parsed.data.phoneNumber,
        serviceTitle: parsed.data.serviceTitle,
        projectDetails: parsed.data.projectDetails,
        locale: parsed.data.locale,
        secureFileLinks,
      });

      // Mirror incoming request into durable server-side Request Manager store
      upsertClientRequestFromSubmission({
        referenceId: parsed.data.referenceId,
        requestType: parsed.data.requestType,
        customerName: parsed.data.customerName,
        companyName: parsed.data.companyName,
        customerEmail: parsed.data.customerEmail,
        phoneNumber: parsed.data.phoneNumber,
        serviceTitle: parsed.data.serviceTitle,
        projectDetails: parsed.data.projectDetails,
        locale: parsed.data.locale,
        attachments: secureFileLinks.map((l) => ({
          fileId: l.fileId,
          originalName: l.originalName,
          size: l.size,
          deliveryMode: l.deliveryMode,
        })),
        notificationStatus: job.status,
        notificationMessageId: job.providerMessageId,
      });

      safeLog('info', 'email_notification_processed', {
        jobId: job.id,
        referenceId: job.referenceId,
        status: job.status,
        duplicate,
        configured: config.resendConfigured && config.senderConfigured,
      });

      res.status(200).json({
        jobId: job.id,
        status: job.status,
        providerMessageId: job.providerMessageId,
        duplicate,
        configured: config.resendConfigured && config.senderConfigured,
        missing: config.missing,
        lastError: job.lastError,
      });
    } catch (err) {
      safeLog('error', 'email_notification_error', {
        message: err instanceof Error ? err.message : 'unknown',
      });
      res.status(500).json({ error: 'Unable to process notification job.' });
    }
  });

  // Verified Resend delivery status webhook (Svix HMAC-SHA256)
  app.post('/api/webhooks/resend', (req: RawBodyRequest, res: Response) => {
    const secret = process.env.RESEND_WEBHOOK_SECRET?.trim() || '';
    if (!secret) {
      res.status(503).json({ error: 'RESEND_WEBHOOK_SECRET is not configured.' });
      return;
    }

    const rawBody = req.rawBody || '';
    const valid = verifyResendWebhookSignature(
      rawBody,
      {
        svixId: req.header('svix-id'),
        svixTimestamp: req.header('svix-timestamp'),
        svixSignature: req.header('svix-signature'),
      },
      secret
    );

    if (!valid) {
      res.status(401).json({ error: 'Invalid webhook signature.' });
      return;
    }

    const updatedJobs = applyWebhookEvent(req.body || {});
    const updatedReplies = applyWebhookEventToReplies(req.body || {});
    safeLog('info', 'resend_webhook_received', {
      type: req.body?.type || 'unknown',
      updated: updatedJobs || updatedReplies,
      updatedJobs,
      updatedReplies,
    });
    res.status(200).json({ received: true, updated: updatedJobs || updatedReplies });
  });

  // Protected OWNER-ONLY email configuration status (no secret values returned)
  app.get('/api/admin/email-status', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin)) {
      logForbiddenAttempt(admin, 'GET /api/admin/email-status', 'email_config');
      res.status(403).json({ error: 'Website Owner access required.' });
      return;
    }
    res.status(200).json(getEmailConfigStatus());
  });

  // Protected email notifications log (Owner & Request Manager may view delivery statuses)
  app.get('/api/admin/email-notifications', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isRequestManagerOrOwner(admin)) {
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }
    res.status(200).json({ jobs: loadJobs() });
  });

  // Protected manual retry endpoint (Owner & Request Manager)
  app.post('/api/admin/email-notifications/:jobId/retry', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isRequestManagerOrOwner(admin)) {
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }
    const jobId = String(req.params.jobId || '');
    const job = await attemptSendJob(jobId);
    if (!job) {
      res.status(404).json({ error: 'Notification job not found.' });
      return;
    }
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'email_notification_retried',
      targetType: 'email_job',
      targetId: job.id,
      summary: `Retried notification for ${job.referenceId} -> ${job.status}`,
    });
    res.status(200).json({ job });
  });

  // Protected file metadata listing (Request Manager sees ONLY request-associated files)
  app.get('/api/admin/files', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isRequestManagerOrOwner(admin)) {
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }
    const allMeta = loadFileMetadata();
    if (isOwnerCaller(admin)) {
      res.status(200).json({ files: allMeta });
      return;
    }
    const jobs = loadJobs();
    const allowed = allMeta.filter((m) => isFileAuthorizedForRequests(m.fileId, jobs));
    res.status(200).json({ files: allowed });
  });

  // Explicitly block deleting uploaded documents
  app.delete('/api/admin/files/:fileId', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    logForbiddenAttempt(admin, 'DELETE /api/admin/files/:fileId', String(req.params.fileId || ''));
    res.status(403).json({ error: 'Deleting uploaded customer documents is not permitted.' });
  });

  // Protected attachment download (verifies role AND request-association for REQUEST_MANAGER)
  app.get('/api/admin/files/:fileId', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isRequestManagerOrOwner(admin)) {
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }
    const fileId = String(req.params.fileId || '');
    if (!UUID_REGEX.test(fileId)) {
      res.status(400).json({ error: 'Invalid file identifier.' });
      return;
    }
    if (!isOwnerCaller(admin) && !isFileAuthorizedForRequests(fileId, loadJobs())) {
      logForbiddenAttempt(admin, 'GET /api/admin/files/:fileId (unauthorized file)', fileId);
      res.status(403).json({ error: 'You are not authorized to access this document.' });
      return;
    }
    const files = fs.readdirSync(PRIVATE_UPLOAD_DIR);
    const match = files.find((name) => name.startsWith(`${fileId}.`));
    if (!match) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }
    const resolved = path.resolve(PRIVATE_UPLOAD_DIR, match);
    if (!resolved.startsWith(PRIVATE_UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid path.' });
      return;
    }
    const meta = loadFileMetadata().find((m) => m.fileId === fileId);
    const downloadName = sanitizeBaseName(meta?.originalName || match);
    safeLog('info', 'admin_file_downloaded', {
      fileId,
      actor: admin.email,
      role: admin.accountRole,
      requestId: meta?.requestId || null,
    });
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'attachment_downloaded',
      targetType: 'private_file',
      targetId: fileId,
      summary: `Downloaded ${downloadName}${meta?.requestId ? ` (${meta.requestId})` : ''}.`,
    });
    res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
    res.sendFile(resolved);
  });

  // --- Client Requests Management APIs (OWNER + REQUEST_MANAGER; strictly NO delete for manager) ---
  const REQUEST_STATUS_VALUES = ['new', 'in_review', 'proposal_sent', 'responded', 'completed', 'closed'] as const;

  app.get('/api/admin/requests', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isRequestManagerOrOwner(admin)) {
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }
    let items = listClientRequests(loadJobs());
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const service = typeof req.query.service === 'string' ? req.query.service.trim() : '';
    const type = typeof req.query.type === 'string' ? req.query.type.trim() : '';
    if (status && status !== 'all') items = items.filter((r) => r.status === status);
    if (service && service !== 'all') items = items.filter((r) => (r.serviceTitle || '') === service);
    if (type && type !== 'all') items = items.filter((r) => r.requestType === type);
    if (q) {
      items = items.filter((r) =>
        [r.referenceId, r.customerName, r.companyName, r.customerEmail, r.phoneNumber, r.serviceTitle]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q)
      );
    }
    res.status(200).json({ requests: items });
  });

  app.get('/api/admin/requests/:referenceId', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isRequestManagerOrOwner(admin)) {
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }
    const rec = getClientRequestByRef(String(req.params.referenceId || ''), loadJobs());
    if (!rec) {
      res.status(404).json({ error: 'Request not found.' });
      return;
    }
    res.status(200).json({ request: rec });
  });

  app.patch('/api/admin/requests/:referenceId/status', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isRequestManagerOrOwner(admin)) {
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }
    const statusSchema = z.object({ status: z.enum(REQUEST_STATUS_VALUES) });
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid request status.' });
      return;
    }
    const refId = String(req.params.referenceId || '');
    const updated = updateClientRequestStatus(refId, parsed.data.status as UnifiedRequestStatus, loadJobs());
    if (!updated) {
      res.status(404).json({ error: 'Request not found.' });
      return;
    }
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'request_status_updated',
      targetType: 'client_request',
      targetId: refId,
      summary: `${refId} -> ${parsed.data.status}`,
    });
    res.status(200).json({ request: updated });
  });

  app.post('/api/admin/requests/:referenceId/notes', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isRequestManagerOrOwner(admin)) {
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }
    const noteSchema = z.object({ text: z.string().trim().min(1).max(2000) });
    const parsed = noteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a follow-up note (1-2000 characters).' });
      return;
    }
    const refId = String(req.params.referenceId || '');
    const result = addClientRequestNote(refId, admin.email, parsed.data.text, loadJobs());
    if (!result) {
      res.status(404).json({ error: 'Request not found.' });
      return;
    }
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'request_note_added',
      targetType: 'client_request',
      targetId: refId,
      summary: `Added internal follow-up note on ${refId}.`,
    });
    res.status(201).json({ request: result.record, note: result.note });
  });

  app.post('/api/admin/requests/:referenceId/reply', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isRequestManagerOrOwner(admin)) {
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`reply:${admin.email}:${ip}`, 20, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many reply attempts. Please wait a few minutes.' });
      return;
    }
    const replySchema = z.object({
      idempotencyKey: z.string().trim().min(8).max(128).regex(/^[a-zA-Z0-9_-]+$/),
      subject: z.string().trim().min(2).max(200),
      body: z.string().trim().min(2).max(8000),
      confirmed: z.literal(true),
    });
    const parsed = replySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Confirmed reply subject, message, and idempotency key are required.' });
      return;
    }
    const refId = String(req.params.referenceId || '');
    const jobs = loadJobs();
    const record = getClientRequestByRef(refId, jobs);
    if (!record) {
      res.status(404).json({ error: 'Request not found.' });
      return;
    }
    // Duplicate-send guard
    const existingReply = findReplyByIdempotencyKey(refId, parsed.data.idempotencyKey);
    if (existingReply) {
      res.status(200).json({ reply: existingReply, request: record, duplicate: true });
      return;
    }
    // Send strictly to the verified customerEmail stored on the request record
    const sendResult = await sendCustomerReply({
      referenceId: record.referenceId,
      idempotencyKey: parsed.data.idempotencyKey,
      to: record.customerEmail,
      customerName: record.customerName,
      subject: parsed.data.subject,
      body: parsed.data.body,
      locale: record.locale,
    });
    const now = new Date().toISOString();
    const replyRecord: ClientRequestReply = {
      id: `rep_${crypto.randomUUID()}`,
      idempotencyKey: parsed.data.idempotencyKey,
      to: record.customerEmail,
      subject: parsed.data.subject,
      body: parsed.data.body,
      sentBy: admin.email,
      status: sendResult.status,
      providerMessageId: sendResult.providerMessageId,
      lastError: sendResult.lastError,
      createdAt: now,
      updatedAt: now,
    };
    const updatedReq = recordClientRequestReply(refId, replyRecord, jobs, true);
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: sendResult.status === 'sent' ? 'customer_reply_sent' : 'customer_reply_failed',
      targetType: 'client_request',
      targetId: refId,
      summary: `Reply to ${record.customerEmail} (${sendResult.status}${sendResult.providerMessageId ? `, id: ${sendResult.providerMessageId}` : ''})`,
    });
    res.status(sendResult.configured ? 200 : 503).json({
      reply: replyRecord,
      request: updatedReq,
      duplicate: false,
      configured: sendResult.configured,
    });
  });

  // Explicitly forbid deleting client requests via API for Request Manager
  app.delete('/api/admin/requests/:referenceId', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    logForbiddenAttempt(admin, 'DELETE /api/admin/requests/:referenceId', String(req.params.referenceId || ''));
    res.status(403).json({ error: 'Deleting client requests is prohibited to preserve audit integrity.' });
  });

  // --- Hidden Two-Account Authentication Endpoints (moezat11 & etc.requests ONLY) ---
  const ownerLoginSchema = z.object({
    username: z.string().trim().min(1).max(64),
    password: z.string().min(1).max(128),
    totpCode: z.string().trim().max(12).optional(),
  });

  app.get('/api/auth/status', (_req: Request, res: Response) => {
    const eff = getEffectiveOwnerAuth();
    // Do not leak whether the second account exists to unauthenticated callers
    res.status(200).json({
      setupRequired: eff.source === 'unconfigured',
      envConfigured: eff.source === 'env',
      mfaEnabled: eff.mfaEnabled,
      username: OWNER_USERNAME,
    });
  });

  app.post('/api/auth/setup-owner', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`setup-owner:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many setup attempts. Please try again later.' });
      return;
    }
    const parsed = ownerLoginSchema.pick({ username: true, password: true }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Username and a strong password are required.' });
      return;
    }
    const result = claimInitialOwnerPassword(parsed.data.username, parsed.data.password);
    if (!result.ok) {
      const status = result.error?.includes('already') ? 409 : 400;
      res.status(status).json({ error: result.error || 'Owner setup failed.' });
      return;
    }
    const { token, expiresAt, payload } = signAccountToken(OWNER_USERNAME);
    appendCmsAuditLog({
      actorUid: `account:${OWNER_USERNAME}`,
      actorEmail: OWNER_USERNAME,
      action: 'owner_setup_completed',
      targetType: 'auth',
      targetId: OWNER_USERNAME,
      summary: 'One-time WEBSITE_OWNER password initialized.',
    });
    safeLog('info', 'owner_password_initialized', { username: OWNER_USERNAME });
    res.status(201).json({
      token,
      expiresAt,
      username: payload.sub,
      displayName: payload.displayName,
      role: payload.role,
      accountRole: payload.accountRole,
      mfaEnabled: false,
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const rawUsername = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';
    if (!checkRateLimit(`account-login:${ip}:${rawUsername}`, 5, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes and try again.' });
      return;
    }
    const parsed = ownerLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter valid credentials.' });
      return;
    }
    const ownerEff = getEffectiveOwnerAuth();
    if (ownerEff.source === 'unconfigured' && parsed.data.username.toLowerCase() === OWNER_USERNAME) {
      res.status(409).json({ error: 'Owner account setup is required before signing in.' });
      return;
    }
    const check = verifyAccountCredentials({
      username: parsed.data.username,
      password: parsed.data.password,
    });
    if (!check.ok || !check.account) {
      safeLog('warn', 'account_login_failed', { username: parsed.data.username.slice(0, 32) });
      res.status(401).json({ error: check.error || 'Invalid username or password.' });
      return;
    }
    if (check.account.mfaEnabled && check.account.mfaSecretBase32) {
      if (!parsed.data.totpCode) {
        res.status(401).json({ error: 'Verification code required.', mfaRequired: true });
        return;
      }
      if (!verifyTotpCode(check.account.mfaSecretBase32, parsed.data.totpCode)) {
        res.status(401).json({ error: 'Invalid 6-digit verification code.', mfaRequired: true });
        return;
      }
    }
    const { token, expiresAt, payload } = signAccountToken(check.account.username);
    appendCmsAuditLog({
      actorUid: `account:${check.account.username}`,
      actorEmail: check.account.username,
      action: 'account_login',
      targetType: 'auth',
      targetId: check.account.username,
      summary: `${check.account.username} (${check.account.role}) signed in.`,
    });
    safeLog('info', 'account_login_succeeded', { username: check.account.username, role: check.account.role });
    res.status(200).json({
      token,
      expiresAt,
      username: payload.sub,
      displayName: payload.displayName,
      role: payload.role,
      accountRole: payload.accountRole,
      mfaEnabled: check.account.mfaEnabled,
    });
  });

  app.get('/api/auth/me', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Not authenticated.' });
      return;
    }
    const eff = admin.provider === 'owner_password' ? getEffectiveAccountAuth(admin.email) : null;
    res.status(200).json({
      uid: admin.uid,
      username: admin.email,
      displayName: admin.displayName,
      role: admin.role,
      accountRole: admin.accountRole,
      provider: admin.provider,
      mfaEnabled: eff ? eff.mfaEnabled : false,
    });
  });

  app.post('/api/auth/logout', (_req: Request, res: Response) => {
    res.status(200).json({ ok: true });
  });

  // Self-service password change (requires current password reauthentication)
  app.post('/api/auth/change-password', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin || admin.provider !== 'owner_password') {
      res.status(401).json({ error: 'Password account authentication required.' });
      return;
    }
    const schema = z.object({
      currentPassword: z.string().min(1).max(128),
      newPassword: z.string().min(12).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Current password and a strong new password (12+ chars) are required.' });
      return;
    }
    const result = changeAccountPassword({
      username: admin.email,
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword,
    });
    if (!result.ok) {
      res.status(400).json({ error: result.error || 'Unable to change password.' });
      return;
    }
    const refreshed = signAccountToken(admin.email);
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'password_changed',
      targetType: 'auth',
      targetId: admin.email,
      summary: `${admin.email} rotated account password (previous sessions revoked).`,
    });
    res.status(200).json({
      ok: true,
      token: refreshed.token,
      expiresAt: refreshed.expiresAt,
    });
  });

  // Per-account TOTP MFA setup & enable (each account manages its own MFA)
  app.post('/api/auth/mfa/setup', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin || admin.provider !== 'owner_password') {
      res.status(401).json({ error: 'Authenticated password account required.' });
      return;
    }
    const secretBase32 = generateTotpSecretBase32();
    const saved = savePendingMfaSecretForAccount(admin.email, secretBase32);
    if (!saved) {
      res.status(400).json({ error: 'Unable to start MFA setup for this account.' });
      return;
    }
    const otpauthUrl = `otpauth://totp/ETC%20Admin:${encodeURIComponent(admin.email)}?secret=${secretBase32}&issuer=ETC`;
    res.status(200).json({ secretBase32, otpauthUrl });
  });

  app.post('/api/auth/mfa/enable', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin || admin.provider !== 'owner_password') {
      res.status(401).json({ error: 'Authenticated password account required.' });
      return;
    }
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    const result = enableMfaForAccount(admin.email, code);
    if (!result.ok) {
      res.status(400).json({ error: result.error || 'Could not enable MFA.' });
      return;
    }
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'mfa_enabled',
      targetType: 'auth',
      targetId: admin.email,
      summary: `Two-factor authentication (TOTP) enabled for ${admin.email}.`,
    });
    res.status(200).json({ ok: true, mfaEnabled: true });
  });

  // --- OWNER-ONLY Internal Two-Account Management (never allows creating a 3rd account) ---
  function verifyOwnerReauthIfPasswordSession(admin: VerifiedAdminCaller, ownerPassword?: string): { ok: boolean; error?: string } {
    if (admin.provider !== 'owner_password') {
      return { ok: true }; // Firebase Google Sign-In bootstrap owner verified by ID token
    }
    if (!ownerPassword) {
      return { ok: false, error: 'Please confirm your Website Owner password to perform this sensitive action.' };
    }
    const check = verifyAccountCredentials({ username: OWNER_USERNAME, password: ownerPassword });
    if (!check.ok) {
      return { ok: false, error: 'Website Owner password verification failed.' };
    }
    return { ok: true };
  }

  app.get('/api/admin/accounts', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin)) {
      logForbiddenAttempt(admin, 'GET /api/admin/accounts', 'accounts');
      res.status(403).json({ error: 'Only the Website Owner may view account management.' });
      return;
    }
    res.status(200).json({
      maxAccounts: 2,
      accounts: listInternalAccountSummaries(),
    });
  });

  app.post('/api/admin/accounts/request-manager', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin)) {
      logForbiddenAttempt(admin, 'POST /api/admin/accounts/request-manager', REQUEST_MANAGER_USERNAME);
      res.status(403).json({ error: 'Only the Website Owner may provision or reset etc.requests.' });
      return;
    }
    const schema = z.object({
      password: z.string().min(12).max(128),
      displayName: z.string().trim().min(2).max(80).optional(),
      active: z.boolean().optional(),
      ownerPassword: z.string().max(128).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'A strong password (12+ characters) is required for etc.requests.' });
      return;
    }
    const reauth = verifyOwnerReauthIfPasswordSession(admin, parsed.data.ownerPassword);
    if (!reauth.ok) {
      res.status(401).json({ error: reauth.error });
      return;
    }
    const result = provisionOrResetRequestManager({
      password: parsed.data.password,
      displayName: parsed.data.displayName,
      active: parsed.data.active,
    });
    if (!result.ok) {
      res.status(400).json({ error: result.error || 'Could not configure etc.requests.' });
      return;
    }
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'request_manager_provisioned',
      targetType: 'account',
      targetId: REQUEST_MANAGER_USERNAME,
      summary: `Owner configured/reset credentials for ${REQUEST_MANAGER_USERNAME} (active: ${result.account?.active}).`,
    });
    res.status(200).json({ account: result.account, accounts: listInternalAccountSummaries() });
  });

  app.patch('/api/admin/accounts/request-manager/status', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin)) {
      logForbiddenAttempt(admin, 'PATCH /api/admin/accounts/request-manager/status', REQUEST_MANAGER_USERNAME);
      res.status(403).json({ error: 'Only the Website Owner may modify account status.' });
      return;
    }
    const schema = z.object({
      active: z.boolean(),
      ownerPassword: z.string().max(128).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Active boolean flag is required.' });
      return;
    }
    const reauth = verifyOwnerReauthIfPasswordSession(admin, parsed.data.ownerPassword);
    if (!reauth.ok) {
      res.status(401).json({ error: reauth.error });
      return;
    }
    const result = setRequestManagerActive(parsed.data.active);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: parsed.data.active ? 'request_manager_enabled' : 'request_manager_suspended',
      targetType: 'account',
      targetId: REQUEST_MANAGER_USERNAME,
      summary: `${REQUEST_MANAGER_USERNAME} set to ${parsed.data.active ? 'active' : 'suspended'}.`,
    });
    res.status(200).json({ account: result.account, accounts: listInternalAccountSummaries() });
  });

  app.post('/api/admin/accounts/request-manager/reset-mfa', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin)) {
      logForbiddenAttempt(admin, 'POST /api/admin/accounts/request-manager/reset-mfa', REQUEST_MANAGER_USERNAME);
      res.status(403).json({ error: 'Only the Website Owner may reset MFA.' });
      return;
    }
    const reauth = verifyOwnerReauthIfPasswordSession(admin, typeof req.body?.ownerPassword === 'string' ? req.body.ownerPassword : undefined);
    if (!reauth.ok) {
      res.status(401).json({ error: reauth.error });
      return;
    }
    const result = resetMfaForRequestManager();
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'request_manager_mfa_reset',
      targetType: 'account',
      targetId: REQUEST_MANAGER_USERNAME,
      summary: `Owner reset MFA for ${REQUEST_MANAGER_USERNAME}.`,
    });
    res.status(200).json({ ok: true, accounts: listInternalAccountSummaries() });
  });

  // --- Public Read-Only CMS & Knowledge Center Endpoints (Published items ONLY) ---
  app.get('/api/public/articles', (_req: Request, res: Response) => {
    res.status(200).json({ articles: listPublishedArticles() });
  });

  app.get('/api/public/site-content', (_req: Request, res: Response) => {
    res.status(200).json({ content: getPublishedSiteContent() });
  });

  app.get('/api/public/site-settings', (_req: Request, res: Response) => {
    res.status(200).json({ settings: getStoredSiteSettings() });
  });

  app.get('/api/public/services', (_req: Request, res: Response) => {
    const published = listStoredServiceOverrides().filter((s) => s.status === 'published');
    res.status(200).json({ services: published });
  });

  // --- Protected Admin Knowledge Center & CMS Endpoints ---
  const ALLOWED_ARTICLE_CATEGORIES = [
    'egyptian_tax_updates',
    'corporate_income_tax',
    'value_added_tax',
    'electronic_invoicing',
    'electronic_receipts',
    'international_taxation',
    'transfer_pricing',
    'double_taxation_treaties',
    'tax_compliance',
    'tax_audits_disputes',
    'payroll_withholding',
    'tax_planning',
    'tax_legislation',
    'financial_accounting_insights',
    // Legacy compatibility
    'tax_updates',
    'business_advisory',
    'regulatory_developments',
    'financial_insights',
  ] as const;

  const ALLOWED_ARTICLE_STATUSES = [
    'draft',
    'source_verification_required',
    'pending_review',
    'approved',
    'published',
    'archived',
  ] as const;

  const articleSchema = z.object({
    id: z.string().trim().max(128).optional(),
    slug: z.string().trim().min(1).max(128).regex(/^[a-z0-9-]+$/),
    category: z.enum(ALLOWED_ARTICLE_CATEGORIES),
    contentType: z.enum(['official_update', 'etc_analysis']).optional(),
    status: z.enum(ALLOWED_ARTICLE_STATUSES),
    featured: z.boolean().default(false),
    pinnedToHome: z.boolean().optional(),
    titleEn: z.string().trim().min(1).max(240),
    titleAr: z.string().trim().min(1).max(240),
    excerptEn: z.string().max(800).optional(),
    excerptAr: z.string().max(800).optional(),
    bodyEn: z.string().max(40000).optional(),
    bodyAr: z.string().max(40000).optional(),
    implicationsEn: z.string().max(8000).optional(),
    implicationsAr: z.string().max(8000).optional(),
    complianceNotesEn: z.string().max(8000).optional(),
    complianceNotesAr: z.string().max(8000).optional(),
    legislationRefEn: z.string().max(1000).optional(),
    legislationRefAr: z.string().max(1000).optional(),
    sourceName: z.string().max(200).optional(),
    sourceUrl: z.string().max(600).optional().refine((v) => isSafeHttpUrlServer(v), 'Invalid source URL'),
    sourcePublicationDate: z.string().max(40).optional(),
    effectiveDate: z.string().max(40).optional(),
    additionalSources: z
      .array(
        z.object({
          name: z.string().max(200),
          url: z.string().max(600).refine((v) => isSafeHttpUrlServer(v), 'Invalid source URL'),
          publicationDate: z.string().max(40).optional(),
        })
      )
      .max(12)
      .optional(),
    authorName: z.string().max(120).optional(),
    imageUrl: z.string().max(600).optional().refine((v) => isSafeHttpUrlServer(v), 'Invalid image URL'),
    relatedServices: z.array(z.string().max(128)).max(12).optional(),
    relatedArticles: z.array(z.string().max(128)).max(12).optional(),
    readingTimeMin: z.number().int().min(1).max(60).optional(),
    needsAmendmentReview: z.boolean().optional(),
    reviewFlagReason: z.string().max(500).optional(),
    lastVerifiedAt: z.string().max(40).optional(),
    publishedAt: z.string().max(40).optional(),
    updatedAt: z.string().max(40).optional(),
  });

  app.get('/api/admin/articles', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin) && admin.role !== 'content_editor') {
      logForbiddenAttempt(admin, 'GET /api/admin/articles', 'articles');
      res.status(403).json({ error: 'Website Owner access required.' });
      return;
    }
    res.status(200).json({ articles: listAllArticles() });
  });

  app.post('/api/admin/articles', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin) && admin.role !== 'content_editor') {
      logForbiddenAttempt(admin, 'POST /api/admin/articles', 'articles');
      res.status(403).json({ error: 'Insufficient permissions to edit articles.' });
      return;
    }
    const parsed = articleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid article payload.', details: parsed.error.issues[0]?.message });
      return;
    }
    const saved = upsertArticle(parsed.data as ArticleRecord);
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: saved.status === 'published' ? 'article_published' : 'article_saved',
      targetType: 'article',
      targetId: saved.id || saved.slug,
      summary: `${saved.titleEn} (${saved.status})`,
    });
    res.status(200).json({ article: saved });
  });

  app.post('/api/admin/articles/import', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin) && admin.role !== 'content_editor') {
      logForbiddenAttempt(admin, 'POST /api/admin/articles/import', 'articles');
      res.status(403).json({ error: 'Insufficient permissions to import articles.' });
      return;
    }
    const result = importArticlesBatch(VERIFIED_TAX_KNOWLEDGE_LIBRARY);
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'articles_library_imported',
      targetType: 'article',
      targetId: 'verified_tax_library',
      summary: `Imported ${result.added} verified draft articles (${result.skipped} skipped as duplicates).`,
    });
    res.status(200).json({ ...result, articles: listAllArticles() });
  });

  app.delete('/api/admin/articles/:id', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin)) {
      logForbiddenAttempt(admin, 'DELETE /api/admin/articles/:id', String(req.params.id || ''));
      res.status(403).json({ error: 'Only the Website Owner may delete articles.' });
      return;
    }
    const target = String(req.params.id || '');
    const removed = removeArticle(target);
    if (!removed) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'article_deleted',
      targetType: 'article',
      targetId: target,
      summary: `Deleted article ${target}.`,
    });
    res.status(200).json({ ok: true });
  });

  const EDITABLE_CONTENT_KEYS = new Set<SiteContentKey>([
    'hero_kicker',
    'hero_headline',
    'hero_subheadline',
    'hero_image',
    'announcement_banner',
    'home_intro_title',
    'home_intro_body',
    'about_overview',
    'about_vision',
    'about_mission',
    'footer_description',
  ]);

  const siteContentActionSchema = z.object({
    action: z.enum(['save_draft', 'publish', 'restore', 'discard_draft']),
    valueEn: z.string().max(4000).optional(),
    valueAr: z.string().max(4000).optional(),
    imageUrl: z.string().max(600).optional().refine((v) => isSafeHttpUrlServer(v), 'Invalid image URL'),
    enabled: z.boolean().optional(),
    versionId: z.string().max(80).optional(),
  });

  app.get('/api/admin/site-content', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin) && admin.role !== 'content_editor') {
      logForbiddenAttempt(admin, 'GET /api/admin/site-content', 'site_content');
      res.status(403).json({ error: 'Website Owner access required.' });
      return;
    }
    res.status(200).json({ content: getAllSiteContent() });
  });

  app.put('/api/admin/site-content/:key', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin) && admin.role !== 'content_editor') {
      logForbiddenAttempt(admin, 'PUT /api/admin/site-content/:key', String(req.params.key || ''));
      res.status(403).json({ error: 'Insufficient permissions to update site content.' });
      return;
    }
    const key = String(req.params.key || '') as SiteContentKey;
    if (!EDITABLE_CONTENT_KEYS.has(key)) {
      res.status(400).json({ error: 'Invalid site content key.' });
      return;
    }
    const parsed = siteContentActionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid site content payload.' });
      return;
    }

    const all = getAllSiteContent();
    const existing: SiteContentBlock = all[key] || {
      key,
      status: 'draft',
      valueEn: '',
      valueAr: '',
      updatedAt: new Date().toISOString(),
      versions: [],
    };
    const nowIso = new Date().toISOString();
    let updated: SiteContentBlock;

    if (parsed.data.action === 'save_draft') {
      updated = {
        ...existing,
        draftEn: parsed.data.valueEn ?? existing.draftEn ?? existing.valueEn,
        draftAr: parsed.data.valueAr ?? existing.draftAr ?? existing.valueAr,
        ...(parsed.data.imageUrl !== undefined ? { draftImageUrl: parsed.data.imageUrl } : {}),
        ...(parsed.data.enabled !== undefined ? { enabled: parsed.data.enabled } : {}),
        updatedBy: admin.email,
        updatedAt: nowIso,
      };
    } else if (parsed.data.action === 'publish') {
      const nextEn = parsed.data.valueEn ?? existing.draftEn ?? existing.valueEn;
      const nextAr = parsed.data.valueAr ?? existing.draftAr ?? existing.valueAr;
      const nextImg = parsed.data.imageUrl ?? existing.draftImageUrl ?? existing.imageUrl;
      const versions =
        existing.valueEn || existing.valueAr || existing.imageUrl
          ? pushContentVersion(
              existing.versions,
              {
                savedBy: admin.email,
                valueEn: existing.valueEn,
                valueAr: existing.valueAr,
                imageUrl: existing.imageUrl,
              },
              nowIso
            )
          : existing.versions || [];
      updated = {
        key,
        status: 'published',
        valueEn: nextEn,
        valueAr: nextAr,
        ...(nextImg ? { imageUrl: nextImg } : {}),
        ...(parsed.data.enabled !== undefined ? { enabled: parsed.data.enabled } : existing.enabled !== undefined ? { enabled: existing.enabled } : {}),
        versions,
        updatedBy: admin.email,
        updatedAt: nowIso,
      };
    } else if (parsed.data.action === 'restore') {
      const targetVersion = (existing.versions || []).find((v) => v.versionId === parsed.data.versionId);
      if (!targetVersion) {
        res.status(404).json({ error: 'Requested version not found.' });
        return;
      }
      const versions = pushContentVersion(
        existing.versions,
        {
          savedBy: admin.email,
          valueEn: existing.valueEn,
          valueAr: existing.valueAr,
          imageUrl: existing.imageUrl,
        },
        nowIso
      );
      updated = {
        key,
        status: 'published',
        valueEn: targetVersion.valueEn,
        valueAr: targetVersion.valueAr,
        ...(targetVersion.imageUrl ? { imageUrl: targetVersion.imageUrl } : {}),
        ...(existing.enabled !== undefined ? { enabled: existing.enabled } : {}),
        versions,
        updatedBy: admin.email,
        updatedAt: nowIso,
      };
    } else {
      updated = {
        ...existing,
        draftEn: undefined,
        draftAr: undefined,
        draftImageUrl: undefined,
        updatedBy: admin.email,
        updatedAt: nowIso,
      };
    }

    const saved = saveSiteContentBlock(updated);
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: `site_content_${parsed.data.action}`,
      targetType: 'site_content',
      targetId: key,
      summary: `${parsed.data.action} on ${key}`,
    });
    res.status(200).json({ block: saved, content: getAllSiteContent() });
  });

  const siteSettingsUpdateSchema = z.object({
    brandName: z.string().trim().min(1).max(100),
    establishedYear: z.string().trim().max(10).optional(),
    legalName: z.string().trim().min(1).max(140),
    legalNameAr: z.string().trim().max(140).optional(),
    ownerNameEn: z.string().trim().max(120).optional(),
    ownerNameAr: z.string().trim().max(120).optional(),
    ownerTitleEn: z.string().trim().max(120).optional(),
    ownerTitleAr: z.string().trim().max(120).optional(),
    primaryPhone: z.string().trim().max(40).optional(),
    secondaryPhone: z.string().trim().max(40).optional(),
    officialEmail: z.string().trim().email().max(254),
    secondaryEmail: z.string().trim().max(254).optional(),
    officialWebsite: z.string().trim().max(254).optional(),
    phone: z.string().trim().max(60).optional(),
    officeAddressEn: z.string().trim().max(300).optional(),
    officeAddressAr: z.string().trim().max(300).optional(),
    logoUrl: z.string().trim().max(500).optional(),
    linkedInUrl: z.string().trim().max(300).optional(),
  });

  app.put('/api/admin/site-settings', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin)) {
      logForbiddenAttempt(admin, 'PUT /api/admin/site-settings', 'primary');
      res.status(403).json({ error: 'Only the Website Owner may update site settings.' });
      return;
    }
    const parsed = siteSettingsUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid settings payload.', details: parsed.error.issues[0]?.message });
      return;
    }
    const saved = saveStoredSiteSettings({
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    } as SiteSettings);
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'site_settings_updated',
      targetType: 'site_settings',
      targetId: 'primary',
      summary: 'Updated public contact and corporate identity settings.',
    });
    res.status(200).json({ settings: saved });
  });

  app.get('/api/admin/services', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin) && admin.role !== 'content_editor') {
      logForbiddenAttempt(admin, 'GET /api/admin/services', 'services');
      res.status(403).json({ error: 'Website Owner access required.' });
      return;
    }
    res.status(200).json({ services: listStoredServiceOverrides() });
  });

  app.put('/api/admin/services', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin) && admin.role !== 'content_editor') {
      logForbiddenAttempt(admin, 'PUT /api/admin/services', 'services');
      res.status(403).json({ error: 'Insufficient permissions to edit services.' });
      return;
    }
    const body = req.body as Partial<ServiceItem>;
    if (!body?.id || !body?.slug || !body?.titleEn || !body?.titleAr) {
      res.status(400).json({ error: 'Service id, slug, titleEn, and titleAr are required.' });
      return;
    }
    const saved = upsertStoredServiceOverride({
      ...(body as ServiceItem),
      updatedBy: admin.email,
      updatedAt: new Date().toISOString(),
    });
    appendCmsAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'service_updated',
      targetType: 'service',
      targetId: saved.id,
      summary: `${saved.titleEn} (${saved.status})`,
    });
    res.status(200).json({ service: saved });
  });

  app.get('/api/admin/audit-logs', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    if (!isOwnerCaller(admin)) {
      logForbiddenAttempt(admin, 'GET /api/admin/audit-logs', 'audit_logs');
      res.status(403).json({ error: 'Website Owner access required.' });
      return;
    }
    res.status(200).json({ logs: listCmsAuditLogs() });
  });

  // Never expose private endpoints publicly
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Dynamic sitemap.xml including published Tax Knowledge Center articles only
  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const siteOrigin = process.env.PUBLIC_SITE_URL?.trim() || getBaseUrl(req) || 'https://etc-et.com';
    const baseCandidates = [
      path.resolve(__dirname, 'public', 'sitemap.xml'),
      path.resolve(__dirname, 'dist', 'sitemap.xml'),
    ];
    let baseXml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n';
    for (const candidate of baseCandidates) {
      if (fs.existsSync(candidate)) {
        baseXml = fs.readFileSync(candidate, 'utf8');
        break;
      }
    }
    const xml = buildSitemapXml(baseXml, listPublishedArticles(), siteOrigin);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.status(200).send(xml);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { index: false }));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  // Safe error handler without leaking stack traces
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    safeLog('error', 'unhandled_server_error', { message: err.message });
    res.status(500).json({ error: 'Internal server error.' });
  });

  const server = app.listen(PORT, '0.0.0.0', () => {
    resumePendingRetries();
    safeLog('info', 'server_started', {
      host: '0.0.0.0',
      port: PORT,
      env: isProduction ? 'production' : 'development',
    });
  });

  const shutdown = (signal: string) => {
    safeLog('info', 'server_shutdown_initiated', { signal });
    server.close(() => {
      safeLog('info', 'server_shutdown_complete', { signal });
      process.exit(0);
    });
    setTimeout(() => {
      safeLog('warn', 'server_shutdown_forced', { signal });
      process.exit(1);
    }, 10_000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  safeLog('error', 'server_boot_failed', { message: err instanceof Error ? err.message : 'unknown' });
  process.exit(1);
});
