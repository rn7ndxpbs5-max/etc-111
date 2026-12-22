import React, { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  createFirestoreNotificationJob,
  fetchPublishedJobOpenings,
  submitJobApplication,
} from '../firebase/repository';
import type { JobOpeningRecord } from '../types/domain';
import {
  generateIdempotencyKey,
  generateReferenceId,
  inferCanonicalMimeType,
  validateUploadFile,
} from '../utils/validation';
import { triggerEmailNotification, type NotificationTriggerResult } from '../utils/emailClient';
import { SeoHead } from '../components/SeoHead';

const CAREERS_EMAIL = 'careers@etc-et.com';

export function CareersPage() {
  const { locale, t } = useApp();
  const [openings, setOpenings] = useState<JobOpeningRecord[]>([]);
  const [activeOpening, setActiveOpening] = useState<JobOpeningRecord | null>(null);

  const [idempotencyKey, setIdempotencyKey] = useState(() => generateIdempotencyKey());
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [cvFileMeta, setCvFileMeta] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [confirmationRef, setConfirmationRef] = useState('');
  const [emailResult, setEmailResult] = useState<NotificationTriggerResult | null>(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      fetchPublishedJobOpenings(),
      fetch('/api/public/careers').then((r) => (r.ok ? r.json() : null)),
    ]).then(([fsRes, apiRes]) => {
      if (!active) return;
      const fsRows = fsRes.status === 'fulfilled' ? fsRes.value : [];
      const apiRows: JobOpeningRecord[] =
        apiRes.status === 'fulfilled' && Array.isArray(apiRes.value?.openings)
          ? apiRes.value.openings
          : [];
      const merged = new Map<string, JobOpeningRecord>();
      for (const row of [...fsRows, ...apiRows]) {
        if (row.status !== 'published') continue;
        const key = row.id || row.titleEn;
        if (!key) continue;
        const existing = merged.get(key);
        if (!existing || (row.updatedAt || '') >= (existing.updatedAt || '')) {
          merged.set(key, row);
        }
      }
      setOpenings(Array.from(merged.values()));
    });
    return () => {
      active = false;
    };
  }, []);

  const handleCvChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    const check = validateUploadFile({ name: file.name, type: file.type, size: file.size });
    if (!check.valid) {
      setError(check.error || 'Invalid file.');
      return;
    }
    try {
      const reader = new FileReader();
      reader.onerror = () => {
        setError(locale === 'ar' ? 'تعذر قراءة ملف السيرة الذاتية.' : 'Could not read CV file.');
      };
      reader.onload = async () => {
        try {
          const result = typeof reader.result === 'string' ? reader.result : '';
          const base64 = result.includes(',') ? result.split(',')[1] : '';
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileName: file.name,
              mimeType: inferCanonicalMimeType(file.name, file.type),
              size: file.size,
              contentBase64: base64,
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            setError(data?.error || 'Could not upload CV.');
            return;
          }
          setCvFileMeta(`${data.fileId}:${data.originalName}`);
        } catch {
          setError(
            locale === 'ar'
              ? 'تعذر رفع ملف السيرة الذاتية. يرجى المحاولة مرة أخرى.'
              : 'Could not upload CV file. Please retry.'
          );
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setError('Could not upload CV file.');
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOpening?.id || submitting) return;
    setError('');
    if (!fullName.trim() || !email.trim() || !privacyAccepted) {
      setError(
        locale === 'ar'
          ? 'يرجى استيفاء الحقول المطلوبة والموافقة على إقرار الخصوصية.'
          : 'Please complete required fields and accept the privacy acknowledgement.'
      );
      return;
    }
    setSubmitting(true);
    try {
      const referenceId = generateReferenceId('CAR');
      await submitJobApplication({
        openingId: activeOpening.id,
        openingTitle: activeOpening.titleEn,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        coverNote: coverNote.trim(),
        cvFileMeta,
      });
      await createFirestoreNotificationJob({
        referenceId,
        idempotencyKey,
        requestType: 'career',
        serviceTitle: `Career Application: ${activeOpening.titleEn}`,
        locale,
      });

      const parsedAttachments: Array<{ fileId: string; originalName: string }> = [];
      if (cvFileMeta.includes(':')) {
        const sep = cvFileMeta.indexOf(':');
        const fid = cvFileMeta.slice(0, sep);
        const orig = cvFileMeta.slice(sep + 1);
        if (fid && orig) parsedAttachments.push({ fileId: fid, originalName: orig });
      }
      const notify = await triggerEmailNotification({
        referenceId,
        idempotencyKey,
        requestType: 'career',
        customerName: fullName.trim(),
        customerEmail: email.trim(),
        phoneNumber: phone.trim() || undefined,
        serviceTitle: `Career Application: ${activeOpening.titleEn}`,
        projectDetails: coverNote.trim() || `Application for ${activeOpening.titleEn}`,
        locale,
        attachments: parsedAttachments,
      });

      setConfirmationRef(referenceId);
      setEmailResult(notify);
      setSuccess(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setCoverNote('');
      setCvFileMeta('');
      setPrivacyAccepted(false);
    } catch {
      setError(
        locale === 'ar'
          ? 'تعذر تسجيل الطلب حاليًا. يرجى المحاولة لاحقًا.'
          : 'Could not save your application right now. Your inputs have been preserved.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={t.careers.title} description={t.careers.subtitle} />

      <section className="bg-[#071B34] text-white py-20 border-b border-[#C9A34E]/40">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A34E] mb-3">
            {t.nav.careers}
          </p>
          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-tight max-w-3xl mb-4">
            {t.careers.title}
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
            {t.careers.subtitle}
          </p>
        </div>
      </section>

      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-16">
        {openings.length === 0 ? (
          <div className="border border-slate-200 bg-[#F8FAFC] p-10 sm:p-12 text-center max-w-2xl mx-auto">
            <h2 className="text-xl font-semibold text-[#071B34] mb-3">{t.careers.emptyTitle}</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">{t.careers.emptyBody}</p>
            <a
              href={`mailto:${CAREERS_EMAIL}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#C9A34E] text-[#071B34] text-sm font-semibold hover:bg-[#B8923E] transition-colors"
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <bdi dir="ltr">{CAREERS_EMAIL}</bdi>
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 divide-y divide-slate-200 border-t border-b border-slate-200">
              {openings.map((job) => (
                <article key={job.id} className="py-7">
                  <p className="text-xs text-slate-500 mb-2">
                    {(locale === 'ar' ? job.departmentAr : job.departmentEn) ||
                      (locale === 'ar' ? 'عام' : 'General')}{' '}
                    ·{' '}
                    {(locale === 'ar' ? job.locationAr : job.locationEn) ||
                      (locale === 'ar' ? 'مصر' : 'Egypt')}{' '}
                    · {job.employmentType.replace('_', ' ')}
                  </p>
                  <h2 className="text-xl font-semibold text-[#071B34] mb-2">
                    {locale === 'ar' ? job.titleAr : job.titleEn}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {locale === 'ar' ? job.descriptionAr : job.descriptionEn}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveOpening(job);
                      setIdempotencyKey(generateIdempotencyKey());
                      setSuccess(false);
                      setError('');
                    }}
                    className="px-4 py-2 bg-[#071B34] text-white text-xs font-medium hover:bg-[#102B50] transition-colors cursor-pointer"
                  >
                    {t.careers.applyButton}
                  </button>
                </article>
              ))}
            </div>

            {activeOpening && (
              <div className="lg:col-span-5 border border-slate-200 bg-[#F8FAFC] p-7">
                <h3 className="text-lg font-semibold text-[#071B34] mb-1">
                  {t.careers.applicationTitle}
                </h3>
                <p className="text-sm text-slate-600 mb-5">
                  {locale === 'ar' ? activeOpening.titleAr : activeOpening.titleEn}
                </p>

                {success ? (
                  <div className="bg-white border border-slate-200 p-4 space-y-2.5 text-sm text-[#071B34]">
                    <p className="font-semibold">{t.rfp.successTitle}</p>
                    {confirmationRef && (
                      <p className="font-mono text-xs font-semibold text-[#1E4E8C]">
                        {t.rfp.referenceLabel}: <bdi dir="ltr">{confirmationRef}</bdi>
                      </p>
                    )}
                    <p className="text-xs text-slate-600">{t.rfp.successBody}</p>
                    {emailResult && (
                      <p
                        className={`text-xs border px-3 py-2 leading-relaxed ${
                          emailResult.status === 'sent' || emailResult.status === 'delivered'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                            : 'border-amber-200 bg-amber-50 text-amber-900'
                        }`}
                      >
                        {emailResult.status === 'sent' || emailResult.status === 'delivered'
                          ? t.rfp.emailStatusSent
                          : !emailResult.configured
                            ? t.rfp.emailStatusUnconfigured
                            : t.rfp.emailStatusFailed}
                      </p>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleApply} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        {t.careers.fullName} *
                      </label>
                      <input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        {t.careers.email} *
                      </label>
                      <input
                        type="email"
                        dir="ltr"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        {t.careers.phone}
                      </label>
                      <input
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        {t.careers.coverNote}
                      </label>
                      <textarea
                        rows={3}
                        value={coverNote}
                        onChange={(e) => setCoverNote(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        {t.careers.cvUpload}
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.docx"
                        onChange={handleCvChange}
                        className="block w-full text-xs text-slate-600"
                      />
                    </div>
                    <label className="flex items-start gap-2.5 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={privacyAccepted}
                        onChange={(e) => setPrivacyAccepted(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>{t.careers.privacyAck}</span>
                    </label>
                    {error && <p className="text-xs text-red-700">{error}</p>}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 bg-[#C9A34E] text-[#071B34] text-sm font-semibold hover:bg-[#B8923E] transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? t.careers.submitting : t.careers.submitApp}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
