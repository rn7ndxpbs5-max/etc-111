import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getAdminBearerHeader } from '../../utils/emailClient';

export function OwnerSecurityCard() {
  const { locale, ownerSession, applyOwnerSession } = useApp();
  const isAr = locale === 'ar';
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!ownerSession) return null;

  const startSetup = async () => {
    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/auth/mfa/setup', {
        method: 'POST',
        credentials: 'same-origin',
        headers,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not start MFA setup.');
      setSecret(data.secretBase32);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'MFA setup failed.');
    } finally {
      setBusy(false);
    }
  };

  const confirmMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/auth/mfa/enable', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ code: code.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Invalid verification code.');
      setSecret(null);
      setCode('');
      setMsg(
        isAr
          ? `تم تفعيل التحقق الثنائي (TOTP) للحساب ${ownerSession.username}.`
          : `Two-factor authentication (TOTP) is now enabled for ${ownerSession.username}.`
      );
      applyOwnerSession({ ...ownerSession, mfaEnabled: true });
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Could not enable MFA.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border border-slate-200 bg-white p-6 space-y-4 max-w-3xl">
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#5B21B6] mt-0.5 shrink-0" />
        <div>
          <h3 className="text-base font-semibold text-[#0B1F3A]">
            {isAr ? 'التحقق الثنائي للحساب (TOTP 2FA)' : 'Two-Factor Authentication (TOTP MFA)'}
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            {isAr ? 'حماية الحساب' : 'Protect account'}{' '}
            <span className="font-mono">{ownerSession.username}</span>{' '}
            {isAr
              ? 'برمز من تطبيق المصادقة المكون من 6 أرقام. الحالة:'
              : 'with a 6-digit authenticator app code. Status:'}{' '}
            <strong className={ownerSession.mfaEnabled ? 'text-emerald-700' : 'text-amber-700'}>
              {ownerSession.mfaEnabled
                ? isAr
                  ? 'مفعّل'
                  : 'Enabled'
                : isAr
                  ? 'غير مفعّل'
                  : 'Not Enabled'}
            </strong>
          </p>
        </div>
      </div>

      {msg && <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-3">{msg}</p>}
      {err && <p className="text-xs text-red-800 bg-red-50 border border-red-200 p-3">{err}</p>}

      {!secret ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => void startSetup()}
          className="px-4 py-2 bg-[#0B1F3A] hover:bg-[#174A8B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
        >
          {ownerSession.mfaEnabled
            ? isAr
              ? 'تجديد مفتاح التحقق الثنائي'
              : 'Rotate 2FA Secret'
            : isAr
              ? 'تفعيل تطبيق المصادقة (2FA)'
              : 'Enable 2FA Authenticator'}
        </button>
      ) : (
        <form onSubmit={confirmMfa} className="space-y-3 bg-slate-50 border border-slate-200 p-4">
          <p className="text-xs text-slate-700">
            {isAr
              ? 'أضف هذا المفتاح يدويًا في تطبيق المصادقة الخاص بك (مثل Authy أو 1Password أو أي تطبيق TOTP):'
              : 'Add this secret key manually in your TOTP authenticator app (such as Authy, 1Password, or any standard authenticator):'}
          </p>
          <p className="font-mono text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 p-2.5 select-all break-all">
            {secret}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              required
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder={isAr ? 'رمز من 6 أرقام' : '6-digit code'}
              dir="ltr"
              className="px-3 py-2 bg-white border border-slate-300 text-sm font-mono w-36"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {isAr ? 'تحقق وتفعيل' : 'Verify & Enable'}
            </button>
            <button
              type="button"
              onClick={() => setSecret(null)}
              className="px-3 py-2 text-xs text-slate-600 cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
