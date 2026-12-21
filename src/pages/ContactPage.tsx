import React, { useEffect, useState } from 'react';
import { ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createFirestoreNotificationJob, submitContactMessage } from '../firebase/repository';
import { contactSchema, generateIdempotencyKey, generateReferenceId } from '../utils/validation';
import { formatEgyptPhoneIntl, toTelHref, toWhatsAppHref, WHATSAPP_PREFILL } from '../utils/phone';
import { getOfficeAddress, toGoogleMapsSearchHref } from '../utils/address';
import { triggerEmailNotification, type NotificationTriggerResult } from '../utils/emailClient';
import { ContactCardsSection } from '../components/ContactCardsSection';
import { SeoHead } from '../components/SeoHead';

export function ContactPage() {
  const { locale, t, siteSettings, searchParams } = useApp();
  const initialTopic = searchParams.get('topic') || '';

  const [idempotencyKey, setIdempotencyKey] = useState(() => generateIdempotencyKey());
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceTopic, setServiceTopic] = useState(initialTopic);
  const [message, setMessage] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [refId, setRefId] = useState('');
  const [emailResult, setEmailResult] = useState<NotificationTriggerResult | null>(null);

  useEffect(() => {
    const paramTopic = searchParams.get('topic');
    if (paramTopic) {
      setServiceTopic(paramTopic);
    }
  }, [searchParams]);

  const primaryPhone = siteSettings.primaryPhone || siteSettings.phone || '01004549800';
  const secondaryPhone = siteSettings.secondaryPhone || '01027766844';
  const officialEmail = siteSettings.officialEmail || 'etc@etc-et.com';
  const secondaryEmail = siteSettings.secondaryEmail || 'mohamed@etc-et.com';
  const officeAddress = getOfficeAddress(locale, siteSettings);
  const mapsSearchHref = toGoogleMapsSearchHref(officeAddress);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    const parsed = contactSchema.safeParse({
      fullName,
      email,
      company,
      phone,
      serviceTopic,
      message,
      privacyAccepted,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || t.contact.errorGeneric);
      return;
    }

    setSubmitting(true);
    const referenceId = generateReferenceId('INQ');
    try {
      await submitContactMessage({
        referenceId,
        status: 'new',
        ...parsed.data,
        locale,
        createdAt: new Date().toISOString(),
      });
      await createFirestoreNotificationJob({
        referenceId,
        idempotencyKey,
        requestType: 'contact',
        serviceTitle: parsed.data.serviceTopic || 'General Inquiry',
        locale,
      });
      setRefId(referenceId);

      // Dispatch email notification asynchronously after saving securely in Firestore
      const notify = await triggerEmailNotification({
        referenceId,
        idempotencyKey,
        requestType: 'contact',
        customerName: parsed.data.fullName,
        companyName: parsed.data.company || undefined,
        customerEmail: parsed.data.email,
        phoneNumber: parsed.data.phone || undefined,
        serviceTitle: parsed.data.serviceTopic || 'General Inquiry',
        projectDetails: parsed.data.message,
        locale,
        honeypot,
      });
      setEmailResult(notify);

      setFullName('');
      setEmail('');
      setCompany('');
      setPhone('');
      setServiceTopic('');
      setMessage('');
      setPrivacyAccepted(false);
    } catch {
      setError(t.contact.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={t.contact.title} description={t.contact.subtitle} />

      {/* Redesigned Deep-Navy Contact Cards Hero */}
      <ContactCardsSection asHeading="h1" />

      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <h2 className="text-2xl font-semibold text-[#0B1F3A]">{t.contact.contactUsLabel}</h2>

          <dl className="divide-y divide-slate-200 border-t border-b border-slate-200 text-sm">
            <div className="py-4">
              <dt className="text-xs text-slate-500 mb-1">{t.contact.primaryContact}</dt>
              <dd className="font-medium text-[#0B1F3A] flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <a href={toTelHref(primaryPhone)} dir="ltr" className="underline underline-offset-4 tabular-nums inline-block">
                  {primaryPhone}
                </a>
                <span className="text-xs text-slate-500 inline-block" dir="ltr">({formatEgyptPhoneIntl(primaryPhone)})</span>
                <a
                  href={toWhatsAppHref(primaryPhone, WHATSAPP_PREFILL[locale])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:text-[#166534] underline underline-offset-4"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.contact.whatsapp}</span>
                </a>
              </dd>
            </div>
            <div className="py-4">
              <dt className="text-xs text-slate-500 mb-1">{t.contact.alternativeContact}</dt>
              <dd className="font-medium text-[#0B1F3A] flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <a href={toTelHref(secondaryPhone)} dir="ltr" className="underline underline-offset-4 tabular-nums inline-block">
                  {secondaryPhone}
                </a>
                <span className="text-xs text-slate-500 inline-block" dir="ltr">({formatEgyptPhoneIntl(secondaryPhone)})</span>
                <a
                  href={toWhatsAppHref(secondaryPhone, WHATSAPP_PREFILL[locale])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:text-[#166534] underline underline-offset-4"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.contact.whatsapp}</span>
                </a>
              </dd>
            </div>
            <div className="py-4">
              <dt className="text-xs text-slate-500 mb-1">{t.contact.officialEmail}</dt>
              <dd className="font-medium text-[#0B1F3A] space-y-1.5">
                <a href={`mailto:${officialEmail}`} dir="ltr" className="underline underline-offset-4 block">
                  {officialEmail}
                </a>
                {secondaryEmail && (
                  <a href={`mailto:${secondaryEmail}`} dir="ltr" className="underline underline-offset-4 block">
                    {secondaryEmail}
                  </a>
                )}
              </dd>
            </div>
            <div className="py-4">
              <dt className="text-xs text-slate-500 mb-1">{t.contact.address}</dt>
              <dd className="text-slate-700 space-y-2">
                <p className="flex items-start gap-2 font-medium text-[#0B1F3A] leading-relaxed">
                  <MapPin className="w-4 h-4 text-[#174A8B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{officeAddress}</span>
                </p>
                <a
                  href={mapsSearchHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.contact.mapsSearchAria}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174A8B] hover:text-[#0B1F3A] underline underline-offset-4 ps-6"
                >
                  <span>{t.contact.openInMaps}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </dd>
            </div>
          </dl>

          <p className="text-xs text-slate-500 leading-relaxed">
            {siteSettings.brandName} —{' '}
            {locale === 'ar'
              ? siteSettings.legalNameAr || 'المصرية للاستشارات'
              : siteSettings.legalName || 'Egyptian For Consultations'}
          </p>
        </div>

        <div className="lg:col-span-7 border border-slate-200 bg-[#F5F7FA] p-7 sm:p-10">
          <h2 className="text-xl font-semibold text-[#0B1F3A] mb-6">{t.contact.formTitle}</h2>

          {refId ? (
            <div className="bg-white border border-slate-200 p-6 space-y-3">
              <h3 className="text-lg font-semibold text-[#0B1F3A]">{t.contact.successTitle}</h3>
              <p className="text-sm font-mono font-semibold text-[#174A8B] tabular-nums">
                {t.rfp.referenceLabel}: {refId}
              </p>
              <p className="text-sm text-slate-600">{t.contact.successBody}</p>
              {emailResult && (
                <p className={`text-xs border px-3.5 py-2.5 leading-relaxed ${
                  emailResult.status === 'sent' || emailResult.status === 'delivered'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}>
                  {emailResult.status === 'sent' || emailResult.status === 'delivered'
                    ? t.rfp.emailStatusSent
                    : !emailResult.configured
                      ? t.rfp.emailStatusUnconfigured
                      : t.rfp.emailStatusFailed}
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  setIdempotencyKey(generateIdempotencyKey());
                  setRefId('');
                  setEmailResult(null);
                }}
                className="text-xs font-medium text-[#174A8B] underline cursor-pointer pt-1"
              >
                {locale === 'ar' ? 'إرسال استفسار آخر' : 'Send another inquiry'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Hidden honeypot for spam bots */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="c-website">Leave empty</label>
                <input
                  id="c-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-medium text-slate-700 mb-1">
                    {t.contact.fullName} *
                  </label>
                  <input
                    id="c-name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-xs font-medium text-slate-700 mb-1">
                    {t.contact.email} *
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-company" className="block text-xs font-medium text-slate-700 mb-1">
                    {t.contact.company}
                  </label>
                  <input
                    id="c-company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                  />
                </div>
                <div>
                  <label htmlFor="c-phone" className="block text-xs font-medium text-slate-700 mb-1">
                    {t.contact.phoneOptional}
                  </label>
                  <input
                    id="c-phone"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="c-topic" className="block text-xs font-medium text-slate-700 mb-1">
                  {t.contact.serviceTopic}
                </label>
                <input
                  id="c-topic"
                  value={serviceTopic}
                  onChange={(e) => setServiceTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                />
              </div>
              <div>
                <label htmlFor="c-message" className="block text-xs font-medium text-slate-700 mb-1">
                  {t.contact.message} *
                </label>
                <textarea
                  id="c-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                />
              </div>
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="mt-0.5"
                />
                <span>{t.contact.privacyAck}</span>
              </label>
              {error && (
                <div role="alert" className="text-xs text-red-800 bg-red-50 border border-red-200 px-3.5 py-2.5">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#174A8B] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? t.contact.sending : t.contact.send}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
