import { useCallback, useEffect, useState } from 'react';
import { KeyRound, ShieldAlert, UserCheck, UserX, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { InternalAccountSummary } from '../../types/domain';
import { getAdminBearerHeader } from '../../utils/emailClient';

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
    setBusy(true);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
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
          ? 'تم تحديث كلمة المرور وإلغاء الجلسات السابقة.'
          : 'Password updated and previous sessions revoked.'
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
            {isAr ? 'تغيير كلمة المرور' : 'Change Account Password'}
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            {isAr
              ? `الحساب الحالي: ${ownerSession.username}. يجب أن تكون كلمة المرور الجديدة 12 حرفًا على الأقل وتحتوي على أحرف كبيرة وصغيرة وأرقام ورموز.`
              : `Account: ${ownerSession.username}. New password must be 12+ characters with uppercase, lowercase, number, and symbol.`}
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
  const { locale, ownerSession } = useApp();
  const isAr = locale === 'ar';

  const [accounts, setAccounts] = useState<InternalAccountSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [managerPassword, setManagerPassword] = useState('');
  const [managerConfirm, setManagerConfirm] = useState('');
  const [ownerReauth, setOwnerReauth] = useState('');

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/accounts', { headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not load accounts.');
      setAccounts(Array.isArray(data.accounts) ? data.accounts : []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not load accounts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const managerAcc = accounts.find((a) => a.role === 'REQUEST_MANAGER');
  const needsOwnerPassword = Boolean(ownerSession?.authProvider === 'owner_password');

  const handleProvisionOrReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    if (managerPassword !== managerConfirm) {
      setErr(isAr ? 'كلمتا المرور غير متطابقتين.' : 'Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/accounts/request-manager', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          password: managerPassword,
          active: true,
          ...(needsOwnerPassword ? { ownerPassword: ownerReauth } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Failed to update Request Manager credentials.');
      if (Array.isArray(data.accounts)) setAccounts(data.accounts);
      setManagerPassword('');
      setManagerConfirm('');
      setOwnerReauth('');
      setMsg(
        isAr
          ? 'تم ضبط كلمة مرور حساب etc.requests وتنشيطه بنجاح. تم إلغاء أي جلسات سابقة له.'
          : 'Credentials saved for etc.requests and account enabled. Any previous sessions were revoked.'
      );
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Operation failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (nextActive: boolean) => {
    setMsg(null);
    setErr(null);
    if (needsOwnerPassword && !ownerReauth.trim()) {
      setErr(
        isAr
          ? 'يرجى إدخال كلمة مرور مالك الموقع للتأكيد.'
          : 'Enter your Website Owner password above to confirm this action.'
      );
      return;
    }
    setBusy(true);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/accounts/request-manager/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          active: nextActive,
          ...(needsOwnerPassword ? { ownerPassword: ownerReauth } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not update account status.');
      if (Array.isArray(data.accounts)) setAccounts(data.accounts);
      setOwnerReauth('');
      setMsg(
        nextActive
          ? isAr
            ? 'تم إعادة تفعيل حساب etc.requests.'
            : 'etc.requests account enabled.'
          : isAr
            ? 'تم تعليق حساب etc.requests وإلغاء جلساته النشطة فورًا.'
            : 'etc.requests account suspended and active sessions revoked.'
      );
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Status update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetMfa = async () => {
    setMsg(null);
    setErr(null);
    if (needsOwnerPassword && !ownerReauth.trim()) {
      setErr(
        isAr
          ? 'يرجى إدخال كلمة مرور مالك الموقع لتأكيد إعادة ضبط التحقق الثنائي.'
          : 'Enter your Website Owner password to confirm MFA reset.'
      );
      return;
    }
    setBusy(true);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/accounts/request-manager/reset-mfa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(needsOwnerPassword ? { ownerPassword: ownerReauth } : {}),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not reset MFA.');
      if (Array.isArray(data.accounts)) setAccounts(data.accounts);
      setOwnerReauth('');
      setMsg(isAr ? 'تم إعادة ضبط التحقق الثنائي لحساب etc.requests.' : 'MFA reset for etc.requests.');
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Reset failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border border-slate-200 bg-white p-6 space-y-5 max-w-3xl">
        <div className="flex items-start gap-3">
          <Users className="w-5 h-5 text-[#174A8B] mt-0.5 shrink-0" />
          <div>
            <h3 className="text-base font-semibold text-[#0B1F3A]">
              {isAr ? 'إدارة الحسابات الداخلية (حسابان فقط)' : 'Internal Access Accounts (Strictly 2 Accounts)'}
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {isAr
                ? 'يسمح النظام بحسابين داخليين فقط: مالك الموقع (moezat11) ومدير طلبات العملاء (etc.requests). لا يمكن إنشاء حساب ثالث أو تسجيل عام.'
                : 'This system permits exactly two internal accounts: Website Owner (moezat11) and Request Manager (etc.requests). Public registration and additional accounts are disabled.'}
            </p>
          </div>
        </div>

        {msg && <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-3">{msg}</p>}
        {err && <p className="text-xs text-red-800 bg-red-50 border border-red-200 p-3">{err}</p>}

        {loading ? (
          <p className="text-xs text-slate-500">{isAr ? 'جاري التحميل...' : 'Loading accounts...'}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {accounts.map((acc) => (
              <div key={acc.username} className="border border-slate-200 p-4 bg-slate-50 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[#0B1F3A]">{acc.username}</span>
                  <span
                    className={`px-2 py-0.5 border text-[10px] font-semibold ${
                      !acc.configured
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : acc.active
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {!acc.configured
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
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleProvisionOrReset} className="border-t border-slate-200 pt-5 space-y-3">
          <h4 className="text-sm font-semibold text-[#0B1F3A]">
            {managerAcc?.configured
              ? isAr
                ? 'إعادة ضبط كلمة مرور etc.requests'
                : 'Reset Password for etc.requests'
              : isAr
                ? 'تهيئة حساب مدير الطلبات (etc.requests)'
                : 'Provision Request Manager (etc.requests)'}
          </h4>
          <p className="text-[11px] text-slate-600">
            {isAr
              ? 'استخدم كلمة مرور قوية ومختلفة تمامًا عن كلمة مرور حساب المالك.'
              : 'Use a strong password that is strictly different from your Website Owner password.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#0B1F3A] mb-1">
                {isAr ? 'كلمة مرور etc.requests' : 'New etc.requests Password'}
              </label>
              <input
                type="password"
                required
                minLength={12}
                value={managerPassword}
                onChange={(e) => setManagerPassword(e.target.value)}
                dir="ltr"
                autoComplete="new-password"
                className="w-full px-3 py-2 border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#0B1F3A] mb-1">
                {isAr ? 'تأكيد كلمة المرور' : 'Confirm Password'}
              </label>
              <input
                type="password"
                required
                minLength={12}
                value={managerConfirm}
                onChange={(e) => setManagerConfirm(e.target.value)}
                dir="ltr"
                autoComplete="new-password"
                className="w-full px-3 py-2 border border-slate-300 text-xs"
              />
            </div>
          </div>

          {needsOwnerPassword && (
            <div>
              <label className="block text-[11px] font-semibold text-[#0B1F3A] mb-1">
                {isAr
                  ? 'تأكيد كلمة مرور المالك (moezat11) لإتمام التغيير'
                  : 'Confirm Website Owner Password (moezat11)'}
              </label>
              <input
                type="password"
                required
                value={ownerReauth}
                onChange={(e) => setOwnerReauth(e.target.value)}
                dir="ltr"
                autoComplete="current-password"
                className="w-full sm:w-1/2 px-3 py-2 border border-slate-300 text-xs"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 bg-[#0B1F3A] hover:bg-[#174A8B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {managerAcc?.configured
                ? isAr
                  ? 'حفظ كلمة المرور الجديدة'
                  : 'Reset Password'
                : isAr
                  ? 'تفعيل حساب etc.requests'
                  : 'Provision & Enable'}
            </button>

            {managerAcc?.configured && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleToggleActive(!managerAcc.active)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 border text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                  managerAcc.active
                    ? 'border-red-300 text-red-700 hover:bg-red-50'
                    : 'border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                }`}
              >
                {managerAcc.active ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                <span>
                  {managerAcc.active
                    ? isAr
                      ? 'تعليق الحساب'
                      : 'Suspend Account'
                    : isAr
                      ? 'إعادة تفعيل الحساب'
                      : 'Enable Account'}
                </span>
              </button>
            )}

            {managerAcc?.mfaEnabled && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleResetMfa()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-amber-300 text-amber-800 hover:bg-amber-50 text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{isAr ? 'إعادة ضبط 2FA' : 'Reset 2FA'}</span>
              </button>
            )}
          </div>
        </form>
      </div>

      <PasswordChangeCard />
    </div>
  );
}
