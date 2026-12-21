import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  changeAccountPassword,
  claimInitialOwnerPassword,
  computeProgressiveDelayMs,
  configureOwnerAuth,
  enableOwnerMfa,
  generateTotpCode,
  generateTotpSecretBase32,
  getEffectiveOwnerAuth,
  hashPasswordScrypt,
  inspectRevokedSecondaryToken,
  listInternalAccountSummaries,
  OWNER_USERNAME,
  REQUEST_MANAGER_USERNAME,
  revokeAllOwnerSessions,
  revokeLegacySecondaryAccounts,
  revokeOwnerToken,
  savePendingMfaSecret,
  signOwnerToken,
  validateStrongPassword,
  verifyAccountCredentials,
  verifyOwnerToken,
  verifyPasswordScrypt,
  verifyTotpCode,
} from './ownerAuth.ts';

function forgeLegacySecondaryToken(secret: string, nowMs: number): string {
  const payload = {
    sub: REQUEST_MANAGER_USERNAME,
    displayName: 'ETC Requests Manager',
    role: 'request_manager',
    accountRole: 'REQUEST_MANAGER',
    provider: 'owner_password',
    tokenVersion: 1,
    iat: nowMs,
    exp: nowMs + 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

test('validateStrongPassword enforces 12+ chars without mandatory uppercase/symbols and blocks predictable passwords', () => {
  assert.equal(validateStrongPassword('short').ok, false);
  assert.equal(validateStrongPassword('abc12345678').ok, false); // 11 chars
  assert.equal(validateStrongPassword('aaaaaaaaaaaa').ok, false);
  assert.equal(validateStrongPassword('abababababab').ok, false);
  assert.equal(validateStrongPassword('123456789012').ok, false);
  assert.equal(validateStrongPassword('abcdefghijkl').ok, false);
  assert.equal(validateStrongPassword('password123456').ok, false);
  assert.equal(validateStrongPassword('qwerty123456').ok, false);
  assert.equal(validateStrongPassword('samplepass2026').ok, true); // lowercase + digits, 14 chars
  assert.equal(validateStrongPassword('cairo9842advisory').ok, true); // lowercase + digits, no uppercase/symbol
  assert.equal(validateStrongPassword('StrongPass!2026').ok, true);
  // Preserves exact characters without silent trimming
  const hash = hashPasswordScrypt(' keepexact2026 ');
  assert.equal(verifyPasswordScrypt(' keepexact2026 ', hash), true);
  assert.equal(verifyPasswordScrypt('keepexact2026', hash), false);
});

test('scrypt password hashing verifies accurately and rejects wrong password', () => {
  const hash = hashPasswordScrypt('StrongPass!2026');
  assert.ok(hash.startsWith('scrypt$'));
  assert.equal(verifyPasswordScrypt('StrongPass!2026', hash), true);
  assert.equal(verifyPasswordScrypt('WrongPass!2026', hash), false);
});

test('computeProgressiveDelayMs scales cleanly and caps at 5 seconds', () => {
  assert.equal(computeProgressiveDelayMs(0), 0);
  assert.equal(computeProgressiveDelayMs(1), 0);
  assert.equal(computeProgressiveDelayMs(2), 500);
  assert.equal(computeProgressiveDelayMs(3), 1000);
  assert.equal(computeProgressiveDelayMs(4), 2000);
  assert.equal(computeProgressiveDelayMs(5), 4000);
  assert.equal(computeProgressiveDelayMs(10), 5000);
});

test('strict owner-only auth enforces single moezat11 account, generic errors, revocation, and MFA', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'etc-owner-auth-test-'));
  const secret = 'unit-test-secret-key-at-least-32-chars';
  const prevEnv = process.env.ETC_OWNER_PASSWORD_HASH;
  delete process.env.ETC_OWNER_PASSWORD_HASH;
  try {
    configureOwnerAuth({ dataDir: tmpDir, sessionSecret: secret });
    assert.equal(getEffectiveOwnerAuth().source, 'unconfigured');

    // Only moezat11 may claim initial owner setup
    assert.equal(claimInitialOwnerPassword('wronguser', 'OwnerPass!2026').ok, false);
    assert.equal(claimInitialOwnerPassword(REQUEST_MANAGER_USERNAME, 'OwnerPass!2026').ok, false);
    assert.equal(claimInitialOwnerPassword(OWNER_USERNAME, 'weak').ok, false);

    const claim1 = claimInitialOwnerPassword(OWNER_USERNAME, 'OwnerPass!2026');
    assert.equal(claim1.ok, true);
    assert.equal(getEffectiveOwnerAuth().source, 'claimed');

    // Second claim MUST fail
    assert.equal(claimInitialOwnerPassword(OWNER_USERNAME, 'AnotherPass!2026').ok, false);

    // Only owner is active
    const summaries = listInternalAccountSummaries();
    assert.equal(summaries.length, 1);
    assert.equal(summaries[0].username, OWNER_USERNAME);
    assert.equal(summaries[0].role, 'WEBSITE_OWNER');

    // Unknown username, revoked username, and wrong password return identical generic error
    const unknownRes = verifyAccountCredentials({ username: 'unknown_user', password: 'OwnerPass!2026' });
    const legacyRes = verifyAccountCredentials({ username: REQUEST_MANAGER_USERNAME, password: 'OwnerPass!2026' });
    const wrongPwRes = verifyAccountCredentials({ username: OWNER_USERNAME, password: 'WrongPass!2026' });
    assert.equal(unknownRes.ok, false);
    assert.equal(legacyRes.ok, false);
    assert.equal(wrongPwRes.ok, false);
    assert.equal(unknownRes.error, 'Invalid username or password.');
    assert.equal(legacyRes.error, unknownRes.error);
    assert.equal(wrongPwRes.error, unknownRes.error);

    // Owner login succeeds
    const ownerLogin = verifyAccountCredentials({ username: OWNER_USERNAME, password: 'OwnerPass!2026' });
    assert.equal(ownerLogin.ok, true);
    assert.equal(ownerLogin.account?.role, 'WEBSITE_OWNER');

    // Token signing & tamper/expiry verification
    const now = 1_700_000_000_000;
    const { token: ownerToken } = signOwnerToken(now);
    const verifiedOwner = verifyOwnerToken(ownerToken, now + 10_000);
    assert.equal(verifiedOwner?.sub, OWNER_USERNAME);
    assert.equal(verifiedOwner?.role, 'owner');
    assert.equal(verifyOwnerToken(`${ownerToken}tampered`, now + 10_000), null);
    assert.equal(verifyOwnerToken(ownerToken, now + 3 * 60 * 60 * 1000), null);

    // Single-token logout revocation invalidates only that token immediately
    const { token: logoutToken } = signOwnerToken(now);
    assert.equal(verifyOwnerToken(logoutToken, now + 5_000)?.sub, OWNER_USERNAME);
    assert.equal(revokeOwnerToken(logoutToken, now + 5_000), true);
    assert.equal(verifyOwnerToken(logoutToken, now + 5_000), null);
    assert.equal(verifyOwnerToken(ownerToken, now + 10_000)?.sub, OWNER_USERNAME);

    // Revoking all owner sessions immediately invalidates previous owner token
    const nextTv = revokeAllOwnerSessions();
    assert.ok(nextTv && nextTv >= 2);
    assert.equal(verifyOwnerToken(ownerToken, now + 10_000), null);
    const { token: freshOwnerToken } = signOwnerToken(now);
    assert.equal(verifyOwnerToken(freshOwnerToken, now + 10_000)?.sub, OWNER_USERNAME);

    // Password change revokes freshOwnerToken and enforces current password
    assert.equal(
      changeAccountPassword({
        username: REQUEST_MANAGER_USERNAME,
        currentPassword: 'OwnerPass!2026',
        newPassword: 'ManagerNew$2027',
      }).ok,
      false
    );
    assert.equal(
      changeAccountPassword({
        username: OWNER_USERNAME,
        currentPassword: 'WrongCurrent!2026',
        newPassword: 'OwnerNew$2027',
      }).ok,
      false
    );
    assert.equal(
      changeAccountPassword({
        username: OWNER_USERNAME,
        currentPassword: 'OwnerPass!2026',
        newPassword: 'OwnerNew$2027',
      }).ok,
      true
    );
    assert.equal(verifyOwnerToken(freshOwnerToken, now + 10_000), null);

    // Owner TOTP MFA round-trip
    const ownerSecret = generateTotpSecretBase32();
    savePendingMfaSecret(ownerSecret);
    assert.equal(enableOwnerMfa('000000').ok, false);
    const validOwnerCode = generateTotpCode(ownerSecret, Date.now());
    assert.equal(verifyTotpCode(ownerSecret, validOwnerCode), true);
    assert.equal(enableOwnerMfa(validOwnerCode).ok, true);
    assert.equal(getEffectiveOwnerAuth().mfaEnabled, true);
  } finally {
    if (prevEnv !== undefined) process.env.ETC_OWNER_PASSWORD_HASH = prevEnv;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('revokeLegacySecondaryAccounts strips etc.requests secrets, bumps tokenVersion, and flags legacy tokens', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'etc-owner-revoke-test-'));
  const secret = 'unit-test-secret-key-at-least-32-chars';
  const prevEnv = process.env.ETC_OWNER_PASSWORD_HASH;
  delete process.env.ETC_OWNER_PASSWORD_HASH;
  try {
    const ownerHash = hashPasswordScrypt('OwnerLegacy!2026');
    const managerHash = hashPasswordScrypt('ManagerLegacy#2026');
    fs.writeFileSync(
      path.join(tmpDir, 'owner_auth.json'),
      JSON.stringify({
        schemaVersion: 2,
        accounts: {
          [OWNER_USERNAME]: {
            username: OWNER_USERNAME,
            displayName: 'Mohamed Abdel Ghany',
            role: 'WEBSITE_OWNER',
            passwordHash: ownerHash,
            active: true,
            tokenVersion: 3,
            mfaEnabled: false,
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
          [REQUEST_MANAGER_USERNAME]: {
            username: REQUEST_MANAGER_USERNAME,
            displayName: 'ETC Requests Manager',
            role: 'REQUEST_MANAGER',
            passwordHash: managerHash,
            active: true,
            tokenVersion: 1,
            mfaEnabled: true,
            mfaSecretBase32: 'JBSWY3DPEHPK3PXP',
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
        },
      }),
      'utf8'
    );

    configureOwnerAuth({ dataDir: tmpDir, sessionSecret: secret });
    assert.equal(revokeLegacySecondaryAccounts(), false); // Already revoked automatically on configure

    // Owner remains intact
    const ownerRes = verifyAccountCredentials({ username: OWNER_USERNAME, password: 'OwnerLegacy!2026' });
    assert.equal(ownerRes.ok, true);
    assert.equal(ownerRes.account?.tokenVersion, 3);

    // etc.requests credentials and secrets are completely wiped and rejected
    const mgrRes = verifyAccountCredentials({ username: REQUEST_MANAGER_USERNAME, password: 'ManagerLegacy#2026' });
    assert.equal(mgrRes.ok, false);
    assert.equal(mgrRes.error, 'Invalid username or password.');

    const rawStore = JSON.parse(fs.readFileSync(path.join(tmpDir, 'owner_auth.json'), 'utf8'));
    const revokedRecord = rawStore.accounts[REQUEST_MANAGER_USERNAME];
    assert.equal(revokedRecord.active, false);
    assert.equal(revokedRecord.passwordHash, '');
    assert.equal(revokedRecord.mfaSecretBase32, undefined);
    assert.equal(revokedRecord.mfaEnabled, false);
    assert.ok(revokedRecord.tokenVersion >= 2);
    assert.ok(revokedRecord.revokedAt);

    // Summary surfaces etc.requests strictly as REVOKED_SECONDARY
    const summaries = listInternalAccountSummaries();
    assert.equal(summaries.length, 2);
    assert.equal(summaries[1].username, REQUEST_MANAGER_USERNAME);
    assert.equal(summaries[1].role, 'REVOKED_SECONDARY');
    assert.equal(summaries[1].active, false);

    // Signed legacy secondary token is NEVER accepted as valid admin, and is detected as revoked for 403 logging
    const now = 1_700_000_000_000;
    const legacyToken = forgeLegacySecondaryToken(secret, now);
    assert.equal(verifyOwnerToken(legacyToken, now + 5_000), null);
    assert.deepEqual(inspectRevokedSecondaryToken(legacyToken, now + 5_000), {
      username: REQUEST_MANAGER_USERNAME,
    });
  } finally {
    if (prevEnv !== undefined) process.env.ETC_OWNER_PASSWORD_HASH = prevEnv;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
