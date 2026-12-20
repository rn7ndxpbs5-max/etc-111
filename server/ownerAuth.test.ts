import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  changeAccountPassword,
  claimInitialOwnerPassword,
  configureOwnerAuth,
  enableMfaForAccount,
  enableOwnerMfa,
  generateTotpCode,
  generateTotpSecretBase32,
  getEffectiveOwnerAuth,
  hashPasswordScrypt,
  listInternalAccountSummaries,
  OWNER_USERNAME,
  provisionOrResetRequestManager,
  REQUEST_MANAGER_USERNAME,
  resetMfaForRequestManager,
  savePendingMfaSecret,
  savePendingMfaSecretForAccount,
  setRequestManagerActive,
  signAccountToken,
  signOwnerToken,
  validateStrongPassword,
  verifyAccountCredentials,
  verifyOwnerToken,
  verifyPasswordScrypt,
  verifyTotpCode,
} from './ownerAuth.ts';

test('validateStrongPassword enforces length and character classes', () => {
  assert.equal(validateStrongPassword('short').ok, false);
  assert.equal(validateStrongPassword('alllowercase123!').ok, false);
  assert.equal(validateStrongPassword('NoSymbolsHere123').ok, false);
  assert.equal(validateStrongPassword('StrongPass!2026').ok, true);
});

test('scrypt password hashing verifies accurately and rejects wrong password', () => {
  const hash = hashPasswordScrypt('StrongPass!2026');
  assert.ok(hash.startsWith('scrypt$'));
  assert.equal(verifyPasswordScrypt('StrongPass!2026', hash), true);
  assert.equal(verifyPasswordScrypt('WrongPass!2026', hash), false);
});

