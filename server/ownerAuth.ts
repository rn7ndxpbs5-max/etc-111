import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const OWNER_USERNAME = 'moezat11';
export const REQUEST_MANAGER_USERNAME = 'etc.requests';
export const REQUEST_MANAGER_DISPLAY_NAME = 'ETC Requests Manager';
export const OWNER_DISPLAY_NAME = 'Website Owner';

export type InternalAccountRole = 'WEBSITE_OWNER' | 'REQUEST_MANAGER';

const ALLOWED_USERNAMES = new Set([OWNER_USERNAME, REQUEST_MANAGER_USERNAME]);
const OWNER_SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };

export interface StoredAccountRecord {
  username: string;
  displayName: string;
  role: InternalAccountRole;
  passwordHash: string; // scrypt$<saltHex>$<hashHex>
  active: boolean;
  mfaEnabled: boolean;
  mfaSecretBase32?: string;
  tokenVersion: number;
  createdAt: string;
  updatedAt: string;
}

// Backward-compatible file wrapper: preserves legacy owner_auth.json fields seamlessly
interface StoredAuthFile {
  // Legacy top-level fields (read/migrated automatically if present)
  username?: string;
  passwordHash?: string;
  mfaEnabled?: boolean;
  mfaSecretBase32?: string;
  claimedAt?: string;
  // Multi-account map (strictly at most 2 keys: moezat11, etc.requests)
  accounts?: Partial<Record<typeof OWNER_USERNAME | typeof REQUEST_MANAGER_USERNAME, StoredAccountRecord>>;
}

export interface OwnerTokenPayload {
  sub: string;
  displayName: string;
  role: 'owner' | 'request_manager';
  accountRole: InternalAccountRole;
  provider: 'owner_password';
  tokenVersion: number;
  iat: number;
  exp: number;
}

export interface AccountSummary {
  username: string;
  displayName: string;
  role: InternalAccountRole;
  configured: boolean;
  active: boolean;
  mfaEnabled: boolean;
  source: 'env' | 'claimed' | 'provisioned' | 'unconfigured';
  updatedAt?: string;
}

let dataDir = path.resolve(process.cwd(), '.private_data');
let sessionSecret = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

export function configureOwnerAuth(opts: { dataDir?: string; sessionSecret?: string }) {
  if (opts.dataDir) dataDir = path.resolve(opts.dataDir);
  if (opts.sessionSecret && opts.sessionSecret.trim().length >= 16) {
    sessionSecret = opts.sessionSecret.trim();
  }
}

function getAuthFilePath(): string {
  return path.join(dataDir, 'owner_auth.json');
}

export function normalizeUsername(raw: string): string {
  return String(raw || '').trim().toLowerCase();
}

export function validateStrongPassword(password: string): { ok: boolean; error?: string } {
  if (typeof password !== 'string' || password.length < 12) {
    return { ok: false, error: 'Password must be at least 12 characters long.' };
  }
  if (password.length > 128) {
    return { ok: false, error: 'Password must be 128 characters or fewer.' };
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password) || !/[^a-zA-Z0-9]/.test(password)) {
    return {
      ok: false,
      error: 'Password must include uppercase, lowercase, number, and symbol characters.',
    };
  }
  return { ok: true };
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

