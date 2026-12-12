import { Link } from 'react-router-dom';
import { MessageCircle, Phone, Mail, MapPin, Clock } from 'lucide-react';
import { ElqyraMonogram } from './ElqyraLogo';
import {
  ELQYRA_CONFIG,
  NAV_ITEMS,
  buildWhatsAppUrl,
  buildTelUrl,
  buildMailtoUrl
} from '../config/elqyraConfig';

export default function Footer({ onOpenLegal }) {
  return (
    <footer className="mt-auto border-t border-[#DCE8E6] bg-white text-[#12171A]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {/* Column 1: Left-Aligned Enterprise Horizontal Brand Lockup */}
          <div className="flex flex-col items-start text-left">
            <Link
              to="/"
              aria-label={`${ELQYRA_CONFIG.companyName} Home`}
              className="flex items-center gap-3.5 text-left rounded-xl focus:outline-none focus:ring-2 focus:ring-[#008B74]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DCE8E6] bg-[#EFF9F7] shadow-xs">
                <ElqyraMonogram idPrefix="footer-brand" className="h-7 w-7" />
              </div>
              <div className="flex flex-col">
                <span className="font-heading text-xl font-extrabold tracking-tight text-[#12171A] leading-none">
                  ELQYRA
                </span>
                <span className="mt-1 text-[11px] font-bold tracking-[0.22em] text-[#008B74] uppercase leading-none">
                  TECHNOLOGIES
                </span>
              </div>
            </Link>

            <p className="mt-4 max-w-xs text-sm text-[#4A585D] leading-relaxed">
              Engineering reliable web platforms, practical AI workflows, and industry-ready campus
              bootcamps from Coimbatore, Tamil Nadu.
            </p>

            <p className="mt-3 text-xs font-medium text-[#054E41]">
              {ELQYRA_CONFIG.location}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#032E26]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4A585D]">
              {NAV_ITEMS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="transition-colors hover:text-[#008B74]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Our Services */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#032E26]">
              Our Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4A585D]">
              {[
                {
                  label: 'Website Development',
                  service: 'Software, Web, Mobile & AI Engineering',
                  hover: 'hover:text-[#008B74]'
                },
                {
                  label: 'Web Applications',
                  service: 'Software, Web, Mobile & AI Engineering',
                  hover: 'hover:text-[#008B74]'
                },
                {
                  label: 'Mobile Applications',
                  service: 'Software, Web, Mobile & AI Engineering',
                  hover: 'hover:text-[#008B74]'
                },
                {
                  label: 'AI Solutions',
                  service: 'Software, Web, Mobile & AI Engineering',
                  hover: 'hover:text-[#0284C7]'
                },
                {
                  label: 'Digital Marketing',
                  service: 'Digital Marketing, Local SEO & Brand Growth',
                  hover: 'hover:text-[#D97706]'
                },
                {
                  label: 'Academy Training',
                  service: 'Academy & College Technical Training Collaborations',
                  hover: 'hover:text-[#4F46E5]'
                }
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to="/services"
                    state={{ highlightService: item.service }}
                    className={`transition-colors ${item.hover}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Solutions & Platforms */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#032E26]">
              Solutions & Platforms
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4A585D]">
              {[
                { label: 'Travel & Booking Portals', to: '/solutions', hover: 'hover:text-[#008B74]' },
                { label: 'Multilingual Voice AI', to: '/solutions', hover: 'hover:text-[#0284C7]' },
                { label: 'Outreach Automation Suite', to: '/solutions', hover: 'hover:text-[#D97706]' },
                { label: 'Campus Tech Bootcamps', to: '/academy', hover: 'hover:text-[#4F46E5]' },
                { label: 'Engagement Packages', to: '/pricing', hover: 'hover:text-[#008B74]' }
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={`transition-colors ${item.hover}`}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: Contact */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#032E26]">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#4A585D]">
              <li>
                <a
                  href={buildWhatsAppUrl('Hello ELQYRA TECHNOLOGIES, I would like to connect.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 hover:text-[#008B74] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#008B74]" />
                  <span>WhatsApp: {ELQYRA_CONFIG.whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={buildTelUrl()}
                  className="flex items-start gap-2.5 hover:text-[#0284C7] transition-colors"
                >
                  <Phone className="w-4 h-4 mt-0.5 shrink-0 text-[#0284C7]" />
                  <span>{ELQYRA_CONFIG.whatsappDisplay}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 mt-0.5 shrink-0 text-[#4F46E5]" />
                <div className="min-w-0">
                  <a
                    href={buildMailtoUrl('Inquiry — ELQYRA TECHNOLOGIES', '')}
                    className="break-all sm:break-normal hover:text-[#4F46E5] transition-colors block"
                  >
                    {ELQYRA_CONFIG.email}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#008B74]" />
                <span>{ELQYRA_CONFIG.location}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 mt-0.5 shrink-0 text-[#008B74]" />
                <span>{ELQYRA_CONFIG.operatingSchedule}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Compact Bottom Legal Bar */}
      <div className="border-t border-[#DCE8E6] bg-[#F7FAFA]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs text-[#4A585D] sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {ELQYRA_CONFIG.copyrightYear} {ELQYRA_CONFIG.companyName}. All Rights Reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-[#008B74] transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-[#008B74] transition-colors"
            >
              Terms & Conditions
            </button>
            <Link
              to="/admin"
              className="text-[#4A585D]/80 hover:text-[#008B74] transition-colors font-medium"
            >
              Founder Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
