import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Check,
  Code2,
  Compass,
  Globe,
  GraduationCap,
  Handshake,
  Layers,
  Mic,
  Palette,
  Server,
  Shield,
  Smartphone,
  TrendingUp,
} from 'lucide-react';
import { CollegeDirectoryItem, getDefaultRouteForRole } from '@elqyra/shared';
import { useI18n } from '../context/I18nContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Seo } from '../components/seo/Seo';
import { Button, Card, Skeleton } from '../components/ui/Primitives';

const TECHNOLOGY_SERVICES = [
  {
    to: '/services/website-development',
    icon: <Globe className="h-5 w-5" />,
    title: 'Website Development',
    desc: 'Responsive corporate sites, landing experiences, and full-stack React web applications.',
  },
  {
    to: '/services/software-development',
    icon: <Server className="h-5 w-5" />,
    title: 'Software Development',
    desc: 'Custom enterprise software, multi-tenant SaaS systems, APIs, and database modernization.',
  },
  {
    to: '/services/app-development',
    icon: <Smartphone className="h-5 w-5" />,
    title: 'App Development',
    desc: 'Cross-platform iOS, Android, and progressive web applications with real-time sync.',
  },
  {
    to: '/services/digital-marketing',
    icon: <TrendingUp className="h-5 w-5" />,
    title: 'Digital Marketing',
    desc: 'Technical SEO, search growth, social media campaigns, and conversion analytics.',
  },
  {
    to: '/services/graphic-design',
    icon: <Palette className="h-5 w-5" />,
    title: 'Graphic Design',
    desc: 'Brand identity systems, UI/UX product interfaces, and crisp marketing collateral.',
  },
];