function readAuthFile(): StoredAuthFile {
  try {
    const fp = getAuthFilePath();
    if (!fs.existsSync(fp)) return { accounts: {} };
    const raw = JSON.parse(fs.readFileSync(fp, 'utf8')) as StoredAuthFile;
    const accounts: NonNullable<StoredAuthFile['accounts']> = {};

    if (raw.accounts && typeof raw.accounts === 'object') {
      const ownerRec = raw.accounts[OWNER_USERNAME];
      if (ownerRec && ownerRec.username === OWNER_USERNAME) {
        accounts[OWNER_USERNAME] = {
          ...ownerRec,
          role: 'WEBSITE_OWNER',
          displayName: ownerRec.displayName || OWNER_DISPLAY_NAME,
          active: ownerRec.active !== false,
          tokenVersion: typeof ownerRec.tokenVersion === 'number' ? ownerRec.tokenVersion : 1,
        };
      }
      const reqRec = raw.accounts[REQUEST_MANAGER_USERNAME];
      if (reqRec && reqRec.username === REQUEST_MANAGER_USERNAME) {
        accounts[REQUEST_MANAGER_USERNAME] = {
          ...reqRec,
          role: 'REQUEST_MANAGER',
          displayName: reqRec.displayName || REQUEST_MANAGER_DISPLAY_NAME,
          active: reqRec.active !== false,
          tokenVersion: typeof reqRec.tokenVersion === 'number' ? reqRec.tokenVersion : 1,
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
  const cleanAccounts: NonNullable<StoredAuthFile['accounts']> = {};
  if (file.accounts?.[OWNER_USERNAME]) {
    cleanAccounts[OWNER_USERNAME] = file.accounts[OWNER_USERNAME];
  }
  if (file.accounts?.[REQUEST_MANAGER_USERNAME]) {
    cleanAccounts[REQUEST_MANAGER_USERNAME] = file.accounts[REQUEST_MANAGER_USERNAME];
  }
  const fp = getAuthFilePath();
  const tmp = `${fp}.tmp.${process.pid}.${crypto.randomBytes(4).toString('hex')}`;
  fs.writeFileSync(tmp, JSON.stringify({ accounts: cleanAccounts }, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmp, fp);
}

export function loadStoredOwnerAuth(): StoredAccountRecord | null {
  return readAuthFile().accounts?.[OWNER_USERNAME] || null;
}

export function getEffectiveAccountAuth(usernameRaw: string): {
  username: string;
  displayName: string;
  role: InternalAccountRole;
  source: 'env' | 'claimed' | 'provisioned' | 'unconfigured';
  passwordHash: string | null;
  active: boolean;
  mfaEnabled: boolean;
  mfaSecretBase32?: string;
  tokenVersion: number;
  updatedAt?: string;
} | null {
  const username = normalizeUsername(usernameRaw);
  if (!ALLOWED_USERNAMES.has(username)) return null;

  const file = readAuthFile();
  const rec = file.accounts?.[username as typeof OWNER_USERNAME | typeof REQUEST_MANAGER_USERNAME] || null;

  if (username === OWNER_USERNAME) {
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
        active: true, // Owner account cannot be locked out by suspension toggle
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

  // Account 2: etc.requests (REQUEST_MANAGER) — owner-provisioned ONLY
  if (rec && rec.passwordHash) {
    return {
      username: REQUEST_MANAGER_USERNAME,
      displayName: rec.displayName || REQUEST_MANAGER_DISPLAY_NAME,
      role: 'REQUEST_MANAGER',
      source: 'provisioned',
      passwordHash: rec.passwordHash,
      active: rec.active !== false,
      mfaEnabled: Boolean(rec.mfaEnabled && rec.mfaSecretBase32),
      mfaSecretBase32: rec.mfaSecretBase32,
      tokenVersion: rec.tokenVersion || 1,
      updatedAt: rec.updatedAt,
    };
  }

  return {
    username: REQUEST_MANAGER_USERNAME,
    displayName: REQUEST_MANAGER_DISPLAY_NAME,
    role: 'REQUEST_MANAGER',
    source: 'unconfigured',
    passwordHash: null,
    active: false,
    mfaEnabled: false,
    tokenVersion: 1,
  };
}

/**
 * Env override (`ETC_OWNER_PASSWORD_HASH`) always takes precedence over a claimed local hash.
 * If neither is set, one-time owner provisioning is open until claimed once.
 */
export function getEffectiveOwnerAuth() {
  const owner = getEffectiveAccountAuth(OWNER_USERNAME)!;
  return {
    source: owner.source === 'env' ? 'env' : owner.source === 'claimed' ? 'claimed' : 'unconfigured',
    passwordHash: owner.passwordHash,
    mfaEnabled: owner.mfaEnabled,
    mfaSecretBase32: owner.mfaSecretBase32,
  } as const;
}

export function listInternalAccountSummaries(): AccountSummary[] {
  return [OWNER_USERNAME, REQUEST_MANAGER_USERNAME].map((u) => {
    const eff = getEffectiveAccountAuth(u)!;
    return {
      username: eff.username,
      displayName: eff.displayName,
      role: eff.role,
      configured: eff.source !== 'unconfigured',
      active: eff.active,
      mfaEnabled: eff.mfaEnabled,
      source: eff.source,
      updatedAt: eff.updatedAt,
    };
  });
}

export function claimInitialOwnerPassword(username: string, password: string): {
  ok: boolean;
  error?: string;
} {
  if (normalizeUsername(username) !== OWNER_USERNAME) {
    return { ok: false, error: 'Invalid owner username.' };
  }
  const eff = getEffectiveAccountAuth(OWNER_USERNAME)!;
  if (eff.source !== 'unconfigured') {
    return { ok: false, error: 'Owner account has already been configured.' };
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

/**
 * Owner-controlled provisioning/reset of the second account (`etc.requests`).
 * Never allows creating any username other than `etc.requests`.
 * Enforces a distinct password from `moezat11`.
 */
export function provisionOrResetRequestManager(opts: {
  password: string;
  active?: boolean;
  displayName?: string;
}): { ok: boolean; error?: string; account?: AccountSummary } {
  const strength = validateStrongPassword(opts.password);
  if (!strength.ok) return strength;

  // Enforce separate password from owner account
  const owner = getEffectiveAccountAuth(OWNER_USERNAME);
  if (owner?.passwordHash && verifyPasswordScrypt(opts.password, owner.passwordHash)) {
    return {
      ok: false,
      error: 'Request Manager password must be different from the Website Owner password.',
    };
  }

  const now = new Date().toISOString();
  const file = readAuthFile();
  file.accounts = file.accounts || {};
  const existing = file.accounts[REQUEST_MANAGER_USERNAME];
  file.accounts[REQUEST_MANAGER_USERNAME] = {
    username: REQUEST_MANAGER_USERNAME,
    displayName: (opts.displayName || existing?.displayName || REQUEST_MANAGER_DISPLAY_NAME).trim().slice(0, 80),
    role: 'REQUEST_MANAGER',
    passwordHash: hashPasswordScrypt(opts.password),
    active: opts.active !== undefined ? opts.active : existing ? existing.active : true,
    mfaEnabled: existing ? existing.mfaEnabled : false,
    mfaSecretBase32: existing?.mfaSecretBase32,
    tokenVersion: (existing?.tokenVersion || 0) + 1,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  writeAuthFile(file);

  const summary = listInternalAccountSummaries().find((a) => a.username === REQUEST_MANAGER_USERNAME)!;
  return { ok: true, account: summary };
}

export function setRequestManagerActive(active: boolean): {
  ok: boolean;
  error?: string;
  account?: AccountSummary;
} {
  const file = readAuthFile();
  const existing = file.accounts?.[REQUEST_MANAGER_USERNAME];
  if (!existing || !existing.passwordHash) {
    return { ok: false, error: 'The etc.requests account has not been provisioned yet.' };
  }
  file.accounts = file.accounts || {};
  file.accounts[REQUEST_MANAGER_USERNAME] = {
    ...existing,
    active,
    // Increment tokenVersion so suspended accounts lose access immediately
    tokenVersion: (existing.tokenVersion || 1) + 1,
    updatedAt: new Date().toISOString(),
  };
  writeAuthFile(file);
  const summary = listInternalAccountSummaries().find((a) => a.username === REQUEST_MANAGER_USERNAME)!;
  return { ok: true, account: summary };
}

export function changeAccountPassword(opts: {
  username: string;
  currentPassword: string;
  newPassword: string;
}): { ok: boolean; error?: string; newTokenVersion?: number } {
  const username = normalizeUsername(opts.username);
  if (!ALLOWED_USERNAMES.has(username)) {
    return { ok: false, error: 'Account not found.' };
  }
  const eff = getEffectiveAccountAuth(username);
  if (!eff || !eff.passwordHash) {
    return { ok: false, error: 'Account is not configured.' };
  }
  if (username === OWNER_USERNAME && eff.source === 'env') {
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

  // Enforce distinct passwords between the two accounts
  const otherUsername = username === OWNER_USERNAME ? REQUEST_MANAGER_USERNAME : OWNER_USERNAME;
  const other = getEffectiveAccountAuth(otherUsername);
  if (other?.passwordHash && verifyPasswordScrypt(opts.newPassword, other.passwordHash)) {
    return {
      ok: false,
      error: 'Both accounts must use separate, distinct passwords.',
    };
  }

  const now = new Date().toISOString();
  const file = readAuthFile();
  file.accounts = file.accounts || {};
  const existing = file.accounts[username as typeof OWNER_USERNAME | typeof REQUEST_MANAGER_USERNAME];
  const nextVersion = (existing?.tokenVersion || 1) + 1;
  file.accounts[username as typeof OWNER_USERNAME | typeof REQUEST_MANAGER_USERNAME] = {
    username,
    displayName: eff.displayName,
    role: eff.role,
    passwordHash: hashPasswordScrypt(opts.newPassword),
    active: username === OWNER_USERNAME ? true : existing?.active !== false,
    mfaEnabled: existing?.mfaEnabled || false,
    mfaSecretBase32: existing?.mfaSecretBase32,
    tokenVersion: nextVersion,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  writeAuthFile(file);
  return { ok: true, newTokenVersion: nextVersion };
}

export function verifyAccountCredentials(opts: {
  username: string;
  password: string;
}): { ok: boolean; error?: string; account?: NonNullable<ReturnType<typeof getEffectiveAccountAuth>> } {
  const username = normalizeUsername(opts.username);
  const eff = getEffectiveAccountAuth(username);
  if (!eff || eff.source === 'unconfigured' || !eff.passwordHash) {
    return { ok: false, error: 'Invalid username or password.' };
  }
  if (!eff.active) {
    return { ok: false, error: 'This account is currently disabled.' };
  }
  if (!verifyPasswordScrypt(opts.password, eff.passwordHash)) {
    return { ok: false, error: 'Invalid username or password.' };
  }
  return { ok: true, account: eff };
}

export function signAccountToken(
  usernameRaw: string,
  nowMs: number = Date.now()
): { token: string; expiresAt: string; payload: OwnerTokenPayload } {
  const eff = getEffectiveAccountAuth(usernameRaw);
  if (!eff) {
    throw new Error('Cannot issue token for unknown account.');
  }
  const payload: OwnerTokenPayload = {
    sub: eff.username,
    displayName: eff.displayName,
    role: eff.role === 'WEBSITE_OWNER' ? 'owner' : 'request_manager',
    accountRole: eff.role,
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

export function signOwnerToken(nowMs: number = Date.now()): { token: string; expiresAt: string } {
  const { token, expiresAt } = signAccountToken(OWNER_USERNAME, nowMs);
  return { token, expiresAt };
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
      !ALLOWED_USERNAMES.has(payload.sub) ||
      payload.provider !== 'owner_password' ||
      typeof payload.exp !== 'number' ||
      nowMs > payload.exp
    ) {
      return null;
    }
    const eff = getEffectiveAccountAuth(payload.sub);
    if (!eff || eff.source === 'unconfigured' || !eff.active) {
      return null;
    }
    // Check live role & tokenVersion so password resets / suspensions revoke prior sessions immediately
    if (eff.role !== payload.accountRole || eff.tokenVersion !== payload.tokenVersion) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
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

export function savePendingMfaSecretForAccount(usernameRaw: string, secretBase32: string): boolean {
  const username = normalizeUsername(usernameRaw);
  if (!ALLOWED_USERNAMES.has(username)) return false;
  const key = username as typeof OWNER_USERNAME | typeof REQUEST_MANAGER_USERNAME;
  const file = readAuthFile();
  file.accounts = file.accounts || {};
  const existing = file.accounts[key];
  const now = new Date().toISOString();

  if (!existing) {
    if (username !== OWNER_USERNAME) return false;
    const envHash = process.env.ETC_OWNER_PASSWORD_HASH?.trim() || '';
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
    file.accounts[key] = {
      ...existing,
      mfaSecretBase32: secretBase32,
      mfaEnabled: false,
      updatedAt: now,
    };
  }
  writeAuthFile(file);
  return true;
}

export function enableMfaForAccount(usernameRaw: string, code: string): { ok: boolean; error?: string } {
  const username = normalizeUsername(usernameRaw);
  if (!ALLOWED_USERNAMES.has(username)) {
    return { ok: false, error: 'Account not found.' };
  }
  const key = username as typeof OWNER_USERNAME | typeof REQUEST_MANAGER_USERNAME;
  const file = readAuthFile();
  const existing = file.accounts?.[key];
  if (!existing?.mfaSecretBase32) {
    return { ok: false, error: 'Start MFA setup first to generate a secret.' };
  }
  if (!verifyTotpCode(existing.mfaSecretBase32, code)) {
    return { ok: false, error: 'Invalid 6-digit verification code.' };
  }
  file.accounts = file.accounts || {};
  file.accounts[key] = {
    ...existing,
    mfaEnabled: true,
    updatedAt: new Date().toISOString(),
  };
  writeAuthFile(file);
  return { ok: true };
}

export function resetMfaForRequestManager(): { ok: boolean; error?: string } {
  const file = readAuthFile();
  const existing = file.accounts?.[REQUEST_MANAGER_USERNAME];
  if (!existing) return { ok: false, error: 'Account not found.' };
  file.accounts = file.accounts || {};
  file.accounts[REQUEST_MANAGER_USERNAME] = {
    ...existing,
    mfaEnabled: false,
    mfaSecretBase32: undefined,
    tokenVersion: (existing.tokenVersion || 1) + 1,
    updatedAt: new Date().toISOString(),
  };
  writeAuthFile(file);
  return { ok: true };
}

export function savePendingMfaSecret(secretBase32: string): void {
  savePendingMfaSecretForAccount(OWNER_USERNAME, secretBase32);
}

export function enableOwnerMfa(code: string): { ok: boolean; error?: string } {
  return enableMfaForAccount(OWNER_USERNAME, code);
}
