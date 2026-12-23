import { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  priority = false,
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  // Reset error state whenever src changes so carousel/dynamic image updates always render
  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#071B34] via-[#102B50] to-[#071B34] text-white/85 p-6 ${className}`}
      >
        <Building2 className="w-8 h-8 mb-2 text-[#C9A34E]/75" strokeWidth={1.5} />
        {fallbackTitle && (
          <span className="text-xs font-medium text-center text-white/75">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
