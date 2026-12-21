import type { ClientRequestRecord, Locale } from '../types/domain';

export function formatCairoDateTime(iso: string | undefined, locale: Locale = 'en'): string {
  if (!iso) return '—';
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return iso;
    return (
      new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
        timeZone: 'Africa/Cairo',
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(dt) + (locale === 'ar' ? ' (توقيت القاهرة)' : ' (Cairo)')
    );
  } catch {
    return iso;
  }
}

export function formatCairoDateShort(iso: string | undefined): string {
  if (!iso) return '—';
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return iso.slice(0, 10);
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Cairo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(dt);
  } catch {
    return iso.slice(0, 10);
  }
}

/**
 * Escapes a single CSV field (RFC 4180) and neutralizes spreadsheet formula
 * injection when untrusted strings begin with =, +, -, @, tab, or CR.
 */
export function csvCell(value: unknown): string {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildClientRequestsCsv(requests: ClientRequestRecord[]): string {
  const headers = [
    'Reference ID',
    'Request Type',
    'Status',
    'Client Name',
    'Company',
    'Email',
    'Phone',
    'Requested Service',
    'Language',
    'Submitted (Africa/Cairo)',
    'Updated (Africa/Cairo)',
    'Email Notification Status',
    'Email Provider Message ID',
    'Attachments Count',
    'Attachment Names',
    'Internal Notes Count',
    'Replies Count',
    'Request Details',
  ];

  const rows = requests.map((r) => [
    csvCell(r.referenceId),
    csvCell(r.requestType),
    csvCell(r.status),
    csvCell(r.customerName),
    csvCell(r.companyName || ''),
    csvCell(r.customerEmail),
    csvCell(r.phoneNumber || ''),
    csvCell(r.serviceTitle || ''),
    csvCell(r.locale),
    csvCell(formatCairoDateTime(r.createdAt, 'en')),
    csvCell(formatCairoDateTime(r.updatedAt, 'en')),
    csvCell(r.notificationStatus || ''),
    csvCell(r.notificationMessageId || ''),
    csvCell((r.attachments || []).length),
    csvCell((r.attachments || []).map((a) => a.originalName).join('; ')),
    csvCell((r.notes || []).length),
    csvCell((r.replies || []).length),
    csvCell(r.projectDetails || ''),
  ]);

  // Prepend UTF-8 BOM so Microsoft Excel opens Arabic text correctly
  return '\uFEFF' + [headers.map(csvCell).join(','), ...rows.map((cols) => cols.join(','))].join('\r\n');
}
