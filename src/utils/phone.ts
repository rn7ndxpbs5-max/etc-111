/**
 * Formatting helpers for Egyptian mobile numbers so telephone links and
 * bidirectional (LTR/RTL) display stay accurate everywhere.
 */
export function normalizeDigits(raw: string): string {
  return (raw || '').replace(/[^\d+]/g, '');
}

export function toTelHref(raw: string): string {
  const digits = normalizeDigits(raw).replace(/^\+/, '');
  if (!digits) return '';
  if (digits.startsWith('20')) {
    return `tel:+${digits}`;
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return `tel:+20${digits.slice(1)}`;
  }
  return `tel:+${digits}`;
}

export function formatEgyptPhoneIntl(raw: string): string {
  const clean = normalizeDigits(raw).replace(/^\+/, '');
  const local = clean.startsWith('20') && clean.length === 12 ? `0${clean.slice(2)}` : clean;
  if (local.length === 11 && local.startsWith('01')) {
    return `+20 ${local.slice(1, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
  }
  return raw;
}
