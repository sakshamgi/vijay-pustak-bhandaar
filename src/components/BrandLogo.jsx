import { STORE_CONFIG } from '../config/store';

export function BrandLogo({ variant = 'light', compact = false }) {
  const isDarkSurface = variant === 'dark';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Custom original open-book + rising nib emblem */}
      <span
        className={`relative flex items-center justify-center rounded-xl shrink-0 shadow-sm ${
          compact ? 'w-9 h-9' : 'w-10 h-10 sm:w-11 sm:h-11'
        } ${
          isDarkSurface
            ? 'bg-white/10 ring-1 ring-white/20 text-saffron-400'
            : 'bg-brand-900 ring-1 ring-brand-800 text-saffron-400'
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          className={compact ? 'w-6 h-6' : 'w-7 h-7'}
          fill="none"
          aria-hidden="true"
        >
          {/* Open book left & right pages */}
          <path
            d="M6 12.5C9.5 11.2 13.8 11.6 18 14C22.2 11.6 26.5 11.2 30 12.5V26.5C26.4 25.3 22.1 25.7 18 28C13.9 25.7 9.6 25.3 6 26.5V12.5Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinejoin="round"
            fill={isDarkSurface ? 'rgba(255,255,255,0.06)' : 'rgba(251,191,36,0.12)'}
          />
          <path d="M18 14V28" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          {/* Quill / bookmark diamond accent rising above spine */}
          <path
            d="M18 4.8L20.8 8.8L18 11.6L15.2 8.8L18 4.8Z"
            fill="#FBBF24"
          />
          {/* Subtle page lines */}
          <path d="M10 17.5C12 17 13.8 17.2 15.2 18" stroke="white" strokeOpacity="0.65" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M10 21C12 20.5 13.8 20.7 15.2 21.5" stroke="white" strokeOpacity="0.45" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M26 17.5C24 17 22.2 17.2 20.8 18" stroke="white" strokeOpacity="0.65" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M26 21C24 20.5 22.2 20.7 20.8 21.5" stroke="white" strokeOpacity="0.45" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </span>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${
            compact ? 'text-[16px]' : 'text-[17px] sm:text-[19px]'
          } ${isDarkSurface ? 'text-white' : 'text-brand-900'}`}
        >
          {STORE_CONFIG.name}
        </span>
        <span
          className={`mt-1 flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium tracking-wide ${
            isDarkSurface ? 'text-brand-200' : 'text-slate-500'
          }`}
        >
          <span className="font-devanagari">{STORE_CONFIG.nameHindi}</span>
          <span aria-hidden="true" className="opacity-50">•</span>
          <span>Ratanpura, Mau</span>
        </span>
      </span>
    </span>
  );
}
