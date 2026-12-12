import { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LegalModal from './components/LegalModal';
import Toast from './components/Toast';
import Home from './pages/Home';
import { ELQYRA_CONFIG } from './config/elqyraConfig';

const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const Academy = lazy(() => import('./pages/Academy'));
const Solutions = lazy(() => import('./pages/Solutions'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Careers = lazy(() => import('./pages/Careers'));
const Contact = lazy(() => import('./pages/Contact'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

function RouteSuspenseFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page content"
      className="flex min-h-[60vh] items-center justify-center bg-[#F7FAFA]/80 px-4 py-16"
    >
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#DCE8E6] bg-white px-7 py-5 shadow-card">
        <span className="h-7 w-7 animate-spin rounded-full border-[2.5px] border-[#DCE8E6] border-t-[#008B74]" />
        <span className="text-xs font-semibold tracking-wide text-[#4A585D]">
          Loading view...
        </span>
      </div>
    </div>
  );
}

const ROUTE_TITLES = {
  '/': `${ELQYRA_CONFIG.companyName} — Software, AI Automation & Campus Bootcamps`,
  '/about': `About Us — ${ELQYRA_CONFIG.companyName}`,
  '/services': `Services — ${ELQYRA_CONFIG.companyName}`,
  '/academy': `Academy & Campus Collaborations — ${ELQYRA_CONFIG.companyName}`,
  '/solutions': `Solutions & Completed Projects — ${ELQYRA_CONFIG.companyName}`,
  '/pricing': `Packages & Milestone Plans — ${ELQYRA_CONFIG.companyName}`,
  '/careers': `Careers — ${ELQYRA_CONFIG.companyName}`,
  '/contact': `Contact & Proposal Desk — ${ELQYRA_CONFIG.companyName}`,
  '/admin': `Founder Portal — ${ELQYRA_CONFIG.companyName}`
};

function ScrollToTopAndTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.title = ROUTE_TITLES[pathname] || ELQYRA_CONFIG.companyName;
  }, [pathname]);

  return null;
}

function TopScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function updateProgress() {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const ratio = Math.min(Math.max(window.scrollY / docHeight, 0), 1);
      setProgress(ratio * 100);
    }

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[2.5px] bg-transparent pointer-events-none"
    >
      <div
        className="h-full transition-[width] duration-75 ease-out"
        style={{
          width: `${progress}%`,
          background: 'linear-gradient(90deg, #008B74 0%, #00C89E 35%, #0284C7 70%, #4F46E5 100%)'
        }}
      />
    </div>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const [legalModalType, setLegalModalType] = useState(null);
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const showToast = useCallback((nextToast) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast(nextToast);
    timerRef.current = setTimeout(() => {
      setToast(null);
    }, 5000);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="elqyra-app-bg min-h-screen flex flex-col text-[#12171A]">
      <TopScrollProgressBar />
      <ScrollToTopAndTitle />
      <Navbar />

      <main className="flex-1">
        <div key={pathname} className="animate-fade-in">
          <Suspense fallback={<RouteSuspenseFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/academy" element={<Academy />} />
              <Route path="/solutions" element={<Solutions />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/careers" element={<Careers onShowToast={showToast} />} />
              <Route path="/contact" element={<Contact onShowToast={showToast} />} />
              <Route path="/admin" element={<AdminDashboard onShowToast={showToast} />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </div>
      </main>

      <Footer onOpenLegal={setLegalModalType} />
      <LegalModal type={legalModalType} onClose={() => setLegalModalType(null)} />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
