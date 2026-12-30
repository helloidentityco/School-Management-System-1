'use client';

import { useState } from 'react';

export const IDENTITY_LOGO_SRC = '/assets/aistudio/Identity_Logo_on_Blue_c69bd41f.png';

export type IdentityLogoSize = 'sm' | 'md' | 'lg' | 'mark';
export type IdentityLogoSurface = 'light' | 'blue';

interface IdentityLogoProps {
  size?: IdentityLogoSize;
  surface?: IdentityLogoSurface;
  showProductTag?: boolean;
  subtitle?: string;
  className?: string;
}

const CONTAINER_SIZE_CLASSES: Record<IdentityLogoSize, string> = {
  sm: 'h-9 w-[92px] rounded-lg',
  md: 'h-11 w-[116px] rounded-xl',
  lg: 'h-16 w-[168px] rounded-2xl',
  mark: 'h-10 w-10 rounded-xl',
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
  showProductTag = false,
  subtitle = '',
  className = '',
}: IdentityLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const surfaceRingClass =
    surface === 'blue'
      ? 'ring-1 ring-white/25 shadow-md'
      : 'ring-1 ring-[#0023BC]/15 shadow-xs';

  const productTextColor = surface === 'blue' ? 'text-white' : 'text-[#000000]';
  const dividerColor = surface === 'blue' ? 'bg-white/25' : 'bg-slate-200';

  return (
    <span
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}
    >
      <span
        className={`inline-flex items-center justify-center overflow-hidden bg-[#0328AD] shrink-0 ${CONTAINER_SIZE_CLASSES[size]} ${surfaceRingClass}`}
      >
        {!imgFailed ? (
          <img
            src={IDENTITY_LOGO_SRC}
            alt="Identity Logo"
            onError={() => setImgFailed(true)}
            className={
              size === 'mark'
                ? 'h-full w-full object-contain shrink-0'
                : 'w-full aspect-square object-contain shrink-0'
            }
          />
        ) : (
          <span className="font-display text-sm font-bold tracking-tight text-white">
            Identity
          </span>
        )}
      </span>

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
