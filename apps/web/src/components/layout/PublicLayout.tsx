import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Languages, Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useI18n } from '../../context/I18nContext';
import { getDefaultRouteForRole } from '@elqyra/shared';
import { BrandMark, Button } from '../ui/Primitives';

export const SERVICE_NAV_ITEMS = [
  {
    to: '/services/website-development',
    label: 'Website Development',
    summary: 'Responsive corporate sites & modern web apps',
  },
  {
    to: '/services/software-development',
    label: 'Software Development',
    summary: 'Custom business systems & enterprise platforms',
  },
  {
    to: '/services/app-development',
    label: 'App Development',
    summary: 'Cross-platform iOS, Android & mobile products',
  },
  {
    to: '/services/digital-marketing',
    label: 'Digital Marketing',
    summary: 'SEO, performance campaigns & brand growth',
  },
  {
    to: '/services/graphic-design',
    label: 'Graphic Design',
    summary: 'Brand identity, UI/UX & visual systems',
  },
] as const;

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { t, toggleLang } = useI18n();
  const location = useLocation();

  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setServicesOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setServicesOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const isServiceActive = location.pathname.startsWith('/services/');

  const navLinkClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      active
        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <Link to="/" className="shrink-0 flex items-center gap-2">
            <BrandMark />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
            <Link to="/" className={navLinkClass(location.pathname === '/')}>
              {t.home}
            </Link>
            <Link to="/about" className={navLinkClass(location.pathname === '/about')}>
              {t.about}
            </Link>

            {/* Services Dropdown */}
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-expanded={servicesOpen}
                aria-haspopup="menu"
                onClick={() => setServicesOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 ${navLinkClass(isServiceActive || servicesOpen)}`}
              >
                <span>{t.services}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${servicesOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {servicesOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg p-2 z-50"
                >
                  {SERVICE_NAV_ITEMS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      className={`block rounded-lg px-3 py-2.5 transition-colors ${
                        location.pathname === item.to
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                        {item.label}
                      </span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.summary}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link to="/it-academy" className={navLinkClass(location.pathname === '/it-academy')}>
              {t.itAcademy}
            </Link>
            <Link to="/directory" className={navLinkClass(location.pathname === '/directory')}>
              {t.collegeDirectory}
            </Link>
            <Link to="/contact" className={navLinkClass(location.pathname === '/contact')}>
              {t.contact}
            </Link>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Switch Language"
            >
              <Languages className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.languageLabel}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="hidden sm:flex items-center gap-2">
              {user ? (
                <Link to={getDefaultRouteForRole(user.role)}>
                  <Button size="sm">Open Workspace</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="outline" size="sm">
                      {t.signIn}
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button size="sm">{t.getStarted}</Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              className="lg:hidden rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-2">
            <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
              <Link to="/" className={navLinkClass(location.pathname === '/')}>
                {t.home}
              </Link>
              <Link to="/about" className={navLinkClass(location.pathname === '/about')}>
                {t.about}
              </Link>

              <div>
                <button
                  type="button"
                  onClick={() => setMobileServicesOpen((p) => !p)}
                  className={`w-full flex items-center justify-between ${navLinkClass(isServiceActive)}`}
                >
                  <span>{t.services}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${mobileServicesOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {mobileServicesOpen && (
                  <div className="pl-4 mt-1 space-y-1 border-l border-slate-200 dark:border-slate-800 ml-3">
                    {SERVICE_NAV_ITEMS.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={`block rounded-lg px-3 py-1.5 text-xs font-medium ${
                          location.pathname === item.to
                            ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/30'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link to="/it-academy" className={navLinkClass(location.pathname === '/it-academy')}>
                {t.itAcademy}
              </Link>
              <Link to="/directory" className={navLinkClass(location.pathname === '/directory')}>
                {t.collegeDirectory}
              </Link>
              <Link to="/contact" className={navLinkClass(location.pathname === '/contact')}>
                {t.contact}
              </Link>
            </nav>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:hidden gap-2">
              {user ? (
                <Link to={getDefaultRouteForRole(user.role)}>
                  <Button className="w-full" size="sm">
                    Open Workspace
                  </Button>
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login">
                    <Button variant="outline" size="sm" className="w-full">
                      {t.signIn}
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button size="sm" className="w-full">
                      {t.getStarted}
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-10 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-2.5">
            <BrandMark />
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              ELQYRA Technologies &amp; IT Academy — engineering digital products and preparing career-ready talent across partner colleges.
            </p>
            <p className="font-semibold text-indigo-600 dark:text-indigo-400">{t.tagline}</p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Company
            </h3>
            <ul className="space-y-1.5">
              <li>
                <Link to="/" className="hover:text-slate-900 dark:hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-slate-900 dark:hover:text-white">
                  About ELQYRA
                </Link>
              </li>
              <li>
                <Link to="/it-academy" className="hover:text-slate-900 dark:hover:text-white">
                  ELQYRA IT Academy
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-slate-900 dark:hover:text-white">
                  Contact &amp; Enquiries
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Technology Services
            </h3>
            <ul className="space-y-1.5">
              {SERVICE_NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-slate-900 dark:hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Campus Ecosystem
            </h3>
            <ul className="space-y-1.5">
              <li>
                <Link to="/directory" className="hover:text-slate-900 dark:hover:text-white">
                  College Directory
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-slate-900 dark:hover:text-white">
                  Portal Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-slate-900 dark:hover:text-white">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-slate-900 dark:hover:text-white">
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} ELQYRA Technologies &amp; IT Academy.</span>
          <span>Coimbatore • Multi-College SaaS &amp; Enterprise Engineering</span>
        </div>
      </footer>
    </div>
  );
}
