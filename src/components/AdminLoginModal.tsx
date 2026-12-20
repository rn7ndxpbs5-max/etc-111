import React, { useEffect, useState } from 'react';
import { KeyRound, Lock, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';

interface AuthStatusResponse {
  setupRequired: boolean;
  envConfigured: boolean;
  mfaEnabled: boolean;
  username: string;
}

export function AdminLoginModal() {
  const {
    locale,
    loginModalOpen,
    setLoginModalOpen,
    applyOwnerSession,
    signInWithGoogle,
    navigate,
  } = useApp();
  const isAr = locale === 'ar';

  const [status, setStatus] = useState<AuthStatusResponse | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [mfaPrompted, setMfaPrompted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loginModalOpen) {
      setPassword('');
      setConfirmPassword('');
      setTotpCode('');
      setError(null);
      setMfaPrompted(false);
      return;
    }
    let active = true;
    setLoadingStatus(true);
    setError(null);
    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((data: AuthStatusResponse) => {
        if (!active) return;
        setStatus(data);
        if (data.setupRequired) {
          setUsername(data.username || 'moezat11');
        }
      })
      .catch(() => {
        if (active) {
          setError(isAr ? 'تعذر الاتصال بخدمة التحقق.' : 'Unable to reach authentication service.');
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
  }, [loginModalOpen, setLoginModalOpen, isAr]);

  if (!loginModalOpen) return null;

  const isSetup = Boolean(status?.setupRequired);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError(isAr ? 'كلمتا المرور غير متطابقتين.' : 'Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/setup-owner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || (isAr ? 'تعذر إكمال الإعداد.' : 'Unable to complete setup.'));
        return;
      }
      applyOwnerSession({
        username: data.username,
        displayName: data.displayName || 'Website Owner',
        role: 'owner',
        accountRole: 'WEBSITE_OWNER',
        authProvider: 'owner_password',
        mfaEnabled: Boolean(data.mfaEnabled),
        token: data.token,
        expiresAt: data.expiresAt,
      });
      navigate('/admin');
    } catch {
      setError(isAr ? 'حدث خطأ أثناء الاتصال بالخادم.' : 'Network error during setup.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
          ...(totpCode.trim() ? { totpCode: totpCode.trim() } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data?.mfaRequired) setMfaPrompted(true);
        setError(data?.error || (isAr ? 'بيانات الدخول غير صحيحة.' : 'Invalid credentials.'));
        return;
      }
      const isManager =
        data.role === 'request_manager' || data.accountRole === 'REQUEST_MANAGER';
      applyOwnerSession({
        username: data.username,
        displayName: data.displayName || (isManager ? 'ETC Requests Manager' : 'Website Owner'),
        role: isManager ? 'request_manager' : 'owner',
        accountRole: isManager ? 'REQUEST_MANAGER' : 'WEBSITE_OWNER',
        authProvider: 'owner_password',
        mfaEnabled: Boolean(data.mfaEnabled),
        token: data.token,
        expiresAt: data.expiresAt,
      });
      navigate('/admin');
    } catch {
      setError(isAr ? 'حدث خطأ أثناء الاتصال بالخادم.' : 'Network error during sign-in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
      navigate('/admin');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر تسجيل الدخول بحساب Google.'
            : 'Unable to sign in with Google.'
      );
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
      onClick={(e) => {
        if (e.target === e.currentTarget) setLoginModalOpen(false);
      }}
    >
      <div className="w-full max-w-md bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="bg-[#0B1F3A] text-white px-6 py-5 flex items-center justify-between gap-4 border-b border-[#5B21B6]/40">
          <div className="flex items-center gap-3">
            <BrandMark inverted />
          </div>
          <button
            type="button"
            onClick={() => setLoginModalOpen(false)}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="w-9 h-9 inline-flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 bg-[#F3E8FF] text-[#5B21B6] flex items-center justify-center shrink-0">
              {isSetup ? <KeyRound className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </div>
            <div>
              <h2 id="etc-owner-auth-title" className="text-lg font-semibold text-[#0B1F3A]">
                {isSetup
                  ? isAr
                    ? 'تهيئة حساب المالك لأول مرة'
                    : 'Initial Owner Account Setup'
                  : isAr
                    ? 'الدخول الآمن للإدارة'
                    : 'Administration Sign In'}
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {isSetup
                  ? isAr
                    ? 'عيّن كلمة مرور قوية (12 حرفًا على الأقل مع أحرف كبيرة وصغيرة وأرقام ورموز). يُقفل هذا الإعداد تلقائيًا بعد الحفظ.'
                    : 'Set a strong password (12+ chars with upper, lower, number, and symbol). This one-time setup locks immediately once saved.'
                  : isAr
                    ? 'الوصول مقصور على مالك النظام والمسؤولين المعتمدين فقط.'
                    : 'Access is restricted to the authorized owner and approved administrators.'}
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800" role="alert">
              {error}
            </div>
          )}

          {loadingStatus ? (
            <div className="py-8 text-center text-sm text-slate-500">
              {isAr ? 'جاري التحقق...' : 'Checking authentication status...'}
            </div>
          ) : (
            <form onSubmit={isSetup ? handleSetupSubmit : handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                  {isAr ? 'اسم المستخدم' : 'Username'}
                </label>
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  readOnly={isSetup}
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 border border-slate-300 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#174A8B] read-only:bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                  {isAr ? 'كلمة المرور' : 'Password'}
                </label>
                <input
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
                  <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    {isAr ? 'تأكيد كلمة المرور' : 'Confirm Password'}
                  </label>
                  <input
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
                  <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    {isAr ? 'رمز التحقق الثنائي (6 أرقام)' : '2FA Verification Code (6 digits)'}
                  </label>
                  <input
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

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[#0B1F3A] hover:bg-[#174A8B] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? isAr
                    ? 'جاري المعالجة...'
                    : 'Processing...'
                  : isSetup
                    ? isAr
                      ? 'حفظ كلمة المرور والدخول'
                      : 'Set Password & Enter'
                    : isAr
                      ? 'تسجيل الدخول'
                      : 'Sign In'}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleLogin}
              className="w-full py-2.5 border border-slate-300 hover:border-[#174A8B] text-xs font-semibold text-[#0B1F3A] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4 text-[#174A8B]" />
              <span>{isAr ? 'الدخول عبر حساب Google المعتمد' : 'Continue with Authorized Google Account'}</span>
            </button>
            <p className="text-[11px] text-slate-500 text-center">
              {isAr
                ? 'تُحفظ جلسة الدخول في الذاكرة فقط وتنتهي تلقائيًا عند تحديث الصفحة أو تسجيل الخروج.'
                : 'Your session is held in memory only and clears automatically on refresh or sign out.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