test('two-account security store enforces distinct passwords, tokenVersion revocation, and per-account MFA', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'etc-owner-auth-test-'));
  const prevEnv = process.env.ETC_OWNER_PASSWORD_HASH;
  delete process.env.ETC_OWNER_PASSWORD_HASH;
  try {
    configureOwnerAuth({ dataDir: tmpDir, sessionSecret: 'unit-test-secret-key-at-least-32-chars' });
    assert.equal(getEffectiveOwnerAuth().source, 'unconfigured');

    // Only moezat11 may claim initial owner setup
    assert.equal(claimInitialOwnerPassword('wronguser', 'OwnerPass!2026').ok, false);
    assert.equal(claimInitialOwnerPassword(REQUEST_MANAGER_USERNAME, 'OwnerPass!2026').ok, false);
    assert.equal(claimInitialOwnerPassword(OWNER_USERNAME, 'weak').ok, false);

    const claim1 = claimInitialOwnerPassword(OWNER_USERNAME, 'OwnerPass!2026');
    assert.equal(claim1.ok, true);
    assert.equal(getEffectiveOwnerAuth().source, 'claimed');

    // Second claim MUST fail
    const claim2 = claimInitialOwnerPassword(OWNER_USERNAME, 'AnotherPass!2026');
    assert.equal(claim2.ok, false);

    // Exactly two internal account slots exist
    const summaries = listInternalAccountSummaries();
    assert.equal(summaries.length, 2);
    assert.equal(summaries[0].username, OWNER_USERNAME);
    assert.equal(summaries[1].username, REQUEST_MANAGER_USERNAME);
    assert.equal(summaries[1].configured, false);

    // Reusing owner password for etc.requests MUST be rejected
    assert.equal(provisionOrResetRequestManager({ password: 'OwnerPass!2026' }).ok, false);

    // Provision etc.requests with a distinct strong password
    const prov = provisionOrResetRequestManager({ password: 'ManagerPass#2026' });
    assert.equal(prov.ok, true);
    assert.equal(verifyAccountCredentials({ username: 'unknown_user', password: 'ManagerPass#2026' }).ok, false);
    assert.equal(verifyAccountCredentials({ username: REQUEST_MANAGER_USERNAME, password: 'OwnerPass!2026' }).ok, false);
    const mgrLogin = verifyAccountCredentials({ username: REQUEST_MANAGER_USERNAME, password: 'ManagerPass#2026' });
    assert.equal(mgrLogin.ok, true);
    assert.equal(mgrLogin.account?.role, 'REQUEST_MANAGER');

    // Token signing & tamper/expiry verification
    const now = 1_700_000_000_000;
    const { token: ownerToken } = signOwnerToken(now);
    const verifiedOwner = verifyOwnerToken(ownerToken, now + 10_000);
    assert.equal(verifiedOwner?.sub, OWNER_USERNAME);
    assert.equal(verifiedOwner?.role, 'owner');
    assert.equal(verifyOwnerToken(`${ownerToken}tampered`, now + 10_000), null);
    assert.equal(verifyOwnerToken(ownerToken, now + 3 * 60 * 60 * 1000), null);

    // Manager token gets revoked immediately on suspend
    const { token: mgrToken1 } = signAccountToken(REQUEST_MANAGER_USERNAME, now);
    assert.equal(verifyOwnerToken(mgrToken1, now + 5_000)?.accountRole, 'REQUEST_MANAGER');

    setRequestManagerActive(false);
    assert.equal(verifyAccountCredentials({ username: REQUEST_MANAGER_USERNAME, password: 'ManagerPass#2026' }).ok, false);
    assert.equal(verifyOwnerToken(mgrToken1, now + 5_000), null);

    // Re-enable and issue fresh token; verify old token stays revoked
    setRequestManagerActive(true);
    assert.equal(verifyOwnerToken(mgrToken1, now + 5_000), null);
    const { token: mgrToken2 } = signAccountToken(REQUEST_MANAGER_USERNAME, now);
    assert.equal(verifyOwnerToken(mgrToken2, now + 5_000)?.sub, REQUEST_MANAGER_USERNAME);

    // Password change revokes mgrToken2 and enforces current password
    assert.equal(
      changeAccountPassword({
        username: REQUEST_MANAGER_USERNAME,
        currentPassword: 'WrongCurrent!2026',
        newPassword: 'ManagerNew$2027',
      }).ok,
      false
    );
    assert.equal(
      changeAccountPassword({
        username: REQUEST_MANAGER_USERNAME,
        currentPassword: 'ManagerPass#2026',
        newPassword: 'ManagerNew$2027',
      }).ok,
      true
    );
    assert.equal(verifyOwnerToken(mgrToken2, now + 5_000), null);

    // Per-account TOTP MFA round-trip (independent for both accounts)
    const ownerSecret = generateTotpSecretBase32();
    savePendingMfaSecret(ownerSecret);
    assert.equal(enableOwnerMfa('000000').ok, false);
    const validOwnerCode = generateTotpCode(ownerSecret, Date.now());
    assert.equal(verifyTotpCode(ownerSecret, validOwnerCode), true);
    assert.equal(enableOwnerMfa(validOwnerCode).ok, true);
    assert.equal(getEffectiveOwnerAuth().mfaEnabled, true);

    const mgrSecret = generateTotpSecretBase32();
    savePendingMfaSecretForAccount(REQUEST_MANAGER_USERNAME, mgrSecret);
    const validMgrCode = generateTotpCode(mgrSecret, Date.now());
    assert.equal(enableMfaForAccount(REQUEST_MANAGER_USERNAME, validMgrCode).ok, true);
    assert.equal(resetMfaForRequestManager().ok, true);
    // Owner MFA remains enabled after resetting manager MFA
    assert.equal(getEffectiveOwnerAuth().mfaEnabled, true);
  } finally {
    if (prevEnv !== undefined) process.env.ETC_OWNER_PASSWORD_HASH = prevEnv;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('legacy single-owner owner_auth.json migrates cleanly to two-account schema', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'etc-owner-migrate-test-'));
  const prevEnv = process.env.ETC_OWNER_PASSWORD_HASH;
  delete process.env.ETC_OWNER_PASSWORD_HASH;
  try {
    const legacyHash = hashPasswordScrypt('LegacyOwner!2026');
    fs.writeFileSync(
      path.join(tmpDir, 'owner_auth.json'),
      JSON.stringify({
        username: OWNER_USERNAME,
        passwordHash: legacyHash,
        mfaEnabled: false,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      }),
      'utf8'
    );
    configureOwnerAuth({ dataDir: tmpDir, sessionSecret: 'unit-test-secret-key-at-least-32-chars' });
    const res = verifyAccountCredentials({ username: OWNER_USERNAME, password: 'LegacyOwner!2026' });
    assert.equal(res.ok, true);
    assert.equal(res.account?.role, 'WEBSITE_OWNER');
    assert.equal(listInternalAccountSummaries().length, 2);
  } finally {
    if (prevEnv !== undefined) process.env.ETC_OWNER_PASSWORD_HASH = prevEnv;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
