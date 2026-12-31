import { useState } from 'react';

export const IDENTITY_LOGO_SRC = '/assets/identity-logo-transparent.png';
export const IDENTITY_LOGO_LIGHT_SRC = '/assets/identity-logo-light.png';

export type IdentityLogoSize = 'sm' | 'md' | 'lg' | 'mark';
export type IdentityLogoSurface = 'light' | 'white' | 'blue' | 'dark';

interface IdentityLogoProps {
  size?: IdentityLogoSize;
  surface?: IdentityLogoSurface;
  /** Force native white wordmark + bright yellow-lime icon when placed on a fixed dark surface. */
  onDark?: boolean;
  showProductTag?: boolean;
  subtitle?: string;
  className?: string;
}

const IMAGE_SIZE_CLASSES: Record<IdentityLogoSize, string> = {
  mark: 'h-6 w-auto max-w-[84px]',
  sm: 'h-7 sm:h-8 w-auto max-w-[116px]',
  md: 'h-9 sm:h-10 w-auto max-w-[144px]',
  lg: 'h-12 sm:h-14 w-auto max-w-[196px]',
};

const TEXT_SIZE_CLASSES: Record<IdentityLogoSize, string> = {
  sm: 'text-sm',
  md: 'text-[15px]',
  lg: 'text-lg',
  mark: 'text-sm',
};

export function IdentityLogo({
  size = 'md',
  surface = 'light',
  onDark,
  showProductTag = false,
  subtitle = '',
  className = '',
}: IdentityLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const isForcedDarkSurface = onDark ?? (surface === 'blue' || surface === 'dark');
  const isForcedWhiteSurface = !isForcedDarkSurface && surface === 'white';

  const productTextColor = isForcedDarkSurface
    ? 'text-white'
    : isForcedWhiteSurface
    ? 'text-[#0F172A]'
    : 'text-[#060B23] dark:text-[#F8FAFC]';
  const dividerColor = isForcedDarkSurface
    ? 'bg-white/25'
    : isForcedWhiteSurface
    ? 'bg-slate-300'
    : 'bg-[#DCE4F2] dark:bg-[#4F75FF]/30';

  return (
    <span
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}
    >
      {!imgFailed ? (
        isForcedDarkSurface ? (
          <img
            src={IDENTITY_LOGO_SRC}
            alt="Identity"
            onError={() => setImgFailed(true)}
            data-on-dark="true"
            className={`block object-contain shrink-0 ${IMAGE_SIZE_CLASSES[size]}`}
          />
        ) : isForcedWhiteSurface ? (
          <img
            src={IDENTITY_LOGO_LIGHT_SRC}
            alt="Identity"
            onError={() => setImgFailed(true)}
            className={`block object-contain shrink-0 ${IMAGE_SIZE_CLASSES[size]}`}
          />
        ) : (
          <>
            <img
              src={IDENTITY_LOGO_SRC}
              alt="Identity"
              onError={() => setImgFailed(true)}
              className={`identity-logo-for-dark object-contain shrink-0 ${IMAGE_SIZE_CLASSES[size]}`}
            />
            <img
              src={IDENTITY_LOGO_LIGHT_SRC}
              alt="Identity"
              onError={() => setImgFailed(true)}
              className={`identity-logo-for-light object-contain shrink-0 ${IMAGE_SIZE_CLASSES[size]}`}
            />
          </>
        )
      ) : (
        <span
          className={`font-display text-base font-extrabold tracking-tight ${productTextColor}`}
        >
          Identity
        </span>
      )}

      {showProductTag && size !== 'mark' && Boolean(subtitle.trim()) && (
        <>
          <span className={`h-4 w-px shrink-0 ${dividerColor}`} aria-hidden="true" />
          <span
            className={`font-display font-bold tracking-tight ${TEXT_SIZE_CLASSES[size]} ${productTextColor}`}
          >
            {subtitle}
          </span>
        </>
      )}
    </span>
  );
}
