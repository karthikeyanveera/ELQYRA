import { useId } from 'react';
import { ELQYRA_CONFIG } from '../config/elqyraConfig';

export function ElqyraMonogram({ idPrefix, className = 'w-11 h-11' }) {
  const topGrad = `${idPrefix}-top`;
  const midGrad = `${idPrefix}-mid`;
  const botGrad = `${idPrefix}-bot`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={topGrad} x1="10" y1="10" x2="54" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#032E26" />
          <stop offset="60%" stopColor="#054E41" />
          <stop offset="100%" stopColor="#008B74" />
        </linearGradient>
        <linearGradient id={midGrad} x1="8" y1="24" x2="50" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#054E41" />
          <stop offset="55%" stopColor="#008B74" />
          <stop offset="100%" stopColor="#00C89E" />
        </linearGradient>
        <linearGradient id={botGrad} x1="12" y1="40" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#008B74" />
          <stop offset="55%" stopColor="#00C89E" />
          <stop offset="100%" stopColor="#00DCA8" />
        </linearGradient>
      </defs>

      <path
        d="M15 21 C18 11, 31 8, 49 12 C52 12.7, 52.5 16.5, 49 18.2 C38 23.2, 26 19.5, 19.5 26 C16.8 28.7, 13.8 24.8, 15 21 Z"
        fill={`url(#${topGrad})`}
      />
      <path
        d="M11 33.5 C13.5 25.5, 27 24.5, 42.5 29.5 C45.2 30.4, 45 34.4, 41.8 35.6 C31.5 39.4, 21.5 36.2, 15.2 40.5 C12.5 42.3, 9.8 37.5, 11 33.5 Z"
        fill={`url(#${midGrad})`}
      />
      <path
        d="M15.5 47.5 C19.5 41.2, 31.5 41.5, 49.5 45.2 C52.6 45.8, 52.8 50.2, 49.2 51.8 C36.5 57.5, 22.5 55.8, 15.5 47.5 Z"
        fill={`url(#${botGrad})`}
      />
    </svg>
  );
}

function ElqyraWordmark({ showTagline = true, align = 'left' }) {
  const isCentered = align === 'center';

  return (
    <div className={`flex flex-col ${isCentered ? 'items-center text-center' : 'items-start text-left'}`}>
      <div
        className="flex items-center font-heading font-extrabold tracking-[0.06em] text-[#12171A] leading-none select-none"
        aria-label={ELQYRA_CONFIG.companyName}
      >
        <span className="text-[1.28rem] sm:text-[1.35rem]">EL</span>
        <svg
          viewBox="0 0 24 24"
          className="w-[1.22em] h-[1.22em] -mx-[0.03em] inline-block align-middle"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="11" cy="11.5" r="7.2" stroke="#12171A" strokeWidth="3.2" />
          <path d="M13 13.8 L20.5 21" stroke="#008B74" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
        <span className="text-[1.28rem] sm:text-[1.35rem]">YR</span>
        <svg
          viewBox="0 0 22 24"
          className="w-[1.1em] h-[1.22em] -ml-[0.02em] inline-block align-middle"
          fill="none"
          aria-hidden="true"
        >
          <path d="M11 2.6 L20 20.5 H16.1 L14.1 16.2 H7.9 L5.9 20.5 H2 L11 2.6 Z" fill="#12171A" />
          <polygon points="11,8.8 8.7,13.6 13.3,13.6" fill="#00C89E" />
        </svg>
      </div>

      <span className="mt-1 font-heading text-[0.62rem] font-bold tracking-[0.34em] text-[#054E41] uppercase leading-none">
        TECHNOLOGIES
      </span>

      {showTagline && (
        <span className="mt-1.5 font-sans text-[0.58rem] font-semibold tracking-[0.14em] text-[#4A585D] uppercase leading-none">
          — {ELQYRA_CONFIG.tagline} —
        </span>
      )}
    </div>
  );
}

export default function ElqyraLogo({ variant = 'horizontal', showTagline = true, className = '' }) {
  const uniqueId = useId().replace(/:/g, '');

  if (variant === 'stacked') {
    return (
      <div className={`inline-flex flex-col items-center gap-2.5 ${className}`}>
        <div className="flex items-center justify-center rounded-2xl bg-[#EFF9F7] border border-[#DCE8E6] p-3 shadow-sm">
          <ElqyraMonogram idPrefix={`elq-${uniqueId}`} className="w-12 h-12" />
        </div>
        <ElqyraWordmark showTagline={showTagline} align="center" />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <ElqyraMonogram idPrefix={`elq-${uniqueId}`} className="w-10 h-10 shrink-0" />
      <ElqyraWordmark showTagline={showTagline} align="left" />
    </div>
  );
}
