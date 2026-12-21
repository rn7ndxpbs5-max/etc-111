import test from 'node:test';
import assert from 'node:assert/strict';
import { isPreviewHost, validateServerEnv } from './envConfig.ts';

test('isPreviewHost identifies localhost and Cloud Run preview hosts without blocking production domains', () => {
  assert.equal(isPreviewHost('localhost:3000'), true);
  assert.equal(isPreviewHost('127.0.0.1'), true);
  assert.equal(isPreviewHost('ais-dev-abc.europe-west2.run.app'), true);
  assert.equal(isPreviewHost('etc-et.com'), false);
  assert.equal(isPreviewHost('www.etc-et.com'), false);
});

test('validateServerEnv warns in non-strict production and fails fast when STRICT_ENV_VALIDATION=true', () => {
  const warnReport = validateServerEnv({ NODE_ENV: 'production' }, true);
  assert.equal(warnReport.ok, true);
  assert.equal(warnReport.strict, false);
  assert.ok(warnReport.warnings.length > 0);
  assert.equal(warnReport.summary.hasResendApiKey, false);

  const strictFail = validateServerEnv({ NODE_ENV: 'production', STRICT_ENV_VALIDATION: 'true' }, true);
  assert.equal(strictFail.ok, false);
  assert.ok(strictFail.errors.some((e) => e.includes('SESSION_SECRET')));
  assert.ok(strictFail.errors.some((e) => e.includes('RESEND_API_KEY')));

  const complete = validateServerEnv(
    {
      NODE_ENV: 'production',
      STRICT_ENV_VALIDATION: 'true',
      SESSION_SECRET: 'a'.repeat(48),
      FILE_LINK_SECRET: 'b'.repeat(48),
      RESEND_API_KEY: 're_placeholder_test',
      ETC_EMAIL_FROM: 'noreply@etc-et.com',
      RESEND_WEBHOOK_SECRET: 'whsec_test',
      ETC_NOTIFICATION_EMAIL: 'etc@etc-et.com',
      DATA_DIR: '/data/logs',
      UPLOAD_DIR: '/data/uploads',
      PUBLIC_SITE_URL: 'https://etc-et.com',
      ALLOWED_ORIGINS: 'https://etc-et.com,https://www.etc-et.com',
      ENABLE_CANONICAL_REDIRECT: 'true',
      ENABLE_FRAME_GUARD: 'true',
    },
    true
  );
  assert.equal(complete.ok, true);
  assert.equal(complete.errors.length, 0);
  assert.equal(complete.summary.hasResendApiKey, true);
});
