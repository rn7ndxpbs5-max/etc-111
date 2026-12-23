import { useState } from 'react';
import type { Locale } from '../types/domain';
import { getPartnerIndustryLabel, type PartnerRecord } from '../data/partnersCatalog';

interface PartnerLogoCardProps {
  partner: PartnerRecord;
  locale: Locale;
  showCaption?: boolean;
  compact?: boolean;
  tabIndex?: number;
}

/**
 * Clean, distortion-free authentic partner logo card.
 * Preserves original colors, typography, and aspect ratio via object-contain.
 */
export function PartnerLogoCard({
  partner,
  locale,
  showCaption = false,
  compact = false,
  tabIndex,
}: PartnerLogoCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isAr = locale === 'ar';
  const displayName = isAr ? partner.nameAr : partner.name;
  const industryLabel = getPartnerIndustryLabel(partner.industry, locale);
  const altText = isAr ? `شعار ${partner.nameAr}` : `${partner.name} logo`;

  return (
    <div
      tabIndex={tabIndex}
      className={`partner-logo-card group relative flex flex-col justify-between bg-white border border-slate-200/90 overflow-hidden ${
        compact
          ? 'w-[186px] sm:w-[214px] h-[106px] sm:h-[116px] shrink-0 px-5 py-4'
          : 'h-full p-5 sm:p-6'
      }`}
    >
      <span
        aria-hidden="true"
        className="partner-card-gold-bar absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#C9A34E] via-[#E7D5A3] to-[#C9A34E]"
      />

      <div
        className={`flex items-center justify-center w-full ${
          compact ? 'h-full' : 'h-[88px] sm:h-[96px]'
        }`}
      >
        {partner.logo && !imgFailed ? (
          <img
            src={partner.logo}
            alt={altText}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="max-h-full max-w-full w-auto h-auto object-contain select-none transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <span className="text-center text-sm font-semibold text-[#071B34] leading-snug px-2">
            {displayName}
          </span>
        )}
      </div>

      {showCaption && (
        <div className="pt-4 mt-4 border-t border-slate-100 text-center">
          <p className="text-xs sm:text-[13px] font-semibold text-[#071B34] leading-snug">
            {displayName}
          </p>
          {industryLabel && (
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              {industryLabel}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
