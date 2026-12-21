import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { validateOwnerPassword } from '../src/utils/passwordPolicy.ts';

export const OWNER_USERNAME = 'moezat11';
export const REQUEST_MANAGER_USERNAME = 'etc.requests'; // Permanently revoked legacy secondary username
export const OWNER_DISPLAY_NAME = 'Mohamed Abdel Ghany';

export type InternalAccountRole = 'WEBSITE_OWNER';

const OWNER_SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };
const DUMMY_PASSWORD_HASH = hashPasswordScrypt(crypto.randomBytes(24).toString('hex'));

export interface StoredAccountRecord {
  username: string;
  displayName: string;
  role: string;
  passwordHash: string; // scrypt$<saltHex>$<hashHex>
  active: boolean;
  revokedAt?: string;
  mfaEnabled: boolean;
  mfaSecretBase32?: string;
  tokenVersion: number;
  createdAt: string;
  updatedAt: string;
}

interface StoredAuthFile {
  username?: string;
  passwordHash?: string;
  mfaEnabled?: boolean;
  mfaSecretBase32?: string;
  claimedAt?: string;
  accounts?: Record<string, StoredAccountRecord | undefined>;
}

export interface OwnerTokenPayload {
  jti?: string;
  sub: string;
  displayName: string;
  role: 'owner';
  accountRole: InternalAccountRole;
  provider: 'owner_password';
  tokenVersion: number;
  iat: number;
  exp: number;
}

export interface AccountSummary {
  username: string;
  displayName: string;
  role: 'WEBSITE_OWNER' | 'REVOKED_SECONDARY';
  configured: boolean;
  active: boolean;
  mfaEnabled: boolean;
  source: 'env' | 'claimed' | 'revoked' | 'unconfigured';
  updatedAt?: string;
  revokedAt?: string;
}

let dataDir = path.resolve(process.cwd(), '.private_data');
let sessionSecret = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const revokedTokens = new Map<string, number>();

function pruneRevokedTokens(nowMs: number = Date.now()): void {
  for (const [id, exp] of revokedTokens.entries()) {
    if (nowMs > exp) revokedTokens.delete(id);
  }
}

export function configureOwnerAuth(opts: { dataDir?: string; sessionSecret?: string }) {
  if (opts.dataDir) dataDir = path.resolve(opts.dataDir);
  if (opts.sessionSecret && opts.sessionSecret.trim().length >= 16) {
    sessionSecret = opts.sessionSecret.trim();
  }
  // Automatically revoke any legacy secondary account on startup/reconfigure
  revokeLegacySecondaryAccounts();
}

function getAuthFilePath(): string {
  return path.join(dataDir, 'owner_auth.json');
}

export function normalizeUsername(raw: string): string {
  return String(raw || '').trim().toLowerCase();
}

export function validateStrongPassword(password: string): { ok: boolean; error?: string; code?: string } {
  return validateOwnerPassword(password);
}

