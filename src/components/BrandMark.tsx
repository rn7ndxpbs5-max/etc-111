import { useApp } from '../context/AppContext';
import { isSafeHttpUrl } from '../utils/validation';

interface BrandMarkProps {
  inverted?: boolean;
  compact?: boolean;
}

const DEFAULT_LOGO_PATH = '/etc-logo.jpg';

/**
 * Displays the official ETC (Egyptian Tax For Consultation) logo.
 * On dark navy backgrounds (`inverted`), the logo sits cleanly inside a crisp
 * white plate so the metallic navy and gold artwork retains full contrast.
 * Slight internal scale trims the source image's outer whitespace cleanly.
 */
export function BrandMark({ inverted = false, compact = false }: BrandMarkProps) {
  const { siteSettings } = useApp();
  const logoSrc =
    siteSettings.logoUrl && isSafeHttpUrl(siteSettings.logoUrl)
      ? siteSettings.logoUrl
      : DEFAULT_LOGO_PATH;

  if (inverted) {
    return (
      <span
        className={`inline-flex items-center justify-center bg-white overflow-hidden shrink-0 ${
          compact ? 'h-12 w-[108px]' : 'h-[78px] w-[166px]'
        }`}
      >
        <img
          src={logoSrc}
          alt={siteSettings.brandName}
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain scale-[1.28]"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 ${
        compact ? 'h-10 w-[88px]' : 'h-[58px] w-[124px]'
      }`}
    >
      <img
        src={logoSrc}
        alt={siteSettings.brandName}
        referrerPolicy="no-referrer"
        className="h-full w-full object-contain scale-[1.28] mix-blend-multiply"
      />
    </span>
  );
}
