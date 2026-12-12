import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import MotionReveal from './MotionReveal';

/**
 * Standardized Pure Light Mode inner-page header with breadcrumb trail,
 * pill badge, and subtle mint-aurora architectural curves.
 */
export default function PageHeader({
  breadcrumb,
  eyebrow,
  badge,
  badgeIcon: BadgeIcon,
  title,
  subtitle,
  actions
}) {
  return (
    <section className="relative overflow-hidden border-b border-[#DCE8E6] elqyra-hero-spread">
      <div aria-hidden="true" className="elqyra-grid-pattern pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="animate-bg-drift pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(2,132,199,0.12)_0%,rgba(0,200,158,0.10)_50%,transparent_75%)] blur-2xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 240"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
      >
        <path
          d="M-60 200 C 320 110, 760 230, 1500 85"
          stroke="#DCE8E6"
          strokeWidth="1.5"
        />
        <path
          d="M280 240 C 660 150, 1020 220, 1500 135"
          stroke="#008B74"
          strokeOpacity="0.16"
          strokeWidth="1.2"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <MotionReveal>
          {breadcrumb && (
            <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs font-medium">
              <Link
                to="/"
                className="text-[#4A585D] hover:text-[#008B74] transition-colors"
              >
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[#4A585D]" />
              <span className="text-[#054E41] font-semibold">{breadcrumb}</span>
            </nav>
          )}

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              {eyebrow && (
                <span className="block text-xs font-bold uppercase tracking-widest text-[#008B74]">
                  {eyebrow}
                </span>
              )}

              {badge && (
                <span className="inline-flex items-center gap-2 rounded-full border border-[#DCE8E6] bg-white px-3.5 py-1 text-xs font-semibold text-[#054E41] shadow-sm">
                  {BadgeIcon && <BadgeIcon className="w-3.5 h-3.5 text-[#008B74]" />}
                  <span>{badge}</span>
                </span>
              )}

              <h1
                className={`${eyebrow || badge ? 'mt-3.5' : ''} font-heading text-3xl font-extrabold tracking-tight text-[#12171A] break-words sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]`}
              >
                {title}
              </h1>

              {subtitle && (
                <p className="mt-3.5 text-base leading-relaxed text-[#4A585D] sm:text-lg">
                  {subtitle}
                </p>
              )}
            </div>

            {actions && <div className="shrink-0">{actions}</div>}
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
