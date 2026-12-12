interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

/**
 * Geometric Innovative Titans monogram + wordmark
 * Matches the official purple-and-charcoal/white IT brand emblem.
 */
export function BrandLogo({ variant = 'light', compact = false }: BrandLogoProps) {
  const mainInk = variant === 'dark' ? '#FFFFFF' : '#0F172A';
  const subInk = variant === 'dark' ? '#CBD5E1' : '#475569';

  return (
    <div className="inline-flex items-center gap-2.5">
      <svg
        viewBox="0 0 64 48"
        className={compact ? 'h-7 w-9 shrink-0' : 'h-8 w-10 shrink-0'}
        aria-hidden="true"
      >
        <path
          d="M4 6H60L53 16H37V42H27V16H11L4 6Z"
          fill={mainInk}
        />
        <path d="M6 31H23V42H1L6 31Z" fill="#7C3AED" />
        <path d="M41 31H58L63 42H41V31Z" fill="#7C3AED" />
      </svg>

      <div className="h-7 w-[2px] rounded-full bg-[#7C3AED]" aria-hidden="true" />

      <div className="flex flex-col leading-none">
        <span
          className="text-[9px] font-bold uppercase tracking-[0.26em]"
          style={{ color: subInk }}
        >
          INNOVATIVE
        </span>
        <span
          className="mt-0.5 text-sm sm:text-base font-black tracking-tight"
          style={{ color: mainInk }}
        >
          TITANS
        </span>
      </div>
    </div>
  );
}
