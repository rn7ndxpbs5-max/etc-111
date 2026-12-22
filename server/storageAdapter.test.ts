import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  getStorageHealthSummary,
  resolveSafeLocalObjectPath,
  resolveStorageConfig,
  sanitizeStorageFileName,
  signObjectDownloadUrl,
  storeObjectLocally,
  validateUploadCandidate,
  verifyObjectDownloadToken,
} from './storageAdapter.ts';

describe('storageAdapter', () => {
  it('defaults to local backend when STORAGE_BACKEND is unset', () => {
    const cfg = resolveStorageConfig({}, '/tmp/etc-fallback');
    assert.equal(cfg.backend, 'local');
    assert.equal(cfg.localUploadDir, path.resolve('/tmp/etc-fallback'));
    assert.equal(cfg.s3Configured, false);
    assert.equal(cfg.maxUploadBytes, 10 * 1024 * 1024);
  });

  it('detects complete S3-compatible configuration without exposing secrets', () => {
    const cfg = resolveStorageConfig(
      {
        STORAGE_BACKEND: 's3',
        S3_ENDPOINT: 'https://fra1.digitaloceanspaces.com',
        S3_BUCKET: 'etc-private-uploads',
        S3_REGION: 'fra1',
        S3_ACCESS_KEY_ID: 'test-key-id',
        S3_SECRET_ACCESS_KEY: 'test-secret-value',
      },
      '/tmp/etc-fallback'
    );
    assert.equal(cfg.backend, 's3');
    assert.equal(cfg.s3Configured, true);
    const summary = getStorageHealthSummary(cfg);
    assert.deepEqual(summary, {
      backend: 's3',
      s3Configured: true,
      localUploadDirConfigured: true,
    });
    assert.equal(JSON.stringify(summary).includes('test-secret-value'), false);
  });

  it('sanitizes filenames and blocks disallowed extensions', () => {
    assert.equal(sanitizeStorageFileName('../../secret\r\n.pdf'), 'secret.pdf');
    assert.equal(validateUploadCandidate('report.pdf', 1024, 2048).ok, true);
    assert.equal(validateUploadCandidate('malware.exe', 1024, 2048).ok, false);
    assert.equal(validateUploadCandidate('large.pdf', 4096, 2048).ok, false);
  });

  it('prevents path traversal when resolving local object paths', () => {
    const safe = resolveSafeLocalObjectPath('/tmp/etc-uploads', '../../etc/passwd');
    assert.equal(safe, path.resolve('/tmp/etc-uploads', 'passwd'));
    assert.ok(safe?.startsWith(path.resolve('/tmp/etc-uploads') + path.sep));
  });

  it('stores validated objects locally and verifies expiring HMAC download links', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'etc-storage-test-'));
    try {
      const content = Buffer.from('ETC secure attachment payload');
      const result = storeObjectLocally(
        tmpDir,
        '11111111-1111-4111-8111-111111111111',
        'tax-filing.pdf',
        content,
        1024 * 1024
      );
      assert.equal(result.backend, 'local');
      assert.equal(result.size, content.byteLength);
      assert.equal(fs.existsSync(path.join(tmpDir, result.storageKey)), true);

      const now = 1_700_000_000_000;
      const url = new URL(
        signObjectDownloadUrl('https://etc-et.com', result.fileId, 'unit-test-secret', 24, now)
      );
      const expires = url.searchParams.get('expires') || '';
      const sig = url.searchParams.get('sig') || '';
      assert.equal(
        verifyObjectDownloadToken(result.fileId, expires, sig, 'unit-test-secret', now),
        true
      );
      assert.equal(
        verifyObjectDownloadToken(result.fileId, expires, sig, 'wrong-secret', now),
        false
      );
      assert.equal(
        verifyObjectDownloadToken(
          result.fileId,
          expires,
          sig,
          'unit-test-secret',
          now + 25 * 3600 * 1000
        ),
        false
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
