export interface EnvValidationReport {
  ok: boolean;
  strict: boolean;
  warnings: string[];
  errors: string[];
  summary: {
    hasSessionSecret: boolean;
    hasFileLinkSecret: boolean;
    hasResendApiKey: boolean;
    hasEmailFrom: boolean;
    hasWebhookSecret: boolean;
    hasPersistentDataDir: boolean;
    hasPersistentUploadDir: boolean;
    hasPublicSiteUrl: boolean;
    hasAllowedOrigins: boolean;
    canonicalRedirectEnabled: boolean;
    frameGuardEnabled: boolean;
    databaseConfigured: boolean;
    storageBackend: 'local' | 's3';
    s3Configured: boolean;
    googleAuthCheckDisabled: boolean;
    notificationRecipient: string;
  };
}

export function isPreviewHost(host: string): boolean {
  const clean = String(host || '').split(':')[0].trim().toLowerCase();
  if (!clean) return false;
  return (
    clean === 'localhost' ||
    clean === '127.0.0.1' ||
    clean === '::1' ||
    clean.endsWith('.run.app') ||
    clean.endsWith('.local')
  );
}

/**
 * Validates server runtime environment configuration without printing or returning any secret values.
 * Fails strictly only when STRICT_ENV_VALIDATION=true in production.
 */
export function validateServerEnv(
  env: Record<string, string | undefined>,
  isProduction: boolean
): EnvValidationReport {
  const strict = isProduction && env.STRICT_ENV_VALIDATION === 'true';
  const warnings: string[] = [];
  const errors: string[] = [];

  const sessionSecret = env.SESSION_SECRET?.trim() || '';
  const fileLinkSecret = env.FILE_LINK_SECRET?.trim() || '';
  const resendApiKey = env.RESEND_API_KEY?.trim() || '';
  const emailFrom = env.ETC_EMAIL_FROM?.trim() || '';
  const webhookSecret = env.RESEND_WEBHOOK_SECRET?.trim() || '';
  const dataDir = (env.DATA_DIR || env.STORAGE_DIR || '').trim();
  const uploadDir = (env.UPLOAD_DIR || env.STORAGE_DIR || '').trim();
  const publicSiteUrl = (env.PUBLIC_SITE_URL || env.APP_URL || '').trim();
  const allowedOrigins = env.ALLOWED_ORIGINS?.trim() || '';
  const notificationRecipient = (
    env.ETC_NOTIFICATION_EMAIL || 'etc@etc-et.com, mohamed@etc-et.com'
  ).trim();
  const canonicalRedirectEnabled = env.ENABLE_CANONICAL_REDIRECT === 'true';
  const frameGuardEnabled = env.ENABLE_FRAME_GUARD === 'true';
  const databaseConfigured = /^postgres(ql)?:\/\//i.test(String(env.DATABASE_URL || '').trim());
  const storageBackend: 'local' | 's3' =
    String(env.STORAGE_BACKEND || 'local').trim().toLowerCase() === 's3' ? 's3' : 'local';
  const s3Configured = Boolean(
    env.S3_ENDPOINT?.trim() &&
      env.S3_BUCKET?.trim() &&
      env.S3_ACCESS_KEY_ID?.trim() &&
      env.S3_SECRET_ACCESS_KEY?.trim()
  );
  const googleAuthCheckDisabled = env.DISABLE_GOOGLE_AUTH_CHECK === 'true';

  const flag = (msg: string, isCritical: boolean) => {
    if (strict && isCritical) {
      errors.push(msg);
    } else if (isProduction) {
      warnings.push(msg);
    }
  };

  if (sessionSecret.length < 32) {
    flag(
      'SESSION_SECRET should be a persistent random string of at least 32 characters (ephemeral fallback invalidates sessions on restart).',
      true
    );
  }
  if (fileLinkSecret.length < 32) {
    flag(
      'FILE_LINK_SECRET should be a persistent random string of at least 32 characters (ephemeral fallback invalidates signed document links on restart).',
      true
    );
  }
  if (!resendApiKey) {
    flag('RESEND_API_KEY is not configured; email notifications will remain pending for retry.', true);
  }
  if (!emailFrom) {
    flag('ETC_EMAIL_FROM is not configured with a verified sender address.', true);
  }
  if (!webhookSecret) {
    flag('RESEND_WEBHOOK_SECRET is not configured; webhook delivery confirmations are inactive.', false);
  }
  if (!dataDir) {
    flag('DATA_DIR is not set; using local .private_data directory (mount /data volume in production).', true);
  }
  if (!uploadDir) {
    flag('UPLOAD_DIR is not set; using local .private_uploads directory (mount /data volume in production).', true);
  }
  if (!publicSiteUrl) {
    flag('PUBLIC_SITE_URL is not set; signed file links will derive from incoming request host.', false);
  } else if (!/^https?:\/\//i.test(publicSiteUrl)) {
    errors.push('PUBLIC_SITE_URL must start with http:// or https://.');
  }
  if (!allowedOrigins) {
    flag('ALLOWED_ORIGINS is not set; restricting CORS strictly to same-origin and PUBLIC_SITE_URL.', false);
  }
  if (isProduction && !canonicalRedirectEnabled) {
    warnings.push('ENABLE_CANONICAL_REDIRECT is false (enable in production behind HTTPS for www -> apex redirect).');
  }
  if (isProduction && !frameGuardEnabled) {
    warnings.push('ENABLE_FRAME_GUARD is false (enable on standalone production hosting to emit X-Frame-Options: SAMEORIGIN).');
  }
  const recipientParts = notificationRecipient
    .split(/[,;\s]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (
    recipientParts.length === 0 ||
    recipientParts.some((p) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p))
  ) {
    errors.push('ETC_NOTIFICATION_EMAIL must contain valid email address(es).');
  }

  return {
    ok: errors.length === 0,
    strict,
    warnings,
    errors,
    summary: {
      hasSessionSecret: sessionSecret.length >= 32,
      hasFileLinkSecret: fileLinkSecret.length >= 32,
      hasResendApiKey: Boolean(resendApiKey),
      hasEmailFrom: Boolean(emailFrom),
      hasWebhookSecret: Boolean(webhookSecret),
      hasPersistentDataDir: Boolean(dataDir),
      hasPersistentUploadDir: Boolean(uploadDir),
      hasPublicSiteUrl: Boolean(publicSiteUrl),
      hasAllowedOrigins: Boolean(allowedOrigins),
      canonicalRedirectEnabled,
      frameGuardEnabled,
      databaseConfigured,
      storageBackend,
      s3Configured,
      googleAuthCheckDisabled,
      notificationRecipient,
    },
  };
}
