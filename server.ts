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
  enqueueAndSendNotification,
  getEmailConfigStatus,
  loadJobs,
  resumePendingRetries,
  verifyFileDownloadToken,
  verifyResendWebhookSignature,
} from './server/emailService.ts';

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

// Private upload directory outside public/ and dist/
const PRIVATE_UPLOAD_DIR = path.resolve(__dirname, '.private_uploads');
if (!fs.existsSync(PRIVATE_UPLOAD_DIR)) {
  fs.mkdirSync(PRIVATE_UPLOAD_DIR, { recursive: true });
}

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
  role: string;
}

async function verifyAdminBearerToken(req: Request): Promise<VerifiedAdminCaller | null> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || !firebaseWebApiKey) return null;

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
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = lookupData?.users?.[0];
    if (!user?.localId || !user?.email || !user.emailVerified) return null;

    const emailLower = user.email.toLowerCase();
    if (emailLower === BOOTSTRAP_OWNER_EMAIL.toLowerCase()) {
      return { uid: user.localId, email: user.email, role: 'owner' };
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
      };
    };
    const active = fsDoc?.fields?.active?.booleanValue === true;
    const role = fsDoc?.fields?.role?.stringValue || '';
    if (!active || !['owner', 'administrator', 'request_manager'].includes(role)) {
      return null;
    }
    return { uid: user.localId, email: user.email, role };
  } catch {
    return null;
  }
}

function getBaseUrl(req: Request): string {
  const configured = process.env.APP_URL?.trim();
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

  // Baseline security headers (avoiding X-Frame-Options so iframe preview works cleanly)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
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

  // Health endpoint for Cloud Run readiness/liveness
  app.get('/api/health', (_req: Request, res: Response) => {
    const emailCfg = getEmailConfigStatus();
    res.status(200).json({
      status: 'ok',
      service: 'etc',
      emailConfigured: emailCfg.resendConfigured && emailCfg.senderConfigured,
      timestamp: new Date().toISOString(),
    });
  });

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
      fs.writeFileSync(targetPath, buffer, { mode: 0o600 });
      safeLog('info', 'private_upload_stored', {
        fileId,
        ext,
        bytes: buffer.byteLength,
      });
      res.status(201).json({
        fileId,
        originalName: sanitizeBaseName(body.fileName),
        mimeType: body.mimeType,
        size: buffer.byteLength,
        storedAt: new Date().toISOString(),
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
    const secureFileLinks = (parsed.data.attachments || []).map((att) => ({
      originalName: sanitizeBaseName(att.originalName),
      url: buildSecureFileLink(baseUrl, att.fileId, 72),
    }));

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

    const updated = applyWebhookEvent(req.body || {});
    safeLog('info', 'resend_webhook_received', {
      type: req.body?.type || 'unknown',
      updated,
    });
    res.status(200).json({ received: true, updated });
  });

  // Protected admin email configuration status (no secret values returned)
  app.get('/api/admin/email-status', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    res.status(200).json(getEmailConfigStatus());
  });

  // Protected admin email notifications log
  app.get('/api/admin/email-notifications', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    res.status(200).json({ jobs: loadJobs() });
  });

  // Protected admin manual retry endpoint
  app.post('/api/admin/email-notifications/:jobId/retry', async (req: Request, res: Response) => {
    const admin = await verifyAdminBearerToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    const jobId = String(req.params.jobId || '');
    const job = await attemptSendJob(jobId);
    if (!job) {
      res.status(404).json({ error: 'Notification job not found.' });
      return;
    }
    safeLog('info', 'email_notification_retried', {
      jobId: job.id,
      actor: admin.email,
      status: job.status,
    });
    res.status(200).json({ job });
  });

  // Never expose private endpoints publicly
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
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

  app.listen(PORT, '0.0.0.0', () => {
    resumePendingRetries();
    safeLog('info', 'server_started', { port: PORT, env: isProduction ? 'production' : 'development' });
  });
}

startServer().catch((err) => {
  safeLog('error', 'server_boot_failed', { message: err instanceof Error ? err.message : 'unknown' });
  process.exit(1);
});
