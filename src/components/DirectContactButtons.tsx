import { ExternalLink, Mail, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_FACEBOOK_URL } from '../data/companyProfile';
import { isSafeHttpUrl } from '../utils/validation';
import { toTelHref, toWhatsAppHref, WHATSAPP_PREFILL } from '../utils/phone';
import { FacebookIcon } from './FacebookIcon';

interface DirectContactButtonsProps {
  compact?: boolean;
  dark?: boolean;
}

/**
 * Reusable four-channel official ETC contact button bar:
 * Email, WhatsApp, Facebook, Call Now.
 */
export function DirectContactButtons({ compact = false, dark = false }: DirectContactButtonsProps) {
  const { locale, t, siteSettings } = useApp();
  const primaryPhone = siteSettings.primaryPhone || siteSettings.phone || '01004549800';
  const officialEmail = siteSettings.officialEmail || 'etc@etc-et.com';
  const facebookUrl =
    siteSettings.facebookUrl && isSafeHttpUrl(siteSettings.facebookUrl)
      ? siteSettings.facebookUrl
      : OFFICIAL_FACEBOOK_URL;

  const baseBtn = compact
    ? 'inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 text-[11px] sm:text-xs font-semibold leading-tight text-center transition-colors min-h-[40px] min-w-0'
    : 'inline-flex items-center justify-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-semibold leading-tight text-center transition-colors min-h-[44px] min-w-0';

  const navyBtn = dark
    ? 'bg-[#102B50] hover:bg-[#163866] text-white border border-[#E7D5A3]/30 hover:border-[#C9A34E]'
    : 'bg-[#071B34] hover:bg-[#102B50] text-white border border-[#071B34]';

  const goldBtn =
    'bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] border border-[#C9A34E]';

  return (
    <div className={`grid grid-cols-2 ${compact ? 'gap-2' : 'gap-2.5'}`}>
      <a href={`mailto:${officialEmail}`} className={`${baseBtn} ${goldBtn}`}>
        <Mail className={compact ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} aria-hidden="true" />
        <span className="min-w-0">{t.contact.sendEmail}</span>
      </a>
      <a
        href={toWhatsAppHref(primaryPhone, WHATSAPP_PREFILL[locale])}
        target="_blank"
        rel="noopener noreferrer"
        className={`${baseBtn} ${navyBtn}`}
      >
        <MessageCircle
          className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-[#C9A34E] shrink-0`}
          aria-hidden="true"
        />
        <span className="min-w-0">{t.contact.whatsapp}</span>
      </a>
      <a
        href={facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.contact.facebookOpenAria}
        className={`${baseBtn} ${navyBtn}`}
      >
        <FacebookIcon
          className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-[#E7D5A3] shrink-0`}
        />
        <span className="min-w-0">{t.contact.facebook}</span>
        {!compact && <ExternalLink className="w-3 h-3 opacity-70 shrink-0" aria-hidden="true" />}
      </a>
      <a href={toTelHref(primaryPhone)} className={`${baseBtn} ${navyBtn}`}>
        <Phone
          className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-[#C9A34E] shrink-0`}
          aria-hidden="true"
        />
        <span className="min-w-0">{t.contact.callNow}</span>
      </a>
    </div>
  );
}
