import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { isSafeHttpUrl } from '../utils/validation';

interface BrandMarkProps {
  inverted?: boolean;
  compact?: boolean;
}

const DEFAULT_LOGO_PATH = '/etc-logo.jpg';

/**
 * Displays the authentic ETC logo (natural dimensions: 1264x848, ratio ~3:2).
 * Uses /etc-logo.jpg as the guaranteed fallback via onError so a broken or stale
 * custom logo URL never exposes visible alt text.
 */
export function BrandMark({ inverted = false, compact = false }: BrandMarkProps) {
  const { locale, siteSettings } = useApp();
  const configuredSrc =
    siteSettings.logoUrl && isSafeHttpUrl(siteSettings.logoUrl)
      ? siteSettings.logoUrl
      : DEFAULT_LOGO_PATH;
  const [logoSrc, setLogoSrc] = useState(configuredSrc);

  useEffect(() => {
    setLogoSrc(configuredSrc);
  }, [configuredSrc]);

  const handleError = () => {
    if (logoSrc !== DEFAULT_LOGO_PATH) {
      setLogoSrc(DEFAULT_LOGO_PATH);
    }
  };

  const altText = locale === 'ar' ? 'شعار ETC' : 'ETC';

  if (inverted) {
    return (
      <span
        className={`inline-flex items-center justify-center bg-white rounded-sm overflow-hidden shrink-0 border border-[#E7D5A3]/40 p-1.5 ${
          compact ? 'h-12 w-[72px]' : 'h-[78px] w-[116px]'
        }`}
      >
        <img
          src={logoSrc}
          alt={altText}
          width={1264}
          height={848}
          decoding="async"
          onError={handleError}
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 ${
        compact ? 'h-10 w-[60px]' : 'h-[56px] w-[84px] sm:h-[60px] sm:w-[90px]'
      }`}
    >
      <img
        src={logoSrc}
        alt={altText}
        width={1264}
        height={848}
        decoding="async"
        onError={handleError}
        referrerPolicy="no-referrer"
        className="h-full w-full object-contain mix-blend-multiply"
      />
    </span>
  );
}
