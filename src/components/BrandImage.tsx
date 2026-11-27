import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { sanitizeUrl } from '../utils/commerce';

interface BrandImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function BrandImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: BrandImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeUrl(src);

  if (failed || !safeSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#3A170F] via-[#28100A] to-[#1A0B07] text-[#FFC928] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <UtensilsCrossed className="w-8 h-8 mb-2 opacity-80" aria-hidden="true" />
        <span className="text-xs font-bold text-[#FFF2D9]/90 line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
