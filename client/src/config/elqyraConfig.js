export const ELQYRA_CONFIG = {
  companyName: 'ELQYRA TECHNOLOGIES',
  shortBrandName: 'ELQYRA',
  tagline: 'INNOVATE • DEVELOP • GROW',
  founderName: 'Karthikeyan V',
  founderTitle: 'Founder & Principal Architect',
  businessStructure: 'Sole Proprietorship',
  location: 'Coimbatore, Tamil Nadu, India',
  shortLocation: 'Coimbatore, Tamil Nadu',
  operatingSchedule: 'Monday – Saturday',
  whatsappNumber: '918531803653',
  whatsappDisplay: '+91 85318 03653',
  phoneTel: '+918531803653',
  email: 'elqra1407@gmail.com',
  trackRecordHighlight: '3+ Completed Projects',
  copyrightYear: '2026'
};

export const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Academy', to: '/academy' },
  { label: 'Solutions', to: '/solutions' },
  { label: 'Packages', to: '/pricing' },
  { label: 'Careers', to: '/careers' },
  { label: 'Contact', to: '/contact' }
];

export function buildWhatsAppUrl(message) {
  const encoded = encodeURIComponent(message || '');
  return `https://wa.me/${ELQYRA_CONFIG.whatsappNumber}?text=${encoded}`;
}

export function buildTelUrl() {
  return `tel:${ELQYRA_CONFIG.phoneTel}`;
}

export function buildMailtoUrl(subject, body) {
  const encodedSubject = encodeURIComponent(subject || '');
  const encodedBody = encodeURIComponent(body || '');
  return `mailto:${ELQYRA_CONFIG.email}?subject=${encodedSubject}&body=${encodedBody}`;
}

export function formatInr(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}
