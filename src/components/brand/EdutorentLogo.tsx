import { useState } from 'react';

export const EDUTORENT_LOGO_SRC = '/edutorent-logo.png';

export type EdutorentLogoSize = 'mark' | 'sm' | 'md' | 'lg';
export type EdutorentLogoSurface = 'auto' | 'dark' | 'blue' | 'light';

interface EdutorentLogoProps {
  size?: EdutorentLogoSize;
  /**
   * - `auto` (default): Wraps in a Brand Navy (`bg-[#081C5C]`) badge in Light Mode
   *   and renders directly with transparent background in Dark Mode.
   * - `dark` / `blue`: Fixed dark or navy surface — renders directly with no badge.
   * - `light`: Fixed light/white surface — always wraps in a Brand Navy (`bg-[#081C5C]`) badge.
   */
  surface?: EdutorentLogoSurface;
  className?: string;
}

const IMAGE_SIZE_CLASSES: Record<EdutorentLogoSize, string> = {
  mark: 'h-4 w-auto max-w-[96px]',
  sm: 'h-5 w-auto max-w-[116px]',
  md: 'h-6 w-auto max-w-[140px]',
  lg: 'h-9 sm:h-10 w-auto max-w-[200px]',
};

const BADGE_PADDING_CLASSES: Record<EdutorentLogoSize, string> = {
  mark: 'px-2.5 py-1.5 rounded-lg',
  sm: 'px-3 py-1.5 rounded-xl',
  md: 'px-3.5 py-2 rounded-xl',
  lg: 'px-4 py-2.5 rounded-2xl',
};

export function EdutorentLogo({
  size = 'sm',
  surface = 'auto',
  className = '',
}: EdutorentLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const isFixedDark = surface === 'dark' || surface === 'blue';
  const isFixedLight = surface === 'light';

  const containerClasses = isFixedDark
    ? 'inline-flex items-center justify-center whitespace-nowrap shrink-0 select-none'
    : isFixedLight
    ? `inline-flex items-center justify-center bg-[#081C5C] shadow-sm whitespace-nowrap shrink-0 select-none ${BADGE_PADDING_CLASSES[size]}`
    : `inline-flex items-center justify-center bg-[#081C5C] shadow-sm dark:bg-transparent dark:shadow-none dark:p-0 whitespace-nowrap shrink-0 select-none ${BADGE_PADDING_CLASSES[size]}`;

  return (
    <span className={`${containerClasses} ${className}`}>
      {!imgFailed ? (
        <img
          src={EDUTORENT_LOGO_SRC}
          alt="Edutorent"
          onError={() => setImgFailed(true)}
          className={`block object-contain shrink-0 ${IMAGE_SIZE_CLASSES[size]}`}
        />
      ) : (
        <span className="font-display text-sm font-extrabold tracking-tight text-white">
          Edutorent
        </span>
      )}
    </span>
  );
}