export function LandingPage() {
  const { t } = useI18n();
  const { user } = useAuth();

  const { data: dirData, isLoading } = useQuery({
    queryKey: ['college-directory'],
    queryFn: () => apiRequest<{ colleges: CollegeDirectoryItem[] }>('/colleges/directory'),
  });

  return (
    <PublicLayout>
      <Seo
        title="ELQYRA — Technology Solutions & IT Academy"
        description="ELQYRA unites enterprise technology services (website, software, mobile app, digital marketing, graphic design) with ELQYRA IT Academy and a multi-college career ecosystem."
        path="/"
        includeGlobalSchemas
      />

      {/* 1. Professional Hero Section */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 space-y-6"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              ELQYRA Technologies &amp; IT Academy • {t.tagline}
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              Engineering Digital Products &amp; Career-Ready Tech Talent
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              We partner with businesses to build reliable websites, custom software, mobile apps, and digital growth engines—while training students through our multi-college IT Academy and placement ecosystem.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {user ? (
                <Link to={getDefaultRouteForRole(user.role)}>
                  <Button size="lg">
                    Continue to Workspace <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/contact">
                    <Button size="lg">
                      Start a Project <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/it-academy">
                    <Button variant="outline" size="lg">
                      Explore IT Academy
                    </Button>
                  </Link>
                </>
              )}
              <Link
                to="/directory"
                className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 px-2 py-1"
              >
                College Directory →
              </Link>
            </div>
          </motion.div>

          {/* Preserved Live Active College Tenants Snapshot */}
          <div className="lg:col-span-5">
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Active College Tenants
                </h2>
                <Link
                  to="/directory"
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  View directory
                </Link>
              </div>

              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : (
                <div className="space-y-2.5">
                  {(dirData?.colleges || []).slice(0, 3).map((c) => (
                    <Link
                      key={c.id}
                      to={`/register?college=${encodeURIComponent(c.code)}`}
                      className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 p-3 hover:border-indigo-500 transition-colors"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {c.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {c.city}, {c.state} • {c.departments.length} departments
                        </p>
                      </div>
                      <span className="font-mono text-xs font-medium text-slate-600 dark:text-slate-400 shrink-0">
                        {c.code}
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span>Role-based portals for 9 institutional roles</span>
                <Link to="/login" className="font-medium text-indigo-600 hover:underline">
                  Sign in →
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 2. Company Introduction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Pillar 01 • ELQYRA Technologies
            </span>
            <h2 className="text-xl font-bold">Full-Cycle Software &amp; Digital Engineering</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              We design, build, and scale custom websites, enterprise software, mobile apps, UI/UX systems, and SEO growth campaigns tailored to measurable business KPIs.
            </p>
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline pt-1"
            >
              Learn about our company <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>

          <Card className="p-6 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Pillar 02 • ELQYRA IT Academy
            </span>
            <h2 className="text-xl font-bold">Multi-College Training &amp; Placement Ecosystem</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.heroSubtitle}
            </p>
            <Link
              to="/it-academy"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline pt-1"
            >
              Explore IT Academy programs <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>
        </div>
      </section>

      {/* 3. Technology Services */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight">Technology Services</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
                End-to-end engineering, design, and growth capabilities under one accountable team.
              </p>
            </div>
            <Link to="/contact">
              <Button variant="outline" size="sm">
                Request Service Quote
              </Button>
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TECHNOLOGY_SERVICES.map((svc) => (
              <Link key={svc.to} to={svc.to} className="group block">
                <Card className="p-5 h-full flex flex-col justify-between space-y-4 group-hover:border-indigo-500 transition-colors">
                  <div className="space-y-3">
                    <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      {svc.icon}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {svc.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {svc.desc}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    View details <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Academy & Training Programs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight">
              ELQYRA IT Academy &amp; Career Platform
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
              One unified platform connecting students, faculty, alumni, and recruiters from semester one to placement offer.
            </p>
          </div>
          <Link to="/it-academy">
            <Button size="sm">View Training Tracks</Button>
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: <GraduationCap className="h-5 w-5" />,
              title: 'Structured LMS & Diagnostics',
              desc: 'Track course completion, timed aptitude tests with negative marking, and weak-topic breakdowns.',
            },
            {
              icon: <Code2 className="h-5 w-5" />,
              title: 'Sandboxed Coding Arena',
              desc: 'Evaluate JavaScript and Python solutions against visible and hidden test cases in isolated contexts.',
            },
            {
              icon: <Mic className="h-5 w-5" />,
              title: 'AI Interview & Career Engine',
              desc: 'Generate skill-gap roadmaps, run 5-turn mock interviews, and export ATS-checked resumes.',
            },
            {
              icon: <Building2 className="h-5 w-5" />,
              title: 'Multi-College Placement Hub',
              desc: 'Evaluate CGPA, backlog, and branch eligibility transparently across colleges and verified recruiters.',
            },
          ].map((item) => (
            <Card key={item.title} className="p-5 space-y-3">
              <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                {item.icon}
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 5. Why Choose ELQYRA + 6. Collaboration & Partnership */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid lg:grid-cols-12 gap-8">
          <Card className="lg:col-span-6 p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Layers className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-bold">Why Choose ELQYRA</h2>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              {[
                'Production-grade TypeScript, React, Node.js, and PostgreSQL engineering.',
                'Strict multi-tenant isolation with Row Level Security and role-based access control.',
                'Practical IT Academy training directly backed by live assessments and coding benchmarks.',
                'Bilingual English & Tamil interface support with light and dark theme parity.',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="lg:col-span-6 p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Handshake className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-bold">College &amp; Corporate Partnerships</h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Partner with ELQYRA to onboard your college campus onto our multi-tenant academic &amp; placement SaaS, host hackathons, or connect your hiring team with pre-assessed engineering candidates.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/directory">
                <Button variant="outline" size="sm">
                  Browse Partner Colleges
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Join Platform</Button>
              </Link>
            </div>
          </Card>
        </div>

        {/* 7. Contact & Enquiry Call to Action */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
          <Card className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Need a custom software build or campus training program?
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Talk to ELQYRA Technologies &amp; IT Academy for project estimates, college onboarding, or technical workshops.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/contact">
                <Button size="lg">
                  Contact &amp; Enquiry <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg">
                  {t.signIn}
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