export function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  if (typeof password !== 'string' || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/**
 * Computes progressive backoff delay (ms) after consecutive failed login attempts.
 * First failure: 0ms, 2nd: 500ms, 3rd: 1000ms, 4th: 2000ms, 5th+: 4000ms (capped at 5000ms).
 */
export function computeProgressiveDelayMs(failedAttempts: number): number {
  if (!Number.isFinite(failedAttempts) || failedAttempts <= 1) return 0;
  const raw = 500 * Math.pow(2, failedAttempts - 2);
  return Math.min(5000, raw);
}

function readAuthFile(): StoredAuthFile {
  try {
    const fp = getAuthFilePath();
    if (!fs.existsSync(fp)) return { accounts: {} };
    const raw = JSON.parse(fs.readFileSync(fp, 'utf8')) as StoredAuthFile;
    const accounts: Record<string, StoredAccountRecord | undefined> = {};

    if (raw.accounts && typeof raw.accounts === 'object') {
      const ownerRec = raw.accounts[OWNER_USERNAME];
      if (ownerRec && ownerRec.username === OWNER_USERNAME) {
        accounts[OWNER_USERNAME] = {
          ...ownerRec,
          role: 'WEBSITE_OWNER',
          displayName: ownerRec.displayName || OWNER_DISPLAY_NAME,
          active: true,
          tokenVersion: typeof ownerRec.tokenVersion === 'number' ? ownerRec.tokenVersion : 1,
        };
      }
      // Preserve any legacy secondary account metadata ONLY as permanently revoked/inactive
      for (const [k, rec] of Object.entries(raw.accounts)) {
        if (k === OWNER_USERNAME || !rec) continue;
        accounts[k] = {
          ...rec,
          active: false,
          mfaEnabled: false,
          mfaSecretBase32: undefined,
          revokedAt: rec.revokedAt || new Date().toISOString(),
          tokenVersion: typeof rec.tokenVersion === 'number' ? rec.tokenVersion : 1,
        };
      }
    }

    // Migrate legacy single-owner file layout transparently without changing password hash
    if (!accounts[OWNER_USERNAME] && raw.username === OWNER_USERNAME && typeof raw.passwordHash === 'string') {
      const ts = raw.claimedAt || new Date().toISOString();
      accounts[OWNER_USERNAME] = {
        username: OWNER_USERNAME,
        displayName: OWNER_DISPLAY_NAME,
        role: 'WEBSITE_OWNER',
        passwordHash: raw.passwordHash,
        active: true,
        mfaEnabled: Boolean(raw.mfaEnabled && raw.mfaSecretBase32),
        mfaSecretBase32: raw.mfaSecretBase32,
        tokenVersion: 1,
        createdAt: ts,
        updatedAt: ts,
      };
    }

    return { accounts };
  } catch {
    return { accounts: {} };
  }
}

function writeAuthFile(file: StoredAuthFile): void {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  }
  const cleanAccounts: Record<string, StoredAccountRecord> = {};
  if (file.accounts?.[OWNER_USERNAME]) {
    cleanAccounts[OWNER_USERNAME] = file.accounts[OWNER_USERNAME]!;
  }
  // Keep secondary entries strictly revoked/inactive without usable password hashes
  for (const [k, rec] of Object.entries(file.accounts || {})) {
    if (k === OWNER_USERNAME || !rec) continue;
    cleanAccounts[k] = {
      ...rec,
      passwordHash: '',
      active: false,
      mfaEnabled: false,
      mfaSecretBase32: undefined,
      revokedAt: rec.revokedAt || new Date().toISOString(),
    };
  }
  const fp = getAuthFilePath();
  const tmp = `${fp}.tmp.${process.pid}.${crypto.randomBytes(4).toString('hex')}`;
  fs.writeFileSync(tmp, JSON.stringify({ accounts: cleanAccounts }, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmp, fp);
}

/**
 * Revokes and disables etc.requests (and any non-owner legacy entry) immediately,
 * bumping tokenVersion and clearing password/MFA secrets while preserving owner credentials.
 */
export function revokeLegacySecondaryAccounts(): boolean {
  const fp = getAuthFilePath();
  if (!fs.existsSync(fp)) return false;
  try {
    const raw = JSON.parse(fs.readFileSync(fp, 'utf8')) as StoredAuthFile;
    if (!raw.accounts || typeof raw.accounts !== 'object') return false;
    let changed = false;
    const now = new Date().toISOString();
    const nextAccounts: Record<string, StoredAccountRecord> = {};

    for (const [k, rec] of Object.entries(raw.accounts)) {
      if (!rec) continue;
      if (k === OWNER_USERNAME) {
        nextAccounts[OWNER_USERNAME] = rec;
      } else {
        const needsRevoke =
          rec.active !== false ||
          Boolean(rec.passwordHash) ||
          rec.mfaEnabled ||
          Boolean(rec.mfaSecretBase32) ||
          !rec.revokedAt;
        if (needsRevoke) {
          changed = true;
          nextAccounts[k] = {
            ...rec,
            passwordHash: '',
            active: false,
            mfaEnabled: false,
            mfaSecretBase32: undefined,
            revokedAt: rec.revokedAt || now,
            tokenVersion: (typeof rec.tokenVersion === 'number' ? rec.tokenVersion : 1) + 1,
            updatedAt: now,
          };
        } else {
          nextAccounts[k] = rec;
        }
      }
    }

    if (changed) {
      writeAuthFile({ accounts: nextAccounts });
    }
    return changed;
  } catch {
    return false;
  }
}

export function getEffectiveOwnerAuth(): {
  username: string;
  displayName: string;
  role: InternalAccountRole;
  source: 'env' | 'claimed' | 'unconfigured';
  passwordHash: string | null;
  active: boolean;
  mfaEnabled: boolean;
  mfaSecretBase32?: string;
  tokenVersion: number;
  updatedAt?: string;
} {
  const file = readAuthFile();
  const rec = file.accounts?.[OWNER_USERNAME] || null;
  const envHash = process.env.ETC_OWNER_PASSWORD_HASH?.trim();

  if (envHash && envHash.startsWith('scrypt$')) {
    return {
      username: OWNER_USERNAME,
      displayName: rec?.displayName || OWNER_DISPLAY_NAME,
      role: 'WEBSITE_OWNER',
      source: 'env',
      passwordHash: envHash,
      active: true,
      mfaEnabled: Boolean(rec?.mfaEnabled && rec?.mfaSecretBase32),
      mfaSecretBase32: rec?.mfaSecretBase32,
      tokenVersion: rec?.tokenVersion || 1,
      updatedAt: rec?.updatedAt,
    };
  }

  if (rec && rec.passwordHash) {
    return {
      username: OWNER_USERNAME,
      displayName: rec.displayName || OWNER_DISPLAY_NAME,
      role: 'WEBSITE_OWNER',
      source: 'claimed',
      passwordHash: rec.passwordHash,
      active: true,
      mfaEnabled: Boolean(rec.mfaEnabled && rec.mfaSecretBase32),
      mfaSecretBase32: rec.mfaSecretBase32,
      tokenVersion: rec.tokenVersion || 1,
      updatedAt: rec.updatedAt,
    };
  }

  return {
    username: OWNER_USERNAME,
    displayName: OWNER_DISPLAY_NAME,
    role: 'WEBSITE_OWNER',
    source: 'unconfigured',
    passwordHash: null,
    active: false,
    mfaEnabled: false,
    tokenVersion: 1,
  };
}

export function getEffectiveAccountAuth(usernameRaw: string) {
  if (normalizeUsername(usernameRaw) !== OWNER_USERNAME) return null;
  return getEffectiveOwnerAuth();
}

export function listInternalAccountSummaries(): AccountSummary[] {
  const owner = getEffectiveOwnerAuth();
  const summaries: AccountSummary[] = [
    {
      username: owner.username,
      displayName: owner.displayName,
      role: 'WEBSITE_OWNER',
      configured: owner.source !== 'unconfigured',
      active: owner.active,
      mfaEnabled: owner.mfaEnabled,
      source: owner.source,
      updatedAt: owner.updatedAt,
    },
  ];
  const file = readAuthFile();
  const revoked = file.accounts?.[REQUEST_MANAGER_USERNAME];
  if (revoked) {
    summaries.push({
      username: REQUEST_MANAGER_USERNAME,
      displayName: revoked.displayName || 'ETC Requests Manager (Revoked)',
      role: 'REVOKED_SECONDARY',
      configured: false,
      active: false,
      mfaEnabled: false,
      source: 'revoked',
      updatedAt: revoked.updatedAt,
      revokedAt: revoked.revokedAt,
    });
  }
  return summaries;
}

export function claimInitialOwnerPassword(username: string, password: string): {
  ok: boolean;
  error?: string;
} {
  const eff = getEffectiveOwnerAuth();
  if (eff.source !== 'unconfigured') {
    return { ok: false, error: 'Owner account has already been configured.' };
  }
  if (normalizeUsername(username) !== OWNER_USERNAME) {
    // Generic message to prevent leaking the expected owner username
    return { ok: false, error: 'Invalid setup credentials.' };
  }
  const strength = validateStrongPassword(password);
  if (!strength.ok) return strength;

  const now = new Date().toISOString();
  const file = readAuthFile();
  file.accounts = file.accounts || {};
  file.accounts[OWNER_USERNAME] = {
    username: OWNER_USERNAME,
    displayName: OWNER_DISPLAY_NAME,
    role: 'WEBSITE_OWNER',
    passwordHash: hashPasswordScrypt(password),
    active: true,
    mfaEnabled: false,
    tokenVersion: 1,
    createdAt: now,
    updatedAt: now,
  };
  writeAuthFile(file);
  return { ok: true };
}

export function changeAccountPassword(opts: {
  username: string;
  currentPassword: string;
  newPassword: string;
}): { ok: boolean; error?: string; newTokenVersion?: number } {
  if (normalizeUsername(opts.username) !== OWNER_USERNAME) {
    return { ok: false, error: 'Unauthorized account.' };
  }
  const eff = getEffectiveOwnerAuth();
  if (!eff.passwordHash) {
    return { ok: false, error: 'Owner account is not configured.' };
  }
  if (eff.source === 'env') {
    return {
      ok: false,
      error: 'Owner password is managed by server environment variable ETC_OWNER_PASSWORD_HASH.',
    };
  }
  if (!verifyPasswordScrypt(opts.currentPassword, eff.passwordHash)) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  const strength = validateStrongPassword(opts.newPassword);
  if (!strength.ok) return strength;

  if (verifyPasswordScrypt(opts.newPassword, eff.passwordHash)) {
    return { ok: false, error: 'New password must be different from your current password.' };
  }

  const now = new Date().toISOString();
  const file = readAuthFile();
  file.accounts = file.accounts || {};
  const existing = file.accounts[OWNER_USERNAME];
  const nextVersion = (existing?.tokenVersion || 1) + 1;
  file.accounts[OWNER_USERNAME] = {
    username: OWNER_USERNAME,
    displayName: eff.displayName,
    role: 'WEBSITE_OWNER',
    passwordHash: hashPasswordScrypt(opts.newPassword),
    active: true,
    mfaEnabled: existing?.mfaEnabled || false,
    mfaSecretBase32: existing?.mfaSecretBase32,
    tokenVersion: nextVersion,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  writeAuthFile(file);
  return { ok: true, newTokenVersion: nextVersion };
}

/**
 * Verifies strictly the single authorized owner account (`moezat11`).
 * Always performs an scrypt verification even for unknown/revoked usernames
 * and returns a generic error message to prevent username enumeration.
 */
export function verifyAccountCredentials(opts: {
  username: string;
  password: string;
}): { ok: boolean; error?: string; account?: ReturnType<typeof getEffectiveOwnerAuth> } {
  const username = normalizeUsername(opts.username);
  const eff = getEffectiveOwnerAuth();
  if (username !== OWNER_USERNAME || eff.source === 'unconfigured' || !eff.passwordHash || !eff.active) {
    // Perform dummy scrypt check to equalize timing against valid owner checks
    verifyPasswordScrypt(opts.password || '', DUMMY_PASSWORD_HASH);
    return { ok: false, error: 'Invalid username or password.' };
  }
  if (!verifyPasswordScrypt(opts.password, eff.passwordHash)) {
    return { ok: false, error: 'Invalid username or password.' };
  }
  return { ok: true, account: eff };
}

export function signOwnerToken(nowMs: number = Date.now()): {
  token: string;
  expiresAt: string;
  payload: OwnerTokenPayload;
} {
  const eff = getEffectiveOwnerAuth();
  const payload: OwnerTokenPayload = {
    jti: crypto.randomBytes(16).toString('hex'),
    sub: OWNER_USERNAME,
    displayName: eff.displayName,
    role: 'owner',
    accountRole: 'WEBSITE_OWNER',
    provider: 'owner_password',
    tokenVersion: eff.tokenVersion,
    iat: nowMs,
    exp: nowMs + OWNER_SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', sessionSecret).update(encoded).digest('base64url');
  return {
    token: `${encoded}.${sig}`,
    expiresAt: new Date(payload.exp).toISOString(),
    payload,
  };
}

export function signAccountToken(usernameRaw: string, nowMs: number = Date.now()) {
  if (normalizeUsername(usernameRaw) !== OWNER_USERNAME) {
    throw new Error('Only the authorized Website Owner account may receive session tokens.');
  }
  return signOwnerToken(nowMs);
}

export function verifyOwnerToken(token: string, nowMs: number = Date.now()): OwnerTokenPayload | null {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', sessionSecret).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as OwnerTokenPayload;
    if (
      payload.sub !== OWNER_USERNAME ||
      payload.accountRole !== 'WEBSITE_OWNER' ||
      payload.role !== 'owner' ||
      payload.provider !== 'owner_password' ||
      typeof payload.exp !== 'number' ||
      nowMs > payload.exp
    ) {
      return null;
    }
    const eff = getEffectiveOwnerAuth();
    if (eff.source === 'unconfigured' || !eff.active) {
      return null;
    }
    if (eff.tokenVersion !== payload.tokenVersion) {
      return null;
    }
    pruneRevokedTokens(nowMs);
    if (payload.jti && revokedTokens.has(payload.jti)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

/**
 * Immediately invalidates a single signed owner token on logout so it can no
 * longer be reused before its TTL expires.
 */
export function revokeOwnerToken(token: string | null | undefined, nowMs: number = Date.now()): boolean {
  if (!token) return false;
  const payload = verifyOwnerToken(token, nowMs);
  if (!payload) return false;
  const key = payload.jti || crypto.createHash('sha256').update(token).digest('hex');
  revokedTokens.set(key, payload.exp);
  pruneRevokedTokens(nowMs);
  return true;
}

/**
 * Checks whether a cryptographically signed session token belongs to a revoked
 * non-owner account (such as a previously issued `etc.requests` token) so the
 * server can return 403 Forbidden and record an audit event.
 */
export function inspectRevokedSecondaryToken(token: string, nowMs: number = Date.now()): { username: string } | null {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', sessionSecret).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
      provider?: string;
    };
    if (
      payload.provider === 'owner_password' &&
      typeof payload.sub === 'string' &&
      payload.sub !== OWNER_USERNAME &&
      typeof payload.exp === 'number' &&
      nowMs <= payload.exp
    ) {
      return { username: payload.sub };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Revokes all active owner sessions immediately by incrementing tokenVersion.
 */
export function revokeAllOwnerSessions(): number | null {
  const file = readAuthFile();
  const existing = file.accounts?.[OWNER_USERNAME];
  if (!existing) return null;
  const nextVersion = (existing.tokenVersion || 1) + 1;
  file.accounts = file.accounts || {};
  file.accounts[OWNER_USERNAME] = {
    ...existing,
    tokenVersion: nextVersion,
    updatedAt: new Date().toISOString(),
  };
  writeAuthFile(file);
  return nextVersion;
}

// --- Pure Node RFC 6238 TOTP (SHA-1, 6 digits, 30s step, Base32 secret) ---
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function generateTotpSecretBase32(): string {
  const bytes = crypto.randomBytes(20);
  let bits = 0;
  let value = 0;
  let out = '';
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

function decodeBase32(input: string): Buffer {
  const clean = input.replace(/[\s=-]/g, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpCode(secretBase32: string, timestampMs: number = Date.now(), stepSeconds = 30): string {
  const counter = Math.floor(timestampMs / 1000 / stepSeconds);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter), 0);
  const key = decodeBase32(secretBase32);
  const hmac = crypto.createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const bin =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(bin % 1_000_000).padStart(6, '0');
}

export function verifyTotpCode(
  secretBase32: string,
  code: string,
  timestampMs: number = Date.now(),
  windowSteps = 1
): boolean {
  const normalized = String(code || '').replace(/\s+/g, '');
  if (!/^\d{6}$/.test(normalized)) return false;
  for (let delta = -windowSteps; delta <= windowSteps; delta++) {
    const expected = generateTotpCode(secretBase32, timestampMs + delta * 30_000);
    if (crypto.timingSafeEqual(Buffer.from(normalized), Buffer.from(expected))) {
      return true;
    }
  }
  return false;
}

export function savePendingMfaSecret(secretBase32: string): boolean {
  const file = readAuthFile();
  file.accounts = file.accounts || {};
  const existing = file.accounts[OWNER_USERNAME];
  const now = new Date().toISOString();

  if (!existing) {
    const envHash = process.env.ETC_OWNER_PASSWORD_HASH?.trim() || '';
    if (!envHash) return false;
    file.accounts[OWNER_USERNAME] = {
      username: OWNER_USERNAME,
      displayName: OWNER_DISPLAY_NAME,
      role: 'WEBSITE_OWNER',
      passwordHash: envHash,
      active: true,
      mfaEnabled: false,
      mfaSecretBase32: secretBase32,
      tokenVersion: 1,
      createdAt: now,
      updatedAt: now,
    };
  } else {
    file.accounts[OWNER_USERNAME] = {
      ...existing,
      mfaSecretBase32: secretBase32,
      mfaEnabled: false,
      updatedAt: now,
    };
  }
  writeAuthFile(file);
  return true;
}

export function enableOwnerMfa(code: string): { ok: boolean; error?: string } {
  const file = readAuthFile();
  const existing = file.accounts?.[OWNER_USERNAME];
  if (!existing?.mfaSecretBase32) {
    return { ok: false, error: 'Start MFA setup first to generate a secret.' };
  }
  if (!verifyTotpCode(existing.mfaSecretBase32, code)) {
    return { ok: false, error: 'Invalid 6-digit verification code.' };
  }
  file.accounts = file.accounts || {};
  file.accounts[OWNER_USERNAME] = {
    ...existing,
    mfaEnabled: true,
    updatedAt: new Date().toISOString(),
  };
  writeAuthFile(file);
  return { ok: true };
}
