import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export type StorageBackend = 'local' | 's3';

export interface S3StorageConfig {
  endpoint: string;
  bucket: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  prefix: string;
}

export interface StorageConfig {
  backend: StorageBackend;
  localUploadDir: string;
  maxUploadBytes: number;
  s3: S3StorageConfig;
  s3Configured: boolean;
}

export interface StoredObjectResult {
  fileId: string;
  backend: StorageBackend;
  storageKey: string;
  size: number;
  sha256: string;
  storedAt: string;
}

export const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.csv',
  '.txt',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

export function sanitizeStorageFileName(input: string): string {
  const base = path.basename(String(input || 'document')).replace(/[\r\n\t\0]/g, '');
  const cleaned = base.replace(/[^a-zA-Z0-9._\u0600-\u06FF -]/g, '_').trim();
  return (cleaned || 'document').slice(0, 140);
}

export function resolveStorageConfig(
  env: Record<string, string | undefined>,
  fallbackLocalDir: string
): StorageConfig {
  const rawBackend = String(env.STORAGE_BACKEND || 'local').trim().toLowerCase();
  const backend: StorageBackend = rawBackend === 's3' ? 's3' : 'local';

  const localUploadDir = env.UPLOAD_DIR?.trim()
    ? path.resolve(env.UPLOAD_DIR.trim())
    : env.STORAGE_DIR?.trim()
      ? path.resolve(env.STORAGE_DIR.trim(), 'uploads')
      : path.resolve(fallbackLocalDir);

  const parsedMax = Number(env.MAX_UPLOAD_BYTES);
  const maxUploadBytes =
    Number.isFinite(parsedMax) && parsedMax > 0 ? Math.floor(parsedMax) : 10 * 1024 * 1024;

  const s3: S3StorageConfig = {
    endpoint: String(env.S3_ENDPOINT || '').trim(),
    bucket: String(env.S3_BUCKET || '').trim(),
    region: String(env.S3_REGION || 'us-east-1').trim(),
    accessKeyId: String(env.S3_ACCESS_KEY_ID || '').trim(),
    secretAccessKey: String(env.S3_SECRET_ACCESS_KEY || '').trim(),
    prefix: String(env.S3_PREFIX || 'etc-uploads/')
      .trim()
      .replace(/^\/+/, ''),
  };

  const s3Configured = Boolean(
    s3.endpoint && s3.bucket && s3.accessKeyId && s3.secretAccessKey
  );

  return {
    backend,
    localUploadDir,
    maxUploadBytes,
    s3,
    s3Configured,
  };
}

export function validateUploadCandidate(
  fileName: string,
  sizeBytes: number,
  maxBytes: number
): { ok: true; ext: string; safeName: string } | { ok: false; error: string } {
  const safeName = sanitizeStorageFileName(fileName);
  const ext = path.extname(safeName).toLowerCase();
  if (!ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      error: `Unsupported file extension "${ext || 'none'}".`,
    };
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return { ok: false, error: 'File payload is empty.' };
  }
  if (sizeBytes > maxBytes) {
    return {
      ok: false,
      error: `File exceeds maximum allowed size (${maxBytes} bytes).`,
    };
  }
  return { ok: true, ext, safeName };
}

export function resolveSafeLocalObjectPath(baseDir: string, storageKey: string): string | null {
  const resolvedBase = path.resolve(baseDir);
  const candidate = path.resolve(resolvedBase, path.basename(storageKey));
  if (!candidate.startsWith(resolvedBase + path.sep)) {
    return null;
  }
  return candidate;
}

export function signObjectDownloadUrl(
  baseUrl: string,
  fileId: string,
  secret: string,
  ttlHours = 72,
  nowMs = Date.now()
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const expires = Math.floor(nowMs / 1000) + Math.max(1, ttlHours) * 3600;
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${fileId}:${expires}`)
    .digest('hex');
  return `${cleanBase}/api/files/${encodeURIComponent(fileId)}?expires=${expires}&sig=${sig}`;
}

export function verifyObjectDownloadToken(
  fileId: string,
  expires: string,
  sig: string,
  secret: string,
  nowMs = Date.now()
): boolean {
  const expNum = Number(expires);
  if (!Number.isFinite(expNum) || expNum <= Math.floor(nowMs / 1000)) {
    return false;
  }
  if (!/^[a-f0-9]{64}$/i.test(sig)) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${fileId}:${expNum}`)
    .digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(sig, 'hex'));
}

export function storeObjectLocally(
  baseDir: string,
  fileId: string,
  originalName: string,
  buffer: Buffer,
  maxBytes: number
): StoredObjectResult {
  const validation = validateUploadCandidate(originalName, buffer.byteLength, maxBytes);
  if (!validation.ok) {
    throw new Error(validation.error);
  }
  const storageKey = `${fileId}${validation.ext}`;
  const target = resolveSafeLocalObjectPath(baseDir, storageKey);
  if (!target) {
    throw new Error('Invalid storage path.');
  }
  fs.mkdirSync(path.resolve(baseDir), { recursive: true, mode: 0o700 });
  fs.writeFileSync(target, buffer, { mode: 0o600 });
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  return {
    fileId,
    backend: 'local',
    storageKey,
    size: buffer.byteLength,
    sha256,
    storedAt: new Date().toISOString(),
  };
}

export function getStorageHealthSummary(config: StorageConfig): {
  backend: StorageBackend;
  s3Configured: boolean;
  localUploadDirConfigured: boolean;
} {
  return {
    backend: config.backend,
    s3Configured: config.s3Configured,
    localUploadDirConfigured: Boolean(config.localUploadDir),
  };
}
