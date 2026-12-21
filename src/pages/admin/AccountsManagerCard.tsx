import { useCallback, useEffect, useState } from 'react';
import { KeyRound, ShieldCheck, ShieldOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { InternalAccountSummary } from '../../types/domain';
import { getAdminBearerHeader } from '../../utils/emailClient';
import { getOwnerPasswordErrorMessage, validateOwnerPassword } from '../../utils/passwordPolicy';

export function PasswordChangeCard() {
  const { locale, ownerSession, applyOwnerSession } = useApp();
  const isAr = locale === 'ar';

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  if (!ownerSession) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    if (newPassword !== confirmPassword) {
      setErr(isAr ? 'كلمتا المرور الجديدتان غير متطابقتين.' : 'New passwords do not match.');
      return;
    }
    const policyCheck = validateOwnerPassword(newPassword);
    if (!policyCheck.ok) {
      setErr(getOwnerPasswordErrorMessage(policyCheck, isAr ? 'ar' : 'en'));
      return;
    }
    setBusy(true);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'ETC-Admin', ...headers },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || (isAr ? 'تعذر تغيير كلمة المرور.' : 'Unable to change password.'));
      }
      if (data.token && data.expiresAt) {
        applyOwnerSession({
          ...ownerSession,
          token: data.token,
          expiresAt: data.expiresAt,
        });
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMsg(
        isAr
          ? 'تم تحديث كلمة المرور وإلغاء جميع الجلسات السابقة.'
          : 'Password updated and all previous sessions revoked.'
      );
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Password change failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border border-slate-200 bg-white p-6 space-y-4 max-w-3xl">
      <div className="flex items-start gap-3">
        <KeyRound className="w-5 h-5 text-[#174A8B] mt-0.5 shrink-0" />
        <div>
          <h3 className="text-base font-semibold text-[#0B1F3A]">
            {isAr ? 'تغيير كلمة مرور المالك' : 'Change Owner Password'}
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            {isAr
              ? `الحساب الحالي: ${ownerSession.username}. يجب أن تكون كلمة المرور الجديدة 12 حرفًا على الأقل (تُقبل الأحرف الصغيرة والأرقام دون اشتراط أحرف كبيرة أو رموز).`
              : `Account: ${ownerSession.username}. New password must be at least 12 characters (lowercase letters and numbers accepted; uppercase and symbols optional).`}
          </p>
        </div>
      </div>

      {msg && <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-3">{msg}</p>}
      {err && <p className="text-xs text-red-800 bg-red-50 border border-red-200 p-3">{err}</p>}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-[#0B1F3A] mb-1">
            {isAr ? 'كلمة المرور الحالية' : 'Current Password'}
          </label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            dir="ltr"
            autoComplete="current-password"
            className="w-full px-3 py-2 border border-slate-300 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#0B1F3A] mb-1">
            {isAr ? 'كلمة المرور الجديدة' : 'New Password'}
          </label>
          <input
            type="password"
            required
            minLength={12}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            dir="ltr"
            autoComplete="new-password"
            className="w-full px-3 py-2 border border-slate-300 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#0B1F3A] mb-1">
            {isAr ? 'تأكيد الجديدة' : 'Confirm New'}
          </label>
          <input
            type="password"
            required
            minLength={12}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            dir="ltr"
            autoComplete="new-password"
            className="w-full px-3 py-2 border border-slate-300 text-xs"
          />
        </div>
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 bg-[#0B1F3A] hover:bg-[#174A8B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            {busy ? (isAr ? 'جاري التحديث...' : 'Updating...') : isAr ? 'تحديث كلمة المرور' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function AccountsManagerCard() {
  const { locale, ownerSession, applyOwnerSession } = useApp();
  const isAr = locale === 'ar';

  const [accounts, setAccounts] = useState<InternalAccountSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [reauthPassword, setReauthPassword] = useState('');

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/accounts', { headers, credentials: 'same-origin' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not load account status.');
      setAccounts(Array.isArray(data.accounts) ? data.accounts : []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not load account status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const handleRevokeSessions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerSession) return;
    setMsg(null);
    setErr(null);
    setBusy(true);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/auth/revoke-sessions', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ ownerPassword: reauthPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || (isAr ? 'تعذر إلغاء الجلسات.' : 'Could not revoke active sessions.'));
      }
      if (data.token && data.expiresAt) {
        applyOwnerSession({
          ...ownerSession,
          token: data.token,
          expiresAt: data.expiresAt,
        });
      }
      setReauthPassword('');
      setMsg(
        isAr
          ? 'تم إلغاء جميع الجلسات الأخرى النشطة فورًا وإصدار جلسة جديدة لهذا المتصفح.'
          : 'All other active sessions have been revoked immediately and a fresh session was issued for this browser.'
      );
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Session revocation failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border border-slate-200 bg-white p-6 space-y-5 max-w-3xl">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#174A8B] mt-0.5 shrink-0" />
          <div>
            <h3 className="text-base font-semibold text-[#0B1F3A]">
              {isAr ? 'سياسة الحساب الواحد (مالك الموقع فقط)' : 'Owner-Only Account Policy (Strictly 1 Account)'}
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {isAr
                ? 'يسمح النظام بحساب إداري واحد معتمد فقط عبر اسم المستخدم وكلمة المرور. تم تعطيل تسجيل الدخول بحساب Google، والتسجيل العام، وإنشاء حسابات إضافية، والحسابات الثانوية بشكل دائم.'
                : 'This system authorizes strictly one administrator account via username and password. Google Sign-In, public registration, additional accounts, and legacy secondary accounts are permanently disabled.'}
            </p>
          </div>
        </div>

        {msg && <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-3">{msg}</p>}
        {err && <p className="text-xs text-red-800 bg-red-50 border border-red-200 p-3">{err}</p>}

        {loading ? (
          <p className="text-xs text-slate-500">{isAr ? 'جاري التحميل...' : 'Loading account status...'}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {accounts.map((acc) => {
              const isRevoked = acc.role === 'REVOKED_SECONDARY' || acc.source === 'revoked';
              return (
                <div
                  key={acc.username}
                  className={`border p-4 space-y-2 text-xs ${
                    isRevoked ? 'border-red-200 bg-red-50/40' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[#0B1F3A]">{acc.username}</span>
                    <span
                      className={`px-2 py-0.5 border text-[10px] font-semibold ${
                        isRevoked
                          ? 'bg-red-50 text-red-800 border-red-200'
                          : !acc.configured
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : acc.active
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-red-50 text-red-800 border-red-200'
                      }`}
                    >
                      {isRevoked
                        ? isAr
                          ? 'ملغى الصلاحية'
                          : 'Revoked'
                        : !acc.configured
                          ? isAr
                            ? 'غير مهيأ'
                            : 'Not Set'
                          : acc.active
                            ? isAr
                              ? 'نشط'
                              : 'Active'
                            : isAr
                              ? 'موقوف'
                              : 'Suspended'}
                    </span>
                  </div>
                  <p className="text-slate-700 font-medium">{acc.displayName}</p>
                  <p className="font-mono text-[11px] text-slate-500">{acc.role}</p>
                  {isRevoked ? (
                    <p className="text-[11px] text-red-800">
                      {isAr
                        ? 'تم سحب جميع الصلاحيات والجلسات مع الاحتفاظ الكامل بسجلات وطلبات العملاء السابقة.'
                        : 'All access and sessions revoked. Historical customer requests, attachments, and logs are preserved.'}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-600">
                      2FA:{' '}
                      <strong>
                        {acc.mfaEnabled
                          ? isAr
                            ? 'مفعّل'
                            : 'Enabled'
                          : isAr
                            ? 'غير مفعّل'
                            : 'Not Enabled'}
                      </strong>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <form onSubmit={handleRevokeSessions} className="border-t border-slate-200 pt-5 space-y-3">
          <div className="flex items-start gap-2.5">
            <ShieldOff className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
            <div>
              <h4 className="text-sm font-semibold text-[#0B1F3A]">
                {isAr ? 'إلغاء جميع الجلسات النشطة الأخرى' : 'Revoke All Active Sessions'}
              </h4>
              <p className="text-[11px] text-slate-600 mt-0.5">
                {isAr
                  ? 'يؤدي ذلك إلى إنهاء أي جلسات دخول أخرى فورًا مع الإبقاء على جلستك الحالية فقط.'
                  : 'Immediately invalidates all other active tokens and keeps only this session signed in.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-full sm:w-64">
              <label className="block text-[11px] font-semibold text-[#0B1F3A] mb-1">
                {isAr ? 'تأكيد كلمة المرور الحالية' : 'Confirm Current Password'}
              </label>
              <input
                type="password"
                required
                value={reauthPassword}
                onChange={(e) => setReauthPassword(e.target.value)}
                dir="ltr"
                autoComplete="current-password"
                className="w-full px-3 py-2 border border-slate-300 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 border border-amber-400 text-amber-900 bg-amber-50 hover:bg-amber-100 text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {busy
                ? isAr
                  ? 'جاري التنفيذ...'
                  : 'Revoking...'
                : isAr
                  ? 'إلغاء الجلسات الأخرى'
                  : 'Revoke Other Sessions'}
            </button>
          </div>
        </form>

        <p className="text-[11px] text-slate-500 border-t border-slate-100 pt-3 leading-relaxed">
          {isAr
            ? 'الاستعادة الطارئة دون اتصال: يمكن تدوير كلمة مرور المالك عبر متغير البيئة ETC_OWNER_PASSWORD_HASH على الخادم دون تخزين كلمات مرور نصية أو إتاحة إعادة ضبط عامة.'
            : 'Offline emergency recovery: the owner password can be rotated via the server-side ETC_OWNER_PASSWORD_HASH environment variable without storing plaintext passwords or exposing public resets.'}
        </p>
      </div>

      <PasswordChangeCard />
    </div>
  );
}
