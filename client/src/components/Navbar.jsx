import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, MessageCircle, Mail } from 'lucide-react';
import ElqyraLogo from './ElqyraLogo';
import {
  ELQYRA_CONFIG,
  NAV_ITEMS,
  buildWhatsAppUrl,
  buildMailtoUrl
} from '../config/elqyraConfig';

export default function Navbar() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navContainerRef = useRef(null);
  const itemRefs = useRef({});
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 20);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useLayoutEffect(() => {
    const updateActivePill = () => {
      const container = navContainerRef.current;
      const activeKey = NAV_ITEMS.some((item) => item.to === pathname) ? pathname : '/';
      const activeEl = itemRefs.current[activeKey];

      if (!container || !activeEl) {
        setPillStyle((prev) => ({ ...prev, opacity: 0 }));
        return;
      }

      const nextLeft = activeEl.offsetLeft;
      const nextWidth = activeEl.offsetWidth;
      setPillStyle({ left: nextLeft, width: nextWidth, opacity: 1 });
    };

    updateActivePill();

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) updateActivePill();
      });
    }

    let observer;
    if (typeof ResizeObserver !== 'undefined' && navContainerRef.current) {
      observer = new ResizeObserver(() => {
        updateActivePill();
      });
      observer.observe(navContainerRef.current);
      Object.values(itemRefs.current).forEach((el) => {
        if (el) observer.observe(el);
      });
    }

    window.addEventListener('resize', updateActivePill);
    return () => {
      cancelled = true;
      if (observer) observer.disconnect();
      window.removeEventListener('resize', updateActivePill);
    };
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-40 bg-white/90 backdrop-blur-xl transition-shadow duration-300 ${
        scrolled
          ? 'shadow-[0_10px_30px_-10px_rgba(3,46,38,0.10),0_2px_8px_-2px_rgba(2,132,199,0.06)]'
          : ''
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="focus:outline-none focus:ring-2 focus:ring-[#008B74] rounded-xl"
          aria-label="ELQYRA TECHNOLOGIES Home"
        >
          <ElqyraLogo variant="horizontal" showTagline={false} />
        </Link>

        {/* Desktop Navigation with Smooth Gliding Active Pill */}
        <nav
          ref={navContainerRef}
          aria-label="Primary Navigation"
          className="relative hidden lg:flex items-center gap-1"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 rounded-xl bg-gradient-to-r from-[#EFF9F7] to-[#E0F2FE]/65 shadow-[inset_0_0_0_1px_rgba(0,139,116,0.18)] transition-[left,width,opacity] duration-300 ease-out"
            style={{
              left: `${pillStyle.left}px`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#008B74] via-[#0284C7] to-[#4F46E5] transition-[left,width,opacity] duration-300 ease-out"
            style={{
              left: `${pillStyle.left + 12}px`,
              width: `${Math.max(pillStyle.width - 24, 0)}px`,
              opacity: pillStyle.opacity
            }}
          />

          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              ref={(el) => {
                itemRefs.current[item.to] = el;
              }}
              className={({ isActive }) =>
                `relative z-10 rounded-xl px-3.5 py-2 text-sm transition-colors duration-200 whitespace-nowrap ${
                  isActive
                    ? 'text-[#032E26] font-semibold'
                    : 'text-[#4A585D] font-medium hover:text-[#12171A]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link to="/contact" className="elqyra-btn-primary rounded-full py-2.5 px-5 text-xs sm:text-sm">
            Start a Project
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DCE8E6] bg-white p-2 text-[#12171A] hover:bg-[#EFF9F7] transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Subtle Luminous Bottom Hairline Gradient */}
      <div
        aria-hidden="true"
        className="h-[1px] w-full"
        style={{
          background:
            'linear-gradient(90deg, #DCE8E6 0%, rgba(0, 200, 158, 0.45) 35%, rgba(2, 132, 199, 0.35) 70%, #DCE8E6 100%)'
        }}
      />

      {/* Smooth Mobile Slide-Down Drawer */}
      <div
        id="mobile-nav-drawer"
        className={`lg:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          mobileOpen ? 'grid-rows-[1fr] opacity-100 border-t border-[#DCE8E6]' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden bg-white/95 backdrop-blur-xl">
          <div className="px-4 py-4">
            <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#EFF9F7] text-[#032E26] font-semibold border-l-4 border-[#008B74]'
                        : 'text-[#4A585D] hover:bg-[#F7FAFA] hover:text-[#12171A]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 pt-4 border-t border-[#DCE8E6] space-y-2.5">
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="elqyra-btn-primary w-full rounded-full"
              >
                Start a Project
                <ArrowRight className="w-4 h-4" />
              </Link>
              <div className="grid grid-cols-1 gap-2 xs:grid-cols-2">
                <a
                  href={buildWhatsAppUrl('Hello ELQYRA TECHNOLOGIES, I would like to discuss a project.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="elqyra-btn-secondary w-full rounded-xl text-xs"
                >
                  <MessageCircle className="w-4 h-4 text-[#008B74] shrink-0" />
                  <span>{ELQYRA_CONFIG.whatsappDisplay}</span>
                </a>
                <a
                  href={buildMailtoUrl('Project Inquiry — ELQYRA TECHNOLOGIES', '')}
                  onClick={() => setMobileOpen(false)}
                  className="elqyra-btn-secondary w-full rounded-xl text-xs"
                >
                  <Mail className="w-4 h-4 text-[#4F46E5] shrink-0" />
                  <span className="truncate">{ELQYRA_CONFIG.email}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
