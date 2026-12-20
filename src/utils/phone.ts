/**
 * Formatting helpers for Egyptian mobile numbers so telephone links,
 * WhatsApp click-to-chat URLs, and bidirectional (LTR/RTL) display stay
 * accurate everywhere.
 */
export const WHATSAPP_PREFILL = {
  en: 'Hello, I would like to inquire about ETC services.',
  ar: 'مرحبًا، أرغب في الاستفسار عن خدمات ETC.',
} as const;

export function normalizeDigits(raw: string): string {
  return (raw || '').replace(/[^\d+]/g, '');
}

function toEgyptE164Digits(raw: string): string {
  const digits = normalizeDigits(raw).replace(/^\+/, '');
  if (!digits) return '';
  if (digits.startsWith('20')) {
    return digits;
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return `20${digits.slice(1)}`;
  }
  return digits;
}

export function toTelHref(raw: string): string {
  const e164 = toEgyptE164Digits(raw);
  return e164 ? `tel:+${e164}` : '';
}

export function toWhatsAppHref(raw: string, message?: string): string {
  const e164 = toEgyptE164Digits(raw);
  if (!e164) return '';
  const base = `https://wa.me/${e164}`;
  const trimmed = message?.trim();
  return trimmed ? `${base}?text=${encodeURIComponent(trimmed)}` : base;
}

export function formatEgyptPhoneIntl(raw: string): string {
  const clean = normalizeDigits(raw).replace(/^\+/, '');
  const local = clean.startsWith('20') && clean.length === 12 ? `0${clean.slice(2)}` : clean;
  if (local.length === 11 && local.startsWith('01')) {
    return `+20 ${local.slice(1, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
  }
  return raw;
}
