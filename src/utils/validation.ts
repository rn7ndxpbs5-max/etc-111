import { z } from 'zod';

export const EXTENSION_CANONICAL_MIME: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};
export const ALLOWED_UPLOAD_EXTENSIONS = new Set(Object.keys(EXTENSION_CANONICAL_MIME));
export const ALLOWED_UPLOAD_MIMES = new Set(Object.values(EXTENSION_CANONICAL_MIME));
export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_RFP_ATTACHMENTS = 5;

export function inferCanonicalMimeType(fileName: string, rawMime?: string): string {
  const lowerName = fileName.toLowerCase();
  const dotIdx = lowerName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? lowerName.slice(dotIdx) : '';
  const cleaned = (rawMime || '').trim().toLowerCase();
  if (!cleaned || cleaned === 'application/octet-stream') {
    return EXTENSION_CANONICAL_MIME[ext] || cleaned;
  }
  return cleaned;
}

export const rfpStep1Schema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(100),
  lastName: z.string().trim().min(1, 'Last name is required').max(100),
  businessEmail: z.string().trim().email('Valid business email is required').max(254),
  phoneNumber: z.string().trim().max(40).optional().default(''),
  country: z.string().trim().min(1, 'Country is required').max(100),
  companyName: z.string().trim().min(1, 'Company name is required').max(180),
  jobTitle: z.string().trim().max(120).optional().default(''),
  industry: z.string().trim().max(120).optional().default(''),
  existingClient: z.boolean(),
});

export const rfpStep2Schema = z.object({
  serviceId: z.string().trim().min(1, 'Please select a service').max(128),
  serviceTitle: z.string().trim().min(1).max(200),
  projectDescription: z
    .string()
    .trim()
    .min(10, 'Please provide at least 10 characters describing your requirement')
    .max(4000),
  businessRequirements: z.string().trim().max(4000).optional().default(''),
  preferredContactMethod: z.enum(['email', 'phone', 'meeting']),
  expectedTimeline: z.string().trim().max(120).optional().default(''),
});

export const contactSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(160),
  email: z.string().trim().email('Valid email is required').max(254),
  company: z.string().trim().max(180).optional().default(''),
  phone: z.string().trim().max(40).optional().default(''),
  serviceTopic: z.string().trim().max(180).optional().default(''),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(3000),
  privacyAccepted: z.literal(true, {
    message: 'You must acknowledge the privacy policy',
  }),
});

export function validateUploadFile(file: { name: string; type: string; size: number }): {
  valid: boolean;
  error?: string;
} {
  const lowerName = file.name.toLowerCase();
  const dotIdx = lowerName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? lowerName.slice(dotIdx) : '';
  const canonical = EXTENSION_CANONICAL_MIME[ext];
  if (!ALLOWED_UPLOAD_EXTENSIONS.has(ext) || !canonical) {
    return { valid: false, error: 'Unsupported file format. Allowed: PDF, DOCX, XLSX, PNG, JPG.' };
  }
  const effectiveMime = inferCanonicalMimeType(file.name, file.type);
  if (!ALLOWED_UPLOAD_MIMES.has(effectiveMime) || effectiveMime !== canonical) {
    return { valid: false, error: 'File MIME type is not allowed.' };
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_SIZE_BYTES) {
    return { valid: false, error: 'File size must be between 1 byte and 10 MB.' };
  }
  return { valid: true };
}

export function generateReferenceId(prefix: 'RFP' | 'INQ' | 'CAR'): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const bytes = new Uint8Array(4);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 4; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  const code = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `ETC-${prefix}-${y}${m}${d}-${code}`;
}

export function generateIdempotencyKey(): string {
  const rand =
    typeof globalThis.crypto !== 'undefined' && globalThis.crypto.randomUUID
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  return `idem_${rand.replace(/[^a-zA-Z0-9_-]/g, '')}`.slice(0, 64);
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return !url.startsWith('//');
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}
