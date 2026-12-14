import { useTheme } from '../context/ThemeContext';

interface BrandLogoProps {
  variant?: 'light' | 'dark' | 'auto';
  compact?: boolean;
}

/**
 * Clean flat geometric Innovative Titans logo matching the brand emblem:
 * Crisp T top bar & stem + purple angled base wings + vertical purple divider + stacked wordmark.
 */
export function BrandLogo({ variant = 'auto', compact = false }: BrandLogoProps) {
  const { theme } = useTheme();
  const resolved = variant === 'auto' ? theme : variant;
  const mainInk = resolved === 'dark' ? '#FFFFFF' : '#0B0F1A';
  const subInk = resolved === 'dark' ? '#CBD5E1' : '#475569';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 68 48"
        className={compact ? 'h-7 w-10 shrink-0' : 'h-8 w-11 shrink-0'}
        aria-hidden="true"
      >
        {/* Flat geometric T */}
        <path d="M5 7H63L55 17H39V41H29V17H13L5 7Z" fill={mainInk} />
        {/* Left & Right flat purple angled wings */}
        <path d="M7 31H24V41H2L7 31Z" fill="#7C3AED" />
        <path d="M44 31H61L66 41H44V31Z" fill="#7C3AED" />
      </svg>

      <div className="h-7 w-[2px] rounded-full bg-[#7C3AED]" aria-hidden="true" />

      <div className="flex flex-col leading-none">
        <span
          className="text-[9px] font-bold uppercase tracking-[0.28em]"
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
