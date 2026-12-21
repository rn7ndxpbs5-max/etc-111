import React, { useEffect, useState } from 'react';
import { Globe, KeyRound, Lock, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';
import { getOwnerPasswordErrorMessage, validateOwnerPassword } from '../utils/passwordPolicy';

interface AuthStatusResponse {
  setupRequired: boolean;
}

type ModalLocale = 'en' | 'ar';

const MODAL_COPY = {
  en: {
    close: 'Close',
    setupTitle: 'Initial Owner Setup',
    signInTitle: 'Administration Sign In',
    setupBody:
      'Enter the authorized owner username and set a password of at least 12 characters. Lowercase letters and numbers are accepted; uppercase letters and symbols are optional. Common or predictable passwords are rejected. This one-time setup locks immediately once saved.',
    signInBody: 'Sign in with your authorized username and password.',
    checking: 'Checking authentication status...',
    username: 'Username',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    totpLabel: '2FA Verification Code (6 digits)',
    processing: 'Processing...',
    setupSubmit: 'Set Password & Sign In',
    signInSubmit: 'Sign In',
    cancel: 'Cancel',
    sessionNote:
      'Sessions are protected with an HTTP-only cookie and expire automatically on sign out or timeout.',
    errStatus: 'Unable to reach authentication service.',
    errMismatch: 'Passwords do not match.',
    errSetup: 'Unable to complete setup.',
    errLogin: 'Invalid username or password.',
    errNetworkSetup: 'Network error during setup.',
    errNetworkLogin: 'Network error during sign-in.',
  },
  ar: {
    close: 'إغلاق',
    setupTitle: 'إعداد حساب المالك لأول مرة',
    signInTitle: 'تسجيل دخول الإدارة',
    setupBody:
      'أدخل اسم مستخدم المالك المعتمد وعيّن كلمة مرور لا تقل عن 12 حرفًا أو رقمًا. تُقبل الأحرف الصغيرة والأرقام دون اشتراط أحرف كبيرة أو رموز، مع رفض الكلمات الشائعة أو المتوقعة. يُقفل هذا الإعداد تلقائيًا بعد الحفظ.',
    signInBody: 'سجّل الدخول باستخدام اسم المستخدم وكلمة المرور المعتمدين.',
    checking: 'جاري التحقق...',
    username: 'اسم المستخدم',
    password: 'كلمة المرور',
    confirmPassword: 'تأكيد كلمة المرور',
    totpLabel: 'رمز التحقق الثنائي (6 أرقام)',
    processing: 'جاري المعالجة...',
    setupSubmit: 'حفظ كلمة المرور والدخول',
    signInSubmit: 'تسجيل الدخول',
    cancel: 'إلغاء',
    sessionNote:
      'تُحفظ جلسة الدخول في الذاكرة فقط وتنتهي تلقائيًا عند تحديث الصفحة أو تسجيل الخروج.',
    errStatus: 'تعذر الاتصال بخدمة التحقق.',
    errMismatch: 'كلمتا المرور غير متطابقتين.',
    errSetup: 'تعذر إكمال الإعداد.',
    errLogin: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
    errNetworkSetup: 'حدث خطأ أثناء الاتصال بالخادم.',
    errNetworkLogin: 'حدث خطأ أثناء الاتصال بالخادم.',
  },
} as const;

function translateServerAuthError(rawError: string | undefined, lang: ModalLocale, fallback: string): string {
  if (!rawError) return fallback;
  if (lang === 'en') return rawError;
  const lower = rawError.toLowerCase();
  if (lower.includes('invalid username or password') || lower.includes('invalid credentials')) {
    return 'اسم المستخدم أو كلمة المرور غير صحيحة.';
  }
  if (lower.includes('too many login attempts')) {
    return 'محاولات تسجيل دخول كثيرة. يرجى الانتظار 15 دقيقة والمحاولة مجددًا.';
  }
  if (lower.includes('verification code') && lower.includes('required')) {
    return 'مطلوب إدخال رمز التحقق الثنائي (6 أرقام).';
  }
  if (lower.includes('invalid 2fa') || lower.includes('verification code')) {
    return 'رمز التحقق الثنائي غير صحيح.';
  }
  if (lower.includes('12 characters')) {
    return 'يجب أن تتكون كلمة المرور من 12 حرفًا على الأقل.';
  }
  if (lower.includes('too predictable') || lower.includes('too common')) {
    return 'كلمة المرور شائعة أو متوقعة جدًا. يرجى اختيار كلمة مرور مختلفة.';
  }
  if (lower.includes('128 characters')) {
    return 'يجب ألا تتجاوز كلمة المرور 128 حرفًا.';
  }
  if (lower.includes('already configured') || lower.includes('locked')) {
    return 'تم إعداد حساب المالك مسبقًا ولا يمكن إعادة الإعداد.';
  }
  if (lower.includes('unable to complete setup')) {
    return 'تعذر إكمال الإعداد. تحقق من اسم المستخدم وكلمة المرور.';
  }
  if (lower.includes('username and password are required')) {
    return 'يرجى إدخال اسم المستخدم وكلمة المرور.';
  }
  return rawError;
}

export function AdminLoginModal() {
  const { loginModalOpen, setLoginModalOpen, applyOwnerSession, navigate } = useApp();

  // Login modal ALWAYS opens in English by default; user can switch inside modal without affecting auth state
  const [modalLang, setModalLang] = useState<ModalLocale>('en');
  const [status, setStatus] = useState<AuthStatusResponse | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [mfaPrompted, setMfaPrompted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [rawServerError, setRawServerError] = useState<string | null>(null);

  const isAr = modalLang === 'ar';
  const copy = MODAL_COPY[modalLang];

  useEffect(() => {
    if (!loginModalOpen) {
      setPassword('');
      setConfirmPassword('');
      setTotpCode('');
      setErrorKey(null);
      setRawServerError(null);
      setMfaPrompted(false);
      setModalLang('en');
      return;
    }

    setModalLang('en');
    let active = true;
    setLoadingStatus(true);
    setErrorKey(null);
    setRawServerError(null);
    fetch('/api/auth/status')
      .then((res) => {
        if (!res.ok) throw new Error('status_error');
        return res.json();
      })
      .then((data: AuthStatusResponse) => {
        if (!active) return;
        setStatus({ setupRequired: Boolean(data?.setupRequired) });
      })
      .catch(() => {
        if (active) {
          setErrorKey('errStatus');
          setRawServerError(null);
        }
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLoginModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKey);
    };
  }, [loginModalOpen, setLoginModalOpen]);

  if (!loginModalOpen) return null;

  const isSetup = Boolean(status?.setupRequired);

  const displayedError = errorKey
    ? copy[errorKey as keyof typeof copy]
    : rawServerError
      ? translateServerAuthError(rawServerError, modalLang, isSetup ? copy.errSetup : copy.errLogin)
      : null;

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorKey(null);
    setRawServerError(null);
    if (password !== confirmPassword) {
      setErrorKey('errMismatch');
      return;
    }
    const policyCheck = validateOwnerPassword(password);
    if (!policyCheck.ok) {
      setRawServerError(getOwnerPasswordErrorMessage(policyCheck, modalLang));
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/setup-owner', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'ETC-Admin' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRawServerError(data?.error || null);
        if (!data?.error) setErrorKey('errSetup');
        return;
      }
      applyOwnerSession({
        username: data.username,
        displayName: data.displayName || 'Mohamed Abdel Ghany',
        role: 'owner',
        accountRole: 'WEBSITE_OWNER',
        authProvider: 'owner_password',
        mfaEnabled: Boolean(data.mfaEnabled),
        token: data.token,
        expiresAt: data.expiresAt,
      });
      setUsername('');
      setPassword('');
      setConfirmPassword('');
      navigate('/admin');
    } catch {
      setErrorKey('errNetworkSetup');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorKey(null);
    setRawServerError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'ETC-Admin' },
        body: JSON.stringify({
          username: username.trim(),
          password,
          ...(totpCode.trim() ? { totpCode: totpCode.trim() } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data?.mfaRequired) setMfaPrompted(true);
        setRawServerError(data?.error || null);
        if (!data?.error) setErrorKey('errLogin');
        return;
      }
      applyOwnerSession({
        username: data.username,
        displayName: data.displayName || 'Mohamed Abdel Ghany',
        role: 'owner',
        accountRole: 'WEBSITE_OWNER',
        authProvider: 'owner_password',
        mfaEnabled: Boolean(data.mfaEnabled),
        token: data.token,
        expiresAt: data.expiresAt,
      });
      setUsername('');
      setPassword('');
      setTotpCode('');
      navigate('/admin');
    } catch {
      setErrorKey('errNetworkLogin');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#0B1F3A]/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="etc-owner-auth-title"
      dir={isAr ? 'rtl' : 'ltr'}
      onClick={(e) => {
        if (e.target === e.currentTarget) setLoginModalOpen(false);
      }}
    >
      <div className="w-full max-w-md bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="bg-[#0B1F3A] text-white px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-2 border-b border-[#5B21B6]/40">
          <div className="flex items-center gap-2 shrink-0">
            <BrandMark inverted compact />
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              className="inline-flex items-center border border-white/25 bg-white/5 text-[10px] sm:text-[11px] font-medium shrink-0"
              role="group"
              aria-label="Login modal language"
            >
              <Globe className="hidden sm:block w-3.5 h-3.5 mx-1.5 text-slate-300 shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setModalLang('en')}
                className={`px-2 py-1 cursor-pointer transition-colors ${
                  modalLang === 'en' ? 'bg-white text-[#0B1F3A] font-semibold' : 'text-slate-200 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setModalLang('ar')}
                className={`px-2 py-1 cursor-pointer transition-colors ${
                  modalLang === 'ar' ? 'bg-white text-[#0B1F3A] font-semibold' : 'text-slate-200 hover:text-white'
                }`}
              >
                العربية
              </button>
            </div>
            <button
              type="button"
              onClick={() => setLoginModalOpen(false)}
              aria-label={copy.close}
              className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 inline-flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 bg-[#F3E8FF] text-[#5B21B6] flex items-center justify-center shrink-0">
              {isSetup ? <KeyRound className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </div>
            <div>
              <h2 id="etc-owner-auth-title" className="text-lg font-semibold text-[#0B1F3A]">
                {isSetup ? copy.setupTitle : copy.signInTitle}
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {isSetup ? copy.setupBody : copy.signInBody}
              </p>
            </div>
          </div>

          {displayedError && (
            <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800" role="alert">
              {displayedError}
            </div>
          )}

          {loadingStatus ? (
            <div className="py-8 text-center text-sm text-slate-500">{copy.checking}</div>
          ) : (
            <form onSubmit={isSetup ? handleSetupSubmit : handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="etc-auth-username"
                  className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                >
                  {copy.username}
                </label>
                <input
                  id="etc-auth-username"
                  type="text"
                  name="username"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 border border-slate-300 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#174A8B]"
                />
              </div>

              <div>
                <label
                  htmlFor="etc-auth-password"
                  className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                >
                  {copy.password}
                </label>
                <input
                  id="etc-auth-password"
                  type="password"
                  name="password"
                  autoComplete={isSetup ? 'new-password' : 'current-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 border border-slate-300 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#174A8B]"
                />
              </div>

              {isSetup && (
                <div>
                  <label
                    htmlFor="etc-auth-confirm-password"
                    className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {copy.confirmPassword}
                  </label>
                  <input
                    id="etc-auth-confirm-password"
                    type="password"
                    name="confirmPassword"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 border border-slate-300 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#174A8B]"
                  />
                </div>
              )}

              {!isSetup && mfaPrompted && (
                <div>
                  <label
                    htmlFor="etc-auth-totp"
                    className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {copy.totpLabel}
                  </label>
                  <input
                    id="etc-auth-totp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    dir="ltr"
                    placeholder="000000"
                    className="w-full px-3.5 py-2.5 border border-slate-300 text-sm font-mono tracking-widest text-[#0B1F3A] focus:outline-none focus:border-[#5B21B6]"
                  />
                </div>
              )}

              <div className="flex items-center gap-2.5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-[#0B1F3A] hover:bg-[#174A8B] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? copy.processing : isSetup ? copy.setupSubmit : copy.signInSubmit}
                </button>
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(false)}
                  disabled={submitting}
                  className="px-4 py-3 border border-slate-300 hover:border-[#0B1F3A] text-sm font-medium text-[#0B1F3A] transition-colors disabled:opacity-60 cursor-pointer shrink-0"
                >
                  {copy.cancel}
                </button>
              </div>
            </form>
          )}

          <div className="pt-3 border-t border-slate-200">
            <p className="text-[11px] text-slate-500 text-center leading-relaxed">
              {copy.sessionNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
