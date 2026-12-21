export const OWNER_PASSWORD_MIN_LENGTH = 12;
export const OWNER_PASSWORD_MAX_LENGTH = 128;

export type OwnerPasswordErrorCode =
  | 'too_short'
  | 'too_long'
  | 'repeated_char'
  | 'repeated_pattern'
  | 'sequential'
  | 'common_password';

export interface OwnerPasswordValidationResult {
  ok: boolean;
  code?: OwnerPasswordErrorCode;
  error?: string;
}

const COMMON_WEAK_PASSWORDS = new Set([
  '123456789012',
  '1234567890123',
  '12345678901234',
  '123456789012345',
  '1234567890123456',
  '098765432109',
  '012345678901',
  'password1234',
  'password12345',
  'password123456',
  'password2025',
  'password2026',
  'passw0rd1234',
  'p@ssword1234',
  'qwerty123456',
  'qwertyuiop12',
  'qwertyuiopas',
  'asdfghjkl123',
  'admin1234567',
  'admin12345678',
  'administrator',
  'welcome12345',
  'welcome123456',
  'letmein12345',
  'iloveyou1234',
  'monkey123456',
  'dragon123456',
  'master123456',
  'football1234',
  'baseball1234',
  'shadow123456',
  'sunshine1234',
  'princess1234',
  'abc123456789',
  'abcd12345678',
  'etc123456789',
  'etcadmin1234',
  'moezat111234',
  'moezat112025',
  'moezat112026',
  'moezat11moezat11',
]);

function isRepeatedPattern(value: string): boolean {
  for (let period = 1; period <= 3; period += 1) {
    if (value.length % period !== 0 && value.length < period * 4) continue;
    const chunk = value.slice(0, period);
    let matches = true;
    for (let i = period; i < value.length; i += 1) {
      if (value[i] !== chunk[i % period]) {
        matches = false;
        break;
      }
    }
    if (matches) return true;
  }
  return false;
}

function isPurelySequential(value: string): boolean {
  if (value.length < OWNER_PASSWORD_MIN_LENGTH) return false;
  const lower = value.toLowerCase();
  let asc = true;
  let desc = true;
  for (let i = 1; i < lower.length; i += 1) {
    const prev = lower.charCodeAt(i - 1);
    const curr = lower.charCodeAt(i);
    if (curr - prev !== 1) asc = false;
    if (prev - curr !== 1) desc = false;
  }
  return asc || desc;
}

/**
 * Shared owner password validation policy (used identically on frontend and backend).
 * - Requires 12 to 128 characters.
 * - Accepts lowercase letters and numbers; uppercase letters and symbols are optional.
 * - Never trims or mutates the password entered by the owner.
 * - Rejects common, repeated, and purely sequential predictable passwords.
 */
export function validateOwnerPassword(password: string): OwnerPasswordValidationResult {
  if (typeof password !== 'string' || password.length < OWNER_PASSWORD_MIN_LENGTH) {
    return {
      ok: false,
      code: 'too_short',
      error: `Password must be at least ${OWNER_PASSWORD_MIN_LENGTH} characters long.`,
    };
  }
  if (password.length > OWNER_PASSWORD_MAX_LENGTH) {
    return {
      ok: false,
      code: 'too_long',
      error: `Password must be ${OWNER_PASSWORD_MAX_LENGTH} characters or fewer.`,
    };
  }

  const lower = password.toLowerCase();
  if (new Set(lower).size === 1) {
    return {
      ok: false,
      code: 'repeated_char',
      error: 'Password is too predictable. Avoid repeating the same character.',
    };
  }
  if (isRepeatedPattern(lower)) {
    return {
      ok: false,
      code: 'repeated_pattern',
      error: 'Password is too predictable. Avoid repeating short patterns.',
    };
  }
  if (isPurelySequential(lower)) {
    return {
      ok: false,
      code: 'sequential',
      error: 'Password is too predictable. Avoid purely sequential characters.',
    };
  }
  if (COMMON_WEAK_PASSWORDS.has(lower)) {
    return {
      ok: false,
      code: 'common_password',
      error: 'Password is too common or predictable. Please choose a different password.',
    };
  }

  return { ok: true };
}

export function getOwnerPasswordErrorMessage(
  result: OwnerPasswordValidationResult,
  lang: 'en' | 'ar'
): string | null {
  if (result.ok) return null;
  if (lang === 'en') return result.error || 'Invalid password.';
  switch (result.code) {
    case 'too_short':
      return `يجب أن تتكون كلمة المرور من ${OWNER_PASSWORD_MIN_LENGTH} حرفًا على الأقل.`;
    case 'too_long':
      return `يجب ألا تتجاوز كلمة المرور ${OWNER_PASSWORD_MAX_LENGTH} حرفًا.`;
    case 'repeated_char':
      return 'كلمة المرور متوقعة جدًا. تجنب تكرار نفس الحرف أو الرقم.';
    case 'repeated_pattern':
      return 'كلمة المرور متوقعة جدًا. تجنب تكرار أنماط قصيرة.';
    case 'sequential':
      return 'كلمة المرور متوقعة جدًا. تجنب الأحرف أو الأرقام المتسلسلة فقط.';
    case 'common_password':
      return 'كلمة المرور شائعة أو متوقعة جدًا. يرجى اختيار كلمة مرور مختلفة.';
    default:
      return 'كلمة المرور غير صالحة.';
  }
}
