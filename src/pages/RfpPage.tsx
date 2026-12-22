import React, { useEffect, useMemo, useState } from 'react';
import { Check, Paperclip, Shield, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { INDUSTRIES } from '../data/industries';
import { createFirestoreNotificationJob, submitRfpRequest } from '../firebase/repository';
import { triggerEmailNotification, type NotificationTriggerResult } from '../utils/emailClient';
import type { AttachmentMeta } from '../types/domain';
import {
  generateIdempotencyKey,
  generateReferenceId,
  inferCanonicalMimeType,
  MAX_RFP_ATTACHMENTS,
  rfpStep1Schema,
  rfpStep2Schema,
  validateUploadFile,
} from '../utils/validation';
import { SeoHead } from '../components/SeoHead';

export function RfpPage() {
  const { locale, t, services, searchParams, navigate } = useApp();
  const initialServiceId = searchParams.get('service') || '';

  const [step, setStep] = useState(1);
  const [idempotencyKey, setIdempotencyKey] = useState(() => generateIdempotencyKey());
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [country, setCountry] = useState(() => (locale === 'ar' ? 'مصر' : 'Egypt'));
  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [industry, setIndustry] = useState('');
  const [existingClient, setExistingClient] = useState(false);

  const [serviceId, setServiceId] = useState(initialServiceId);
  const [projectDescription, setProjectDescription] = useState('');
  const [businessRequirements, setBusinessRequirements] = useState('');
  const [preferredContactMethod, setPreferredContactMethod] = useState<'email' | 'phone' | 'meeting'>('email');
  const [timelineIndex, setTimelineIndex] = useState<number>(1);
  const expectedTimeline = t.rfp.timelineOptions[timelineIndex] ?? t.rfp.timelineOptions[1];

  const [attachments, setAttachments] = useState<AttachmentMeta[]>([]);
  const [uploading, setUploading] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmationRef, setConfirmationRef] = useState('');
  const [emailResult, setEmailResult] = useState<NotificationTriggerResult | null>(null);

  useEffect(() => {
    setCountry((prev) => {
      if (locale === 'ar' && prev === 'Egypt') return 'مصر';
      if (locale === 'en' && prev === 'مصر') return 'Egypt';
      return prev;
    });
  }, [locale]);

  useEffect(() => {
    const paramService = searchParams.get('service');
    if (paramService) {
      setServiceId(paramService);
      return;
    }
    const paramDivision = searchParams.get('division');
    if (paramDivision) {
      const match =
        services.find((s) => s.divisionId === paramDivision && s.status === 'published') ||
        services.find((s) => s.divisionId === paramDivision);
      if (match) setServiceId(match.id);
    }
  }, [searchParams, services]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId || s.slug === serviceId),
    [services, serviceId]
  );

  const selectedServiceTitle = selectedService
    ? locale === 'ar'
      ? selectedService.titleAr
      : selectedService.titleEn
    : '';

  const handleNext = () => {
    setError('');
    if (step === 1) {
      const check = rfpStep1Schema.safeParse({
        firstName,
        lastName,
        businessEmail,
        phoneNumber,
        country,
        companyName,
        jobTitle,
        industry,
        existingClient,
      });
      if (!check.success) {
        setError(check.error.issues[0]?.message || 'Please complete all required fields.');
        return;
      }
    }
    if (step === 2) {
      const check = rfpStep2Schema.safeParse({
        serviceId,
        serviceTitle: selectedService?.titleEn || serviceId,
        projectDescription,
        businessRequirements,
        preferredContactMethod,
        expectedTimeline,
      });
      if (!check.success) {
        setError(check.error.issues[0]?.message || 'Please select a service and describe your requirement.');
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setError('');

    if (attachments.length + files.length > MAX_RFP_ATTACHMENTS) {
      setError(`Maximum ${MAX_RFP_ATTACHMENTS} supporting documents allowed.`);
      return;
    }

    setUploading(true);
    try {
      for (const file of files) {
        const check = validateUploadFile({ name: file.name, type: file.type, size: file.size });
        if (!check.valid) {
          setError(check.error || 'Unsupported file.');
          continue;
        }
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const raw = typeof reader.result === 'string' ? reader.result : '';
            resolve(raw.includes(',') ? raw.split(',')[1] : '');
          };
          reader.onerror = () => reject(new Error('File read error'));
          reader.readAsDataURL(file);
        });

        const response = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            mimeType: inferCanonicalMimeType(file.name, file.type),
            size: file.size,
            contentBase64: base64,
          }),
        });
        const data = await response.json();
        if (!response.ok) {
          setError(data?.error || 'Upload failed.');
          continue;
        }
        setAttachments((prev) => [
          ...prev,
          {
            fileId: data.fileId,
            originalName: data.originalName,
            mimeType: data.mimeType,
            size: data.size,
            storedAt: data.storedAt,
          },
        ]);
      }
    } catch {
      setError('Attachment upload failed. Please retry.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    if (!privacyAccepted) {
      setError(
        locale === 'ar'
          ? 'يرجى الموافقة على إقرار الخصوصية قبل الإرسال.'
          : 'Please acknowledge the privacy policy before submitting.'
      );
      return;
    }

    const s1 = rfpStep1Schema.safeParse({
      firstName,
      lastName,
      businessEmail,
      phoneNumber,
      country,
      companyName,
      jobTitle,
      industry,
      existingClient,
    });
    const s2 = rfpStep2Schema.safeParse({
      serviceId,
      serviceTitle: selectedService?.titleEn || serviceId,
      projectDescription,
      businessRequirements,
      preferredContactMethod,
      expectedTimeline,
    });

    if (!s1.success || !s2.success) {
      setError(t.rfp.errorGeneric);
      return;
    }

    setSubmitting(true);
    const referenceId = generateReferenceId('RFP');
    const now = new Date().toISOString();

    try {
      await submitRfpRequest({
        referenceId,
        idempotencyKey,
        status: 'new',
        ...s1.data,
        ...s2.data,
        attachments,
        privacyAccepted: true,
        locale,
        createdAt: now,
        updatedAt: now,
      });
      await createFirestoreNotificationJob({
        referenceId,
        idempotencyKey,
        requestType: 'rfp',
        serviceTitle: s2.data.serviceTitle,
        locale,
      });
      setConfirmationRef(referenceId);

      const notify = await triggerEmailNotification({
        referenceId,
        idempotencyKey,
        requestType: 'rfp',
        customerName: `${s1.data.firstName} ${s1.data.lastName}`.trim(),
        companyName: s1.data.companyName,
        customerEmail: s1.data.businessEmail,
        phoneNumber: s1.data.phoneNumber || undefined,
        serviceTitle: s2.data.serviceTitle,
        projectDetails: [
          `Service: ${s2.data.serviceTitle}`,
          `Company: ${s1.data.companyName} (${s1.data.country})`,
          s1.data.industry ? `Industry: ${s1.data.industry}` : '',
          `Preferred Contact: ${s2.data.preferredContactMethod}`,
          `Expected Timeline: ${s2.data.expectedTimeline}`,
          '',
          'Project Description:',
          s2.data.projectDescription,
          s2.data.businessRequirements ? `\nBusiness Requirements:\n${s2.data.businessRequirements}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
        locale,
        attachments: attachments.map((a) => ({ fileId: a.fileId, originalName: a.originalName })),
        honeypot,
      });
      setEmailResult(notify);
    } catch {
      setError(t.rfp.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setIdempotencyKey(generateIdempotencyKey());
    setConfirmationRef('');
    setEmailResult(null);
    setStep(1);
    setProjectDescription('');
    setBusinessRequirements('');
    setAttachments([]);
    setPrivacyAccepted(false);
    setHoneypot('');
    setError('');
  };

  return (
    <div className="bg-[#F5F7FA] min-h-[80vh] text-[#172033]">
      <SeoHead title={t.rfp.title} description={t.rfp.subtitle} />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <p className="text-sm font-medium text-[#93C5FD] mb-2">{t.nav.rfp}</p>
          <h1 className="heading-balance text-[clamp(1.9rem,3.4vw,2.9rem)] font-semibold leading-tight mb-3">
            {t.rfp.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            {t.rfp.subtitle}
          </p>
          <p className="mt-4 inline-flex items-center gap-2 text-xs text-slate-300">
            <Shield className="w-4 h-4 text-[#93C5FD] shrink-0" aria-hidden="true" />
            <span>
              {locale === 'ar'
                ? 'تُعامل جميع بياناتك ومرفقاتك بسرية تامة، وسنرد عليك خلال يوم عمل واحد.'
                : 'Your submission and attachments are kept confidential, and we reply within one business day.'}
            </span>
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {confirmationRef ? (
          <div className="bg-white border border-slate-200 p-8 sm:p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-[#EAF3FF] text-[#174A8B] inline-flex items-center justify-center mb-5">
              <Check className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-3">{t.rfp.successTitle}</h2>
            <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed mb-6">
              {t.rfp.successBody}
            </p>
            <div className="inline-block border border-slate-200 bg-[#F5F7FA] px-6 py-4 mb-6">
              <p className="text-xs text-slate-500 mb-1">{t.rfp.referenceLabel}</p>
              <p className="text-lg font-mono font-semibold text-[#0B1F3A] tabular-nums">
                <bdi dir="ltr">{confirmationRef}</bdi>
              </p>
            </div>
            {emailResult && (
              <div
                className={`max-w-xl mx-auto mb-8 border px-4 py-3 text-xs leading-relaxed text-start ${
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
              </div>
            )}
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 bg-[#0B1F3A] text-white text-sm font-medium hover:bg-[#174A8B] cursor-pointer"
              >
                {t.rfp.startAnother}
              </button>
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="px-6 py-3 border border-slate-300 text-[#0B1F3A] text-sm font-medium cursor-pointer"
              >
                {t.hero.primaryCta}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 p-6 sm:p-10">
            <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-slate-200 pb-6 mb-8">
              {t.rfp.steps.map((label, idx) => {
                const n = idx + 1;
                const active = n === step;
                const done = n < step;
                return (
                  <li key={label} className="flex items-center gap-2.5">
                    <span
                      className={`w-7 h-7 text-xs font-mono shrink-0 inline-flex items-center justify-center border ${
                        active
                          ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                          : done
                            ? 'bg-[#EAF3FF] text-[#174A8B] border-[#174A8B]'
                            : 'bg-white text-slate-500 border-slate-300'
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : n}
                    </span>
                    <span
                      className={`text-xs font-medium leading-tight ${
                        active ? 'text-[#0B1F3A]' : 'text-slate-500'
                      }`}
                    >
                      {label}
                    </span>
                  </li>
                );
              })}
            </ol>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="rfp-website">Leave empty</label>
                <input
                  id="rfp-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {step === 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="rfp-fname" className="block text-xs font-medium text-slate-700 mb-1.5">
                      {t.rfp.firstName} *
                    </label>
                    <input
                      id="rfp-fname"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="rfp-lname" className="block text-xs font-medium text-slate-700 mb-1.5">
                      {t.rfp.lastName} *
                    </label>
                    <input
                      id="rfp-lname"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="rfp-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                      {t.rfp.businessEmail} *
                    </label>
                    <input
                      id="rfp-email"
                      type="email"
                      dir="ltr"
                      required
                      value={businessEmail}
                      onChange={(e) => setBusinessEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="rfp-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                      {t.rfp.phoneNumber}
                    </label>
                    <input
                      id="rfp-phone"
                      dir="ltr"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="rfp-company" className="block text-xs font-medium text-slate-700 mb-1.5">
                      {t.rfp.companyName} *
                    </label>
                    <input
                      id="rfp-company"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="rfp-country" className="block text-xs font-medium text-slate-700 mb-1.5">
                      {t.rfp.country} *
                    </label>
                    <input
                      id="rfp-country"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="rfp-title" className="block text-xs font-medium text-slate-700 mb-1.5">
                      {t.rfp.jobTitle}
                    </label>
                    <input
                      id="rfp-title"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="rfp-ind" className="block text-xs font-medium text-slate-700 mb-1.5">
                      {t.rfp.industry}
                    </label>
                    <select
                      id="rfp-ind"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#174A8B]"
                    >
                      <option value="">—</option>
                      {INDUSTRIES.map((ind) => (
                        <option key={ind.id} value={ind.name.en}>
                          {ind.name[locale]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2 pt-2">
                    <span className="block text-xs font-medium text-slate-700 mb-2">
                      {t.rfp.existingClient}
                    </span>
                    <div className="flex gap-6 text-sm">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="existingClient"
                          checked={existingClient === true}
                          onChange={() => setExistingClient(true)}
                        />
                        <span>{t.rfp.yes}</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="existingClient"
                          checked={existingClient === false}
                          onChange={() => setExistingClient(false)}
                        />
                        <span>{t.rfp.no}</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <label htmlFor="rfp-service" className="block text-xs font-medium text-slate-700 mb-1.5">
                      {t.rfp.requestedService} *
                    </label>
                    <select
                      id="rfp-service"
                      required
                      value={serviceId}
                      onChange={(e) => setServiceId(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#174A8B]"
                    >
                      <option value="">{t.rfp.selectService}</option>
                      {SERVICE_DIVISIONS.map((div) => (
                        <optgroup key={div.id} label={div.name[locale]}>
                          {services
                            .filter((s) => s.divisionId === div.id)
                            .map((srv) => (
                              <option key={srv.id} value={srv.id}>
                                {locale === 'ar' ? srv.titleAr : srv.titleEn}
                              </option>
                            ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="rfp-desc" className="block text-xs font-medium text-slate-700 mb-1.5">
                      {t.rfp.projectDescription} *
                    </label>
                    <textarea
                      id="rfp-desc"
                      required
                      rows={4}
                      value={projectDescription}
                      onChange={(e) => setProjectDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                    />
                  </div>

                  <div>
                    <label htmlFor="rfp-req" className="block text-xs font-medium text-slate-700 mb-1.5">
                      {t.rfp.businessRequirements}
                    </label>
                    <textarea
                      id="rfp-req"
                      rows={3}
                      value={businessRequirements}
                      onChange={(e) => setBusinessRequirements(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="rfp-method" className="block text-xs font-medium text-slate-700 mb-1.5">
                        {t.rfp.preferredContact}
                      </label>
                      <select
                        id="rfp-method"
                        value={preferredContactMethod}
                        onChange={(e) =>
                          setPreferredContactMethod(e.target.value as 'email' | 'phone' | 'meeting')
                        }
                        className="w-full px-3.5 py-2.5 border border-slate-300 text-sm bg-white"
                      >
                        <option value="email">{t.rfp.contactMethods.email}</option>
                        <option value="phone">{t.rfp.contactMethods.phone}</option>
                        <option value="meeting">{t.rfp.contactMethods.meeting}</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="rfp-timeline" className="block text-xs font-medium text-slate-700 mb-1.5">
                        {t.rfp.expectedTimeline}
                      </label>
                      <select
                        id="rfp-timeline"
                        value={timelineIndex}
                        onChange={(e) => setTimelineIndex(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 border border-slate-300 text-sm bg-white"
                      >
                        {t.rfp.timelineOptions.map((opt, idx) => (
                          <option key={idx} value={idx}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-base font-semibold text-[#0B1F3A] mb-1">
                      {t.rfp.uploadTitle}
                    </h2>
                    <p className="text-sm text-slate-600">{t.rfp.uploadHint}</p>
                  </div>

                  <label className="block border border-dashed border-slate-300 bg-[#F5F7FA] p-8 text-center cursor-pointer hover:border-[#174A8B] transition-colors">
                    <Paperclip className="w-6 h-6 text-[#174A8B] mx-auto mb-2" />
                    <span className="text-sm font-medium text-[#0B1F3A] block">
                      {uploading ? t.rfp.uploading : t.rfp.chooseFiles}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="sr-only"
                    />
                  </label>

                  {attachments.length > 0 && (
                    <ul className="divide-y divide-slate-200 border border-slate-200">
                      {attachments.map((att) => (
                        <li key={att.fileId} className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                          <span className="truncate text-[#172033]">
                            <bdi dir="ltr">{att.originalName}</bdi>{' '}
                            <span className="text-xs text-slate-500 tabular-nums">
                              (<bdi dir="ltr">{Math.max(1, Math.round(att.size / 1024))} KB</bdi>)
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setAttachments((prev) => prev.filter((a) => a.fileId !== att.fileId))
                            }
                            aria-label={`${t.rfp.removeFile} ${att.originalName}`}
                            className="text-slate-500 hover:text-red-700 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {step === 4 && (
                <div className="space-y-6">
                  <p className="text-sm text-slate-600">{t.rfp.reviewIntro}</p>

                  <div className="border border-slate-200 p-5 space-y-2 text-sm">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-[#0B1F3A]">{t.rfp.steps[0]}</h3>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-xs font-medium text-[#174A8B] underline cursor-pointer"
                      >
                        {t.rfp.editStep}
                      </button>
                    </div>
                    <p>
                      {firstName} {lastName} — <bdi dir="ltr">{businessEmail}</bdi>
                    </p>
                    <p>
                      {companyName} ({country}){jobTitle ? ` · ${jobTitle}` : ''}
                    </p>
                    {phoneNumber && (
                      <p>
                        <bdi dir="ltr">{phoneNumber}</bdi>
                      </p>
                    )}
                  </div>

                  <div className="border border-slate-200 p-5 space-y-2 text-sm">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-[#0B1F3A]">{t.rfp.steps[1]}</h3>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-xs font-medium text-[#174A8B] underline cursor-pointer"
                      >
                        {t.rfp.editStep}
                      </button>
                    </div>
                    <p className="font-medium text-[#0B1F3A]">{selectedServiceTitle || serviceId}</p>
                    <p className="text-slate-600 whitespace-pre-line">{projectDescription}</p>
                    <p className="text-xs text-slate-500">
                      {t.rfp.preferredContact}: {t.rfp.contactMethods[preferredContactMethod]} · {expectedTimeline}
                    </p>
                  </div>

                  {attachments.length > 0 && (
                    <div className="border border-slate-200 p-5 text-sm">
                      <h3 className="font-semibold text-[#0B1F3A] mb-2">{t.rfp.steps[2]}</h3>
                      <p className="text-slate-600">
                        <bdi dir="ltr">{attachments.map((a) => a.originalName).join(', ')}</bdi>
                      </p>
                    </div>
                  )}

                  <label className="flex items-start gap-3 text-sm text-slate-700 bg-[#F5F7FA] border border-slate-200 p-4 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={privacyAccepted}
                      onChange={(e) => setPrivacyAccepted(e.target.checked)}
                      className="mt-1"
                    />
                    <span>{t.rfp.privacyAck}</span>
                  </label>
                </div>
              )}

              {error && (
                <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  {error}
                </div>
              )}

              <div className="pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setStep((s) => Math.max(1, s - 1));
                    }}
                    className="px-5 py-2.5 border border-slate-300 text-sm font-medium text-[#0B1F3A] hover:border-[#0B1F3A] cursor-pointer"
                  >
                    {t.rfp.previous}
                  </button>
                ) : (
                  <span />
                )}

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-6 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#174A8B] transition-colors cursor-pointer"
                  >
                    {t.rfp.next}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-7 py-3 bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? t.rfp.submitting : t.rfp.submit}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
