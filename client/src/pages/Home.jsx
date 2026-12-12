import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  TrendingUp,
  GraduationCap,
  ChevronDown,
  MessageCircle,
  Phone,
  Mail,
  ShieldCheck,
  Sparkles,
  Globe,
  Bot,
  Send
} from 'lucide-react';
import Hero3DCanvas from '../components/Hero3DCanvas';
import Tilt3DCard from '../components/Tilt3DCard';
import MotionReveal from '../components/MotionReveal';
import AnimatedCounter from '../components/AnimatedCounter';
import {
  ELQYRA_CONFIG,
  buildWhatsAppUrl,
  buildTelUrl,
  buildMailtoUrl
} from '../config/elqyraConfig';

const CORE_SERVICES = [
  {
    icon: Code2,
    topBar: 'from-[#008B74] via-[#00C89E] to-[#0284C7]',
    iconBox: 'bg-[#EFF9F7] text-[#008B74] border-[#DCE8E6]',
    checkColor: 'text-[#008B74]',
    linkColor: 'text-[#008B74] hover:text-[#007360]',
    title: 'Software, Web, Mobile & AI Engineering',
    description:
      'Custom React and full-stack web applications, mobile apps, booking portals, admin dashboards, and practical AI voice or workflow automation.',
    points: [
      'Full-Stack Web & API Platforms',
      'Multilingual Voice & AI Assistants',
      'Role-Based Admin Dashboards'
    ]
  },
  {
    icon: TrendingUp,
    topBar: 'from-[#D97706] to-[#F59E0B]',
    iconBox: 'bg-[#FEF3C7] text-[#D97706] border-[#F59E0B]/30',
    checkColor: 'text-[#D97706]',
    linkColor: 'text-[#D97706] hover:text-[#B45309]',
    title: 'Digital Marketing, Local SEO & Brand Growth',
    description:
      'Targeted local search visibility, Google Business Profile optimization, social media creatives, and conversion-focused lead funnels.',
    points: [
      'Local SEO & Maps Visibility',
      'Social Creative Campaigns',
      'Paid Lead Generation Management'
    ]
  },
  {
    icon: GraduationCap,
    topBar: 'from-[#4F46E5] to-[#818CF8]',
    iconBox: 'bg-[#EEF2FF] text-[#4F46E5] border-[#818CF8]/30',
    checkColor: 'text-[#4F46E5]',
    linkColor: 'text-[#4F46E5] hover:text-[#4338CA]',
    title: 'Academy & College Technical Training Collaborations',
    description:
      'Hands-on engineering bootcamps, practical AI automation workshops, and digital growth training delivered on campus or hybrid.',
    points: [
      'Zero-Fixed-Overhead Partnership',
      'Live Capstone Project Mentoring',
      'Placement-Ready Skill Tracks'
    ]
  }
];

const EXECUTION_STEPS = [
  {
    step: '01',
    title: 'Discovery & Scope',
    summary:
      'We align on your business goals, user workflows, technical constraints, and target launch timeline before writing code.',
    deliverables: [
      'Functional Scope & Feature Priority Map',
      'INR Milestone Schedule & Delivery Calendar',
      'System Integration & Data Requirements Brief'
    ],
    checkpoint: 'Approved Statement of Work within 24 hours of discovery call'
  },
  {
    step: '02',
    title: 'UI/UX & Architecture',
    summary:
      'We design clean, responsive interfaces and map database models, API contracts, and security boundaries.',
    deliverables: [
      'Light-Mode Responsive Wireframes & Visual System',
      'MongoDB Schema & REST API Endpoint Blueprint',
      'Role-Based Access & Input Validation Design'
    ],
    checkpoint: 'Interactive UI walkthrough & architecture sign-off'
  },
  {
    step: '03',
    title: 'Agile Build & QA',
    summary:
      'Iterative engineering sprints with regular staging previews, form validation, and mobile responsiveness checks.',
    deliverables: [
      'Modular React Frontend & Express API Modules',
      'Cross-Device QA Across 360px to 1440px+ Viewports',
      'Automated Error Handling & End-to-End Flow Verification'
    ],
    checkpoint: 'Verified staging environment ready for client UAT'
  },
  {
    step: '04',
    title: 'Launch & Handover',
    summary:
      'Production deployment, cloud setup, team walkthroughs, and complete source code and admin credential handover.',
    deliverables: [
      'Production Deployment on Vercel / Render / MongoDB Atlas',
      'Full Git Repository & Administrative Ownership Transfer',
      'Team Walkthrough Session & Post-Launch Stabilization'
    ],
    checkpoint: '100% client ownership upon final handover milestone'
  }
];

const FEATURED_PROJECTS = [
  {
    icon: Globe,
    topBar: 'from-[#008B74] to-[#00C89E]',
    iconBox: 'bg-[#EFF9F7] text-[#008B74] border-[#DCE8E6]',
    badgeStyle: 'bg-[#EFF9F7] text-[#054E41] border-[#DCE8E6]',
    badge: 'Web Platform & Admin',
    title: 'Tours & Travel Booking Platform with Custom Admin Dashboard',
    summary:
      'Responsive booking portal paired with an operations console for itinerary updates, seasonal pricing, and centralized customer inquiry tracking.',
    tags: ['React', 'Node.js', 'Express', 'MongoDB']
  },
  {
    icon: Bot,
    topBar: 'from-[#0284C7] to-[#38BDF8]',
    iconBox: 'bg-[#E0F2FE] text-[#0284C7] border-[#38BDF8]/30',
    badgeStyle: 'bg-[#E0F2FE]/70 text-[#0284C7] border-[#38BDF8]/30',
    badge: 'Multilingual Voice AI',
    title: 'Multilingual AI Voice Assistant (Tamil, Hindi & English)',
    summary:
      'Conversational voice workflow built to greet callers naturally in three languages, capture structured intent, and route qualified inquiries.',
    tags: ['Python', 'Voice AI', 'NLP Pipelines']
  },
  {
    icon: Send,
    topBar: 'from-[#D97706] to-[#F59E0B]',
    iconBox: 'bg-[#FEF3C7] text-[#D97706] border-[#F59E0B]/30',
    badgeStyle: 'bg-[#FEF3C7]/70 text-[#D97706] border-[#F59E0B]/30',
    badge: 'Automation Suite',
    title: 'Automated Client & Institutional Outreach Suite',
    summary:
      'Modular outreach and follow-up pipeline organizing B2B and college partnership contacts with human-in-the-loop tracking.',
    tags: ['REST APIs', 'CRM Workflows', 'Analytics']
  }
];

const FAQS = [
  {
    question: 'What are typical project delivery timelines?',
    answer:
      'Business launch websites are typically delivered in 1 to 2 weeks. Custom web applications, booking platforms, and AI automation MVPs range from 3 to 6 weeks depending on integrations and approval checkpoints.'
  },
  {
    question: 'How do your INR pricing milestones work?',
    answer:
      'We keep commercial terms straightforward: every custom build follows a clear INR scope with a 50% Advance milestone to initiate design and development, and 50% Final Handover upon verified production deployment.'
  },
  {
    question: 'Do clients receive full ownership of source code and accounts?',
    answer:
      'Yes. Upon final milestone completion, clients receive 100% ownership of the source repository, database schemas, domain configurations, and administrative credentials without vendor lock-in.'
  },
  {
    question: 'How do college and institutional training collaborations operate?',
    answer:
      'We work with colleges under a Zero-Fixed-Overhead Institutional Partnership. Custom Memorandum of Understanding (MoU) terms are tailored privately based on your selected technical track, batch size, and delivery format.'
  },
  {
    question: 'Do you provide post-launch support and digital growth retainers?',
    answer:
      'Yes. Every software project includes a post-launch stabilization window, and businesses can optionally continue with monthly local SEO, social creative, and technical maintenance retainers.'
  }
];

export default function Home() {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const activeStep = EXECUTION_STEPS[activeStepIndex];

  return (
    <div>
      {/* 1. HERO: Luminous Light-Green Spread + Architectural Dot Grid */}
      <section className="relative overflow-hidden border-b border-[#DCE8E6]/80 elqyra-hero-spread">
        <div aria-hidden="true" className="elqyra-grid-pattern pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="animate-bg-drift pointer-events-none absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(0,200,158,0.14)_0%,rgba(239,249,247,0.5)_55%,transparent_75%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="animate-bg-drift pointer-events-none absolute -bottom-28 right-0 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(0,139,116,0.10)_0%,rgba(224,242,254,0.45)_50%,transparent_74%)] blur-2xl"
          style={{ animationDelay: '-9s' }}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:py-20 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Editorial Hero Column */}
            <MotionReveal className="lg:col-span-6">
              <h1 className="font-heading text-3xl font-extrabold leading-[1.12] tracking-tight break-words text-[#12171A] sm:text-4xl lg:text-5xl xl:text-[3.25rem]">
                Engineering{' '}
                <span className="text-[#008B74]">
                  Practical Software, AI Workflows
                </span>{' '}
                & Digital Growth
              </h1>

              <p className="mt-5 max-w-xl text-base text-[#4A585D] leading-relaxed sm:text-lg">
                {ELQYRA_CONFIG.companyName} partners with growing businesses and educational
                institutions across Tamil Nadu to build dependable web platforms, multilingual AI
                automation, local brand visibility, and industry-ready campus bootcamps.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                <Link
                  to="/contact"
                  className="elqyra-btn-primary w-full justify-center rounded-full px-6 py-3.5 text-sm sm:w-auto sm:text-base"
                >
                  Start a Project
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/solutions"
                  className="elqyra-btn-secondary w-full justify-center rounded-full px-6 py-3.5 text-sm sm:w-auto sm:text-base"
                >
                  Explore Our Work
                </Link>
              </div>

              {/* Direct WhatsApp, Call & Email Links */}
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs font-semibold text-[#4A585D]">
                <a
                  href={buildWhatsAppUrl('Hello ELQYRA TECHNOLOGIES, I would like to discuss a project.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 hover:text-[#008B74] transition-colors sm:min-h-0 sm:py-1"
                >
                  <MessageCircle className="w-4 h-4 shrink-0 text-[#008B74]" />
                  <span>WhatsApp Direct ({ELQYRA_CONFIG.whatsappDisplay})</span>
                </a>
                <a
                  href={buildTelUrl()}
                  className="inline-flex min-h-[44px] items-center gap-1.5 hover:text-[#0284C7] transition-colors sm:min-h-0 sm:py-1"
                >
                  <Phone className="w-4 h-4 shrink-0 text-[#0284C7]" />
                  <span>{ELQYRA_CONFIG.whatsappDisplay}</span>
                </a>
                <a
                  href={buildMailtoUrl('Project Inquiry — ELQYRA TECHNOLOGIES', '')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 break-all sm:break-normal hover:text-[#4F46E5] transition-colors sm:min-h-0 sm:py-1"
                >
                  <Mail className="w-4 h-4 shrink-0 text-[#4F46E5]" />
                  <span>{ELQYRA_CONFIG.email}</span>
                </a>
              </div>
            </MotionReveal>

            {/* Right Column: Interactive 3D Modular Frosted-Glass Sculpture */}
            <div className="lg:col-span-6">
              <Hero3DCanvas />
            </div>
          </div>
        </div>
      </section>

      {/* 2. HIGHLIGHTS STRIP */}
      <section className="border-b border-[#DCE8E6]/80 bg-white/70 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 rounded-2xl border border-[#DCE8E6] bg-white/95 p-6 shadow-card sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#DCE8E6]">
            <div className="lg:px-6 first:lg:pl-2">
              <p className="font-heading text-3xl font-extrabold text-[#008B74]">
                <AnimatedCounter target={3} suffix="+" />
              </p>
              <h2 className="mt-1 font-heading text-sm font-bold text-[#12171A]">
                Completed Projects
              </h2>
              <p className="mt-1 text-xs text-[#4A585D]">
                Production web portals, voice AI, and outreach automation delivered.
              </p>
            </div>

            <div className="lg:px-6">
              <p className="font-heading text-3xl font-extrabold text-[#D97706]">
                <AnimatedCounter target={24} suffix="h" />
              </p>
              <h2 className="mt-1 font-heading text-sm font-bold text-[#12171A]">
                Proposal Turnaround
              </h2>
              <p className="mt-1 text-xs text-[#4A585D]">
                Clear INR scope, timeline, and architecture plan in one business day.
              </p>
            </div>

            <div className="lg:px-6">
              <p className="font-heading text-3xl font-extrabold text-[#0284C7]">
                <AnimatedCounter target={3} />
              </p>
              <h2 className="mt-1 font-heading text-sm font-bold text-[#12171A]">
                Core Pillars
              </h2>
              <p className="mt-1 text-xs text-[#4A585D]">
                Software & AI Engineering, Local Growth, and Campus Bootcamps.
              </p>
            </div>

            <div className="lg:px-6 last:lg:pr-2">
              <p className="font-heading text-3xl font-extrabold text-[#4F46E5]">
                Zero
              </p>
              <h2 className="mt-1 font-heading text-sm font-bold text-[#12171A]">
                Fixed-Overhead Academy Model
              </h2>
              <p className="mt-1 text-xs text-[#4A585D]">
                Institutional training collaborations structured via custom MoU.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE SERVICES OVERVIEW */}
      <section className="elqyra-section-spread py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#008B74]">
                  Core Capabilities
                </span>
                <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#12171A] sm:text-3xl">
                  Integrated Services Built for Real Business Outcomes
                </h2>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#008B74] hover:text-[#007360] transition-colors"
              >
                View All Services
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </MotionReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {CORE_SERVICES.map((service, index) => {
              const Icon = service.icon;
              return (
                <MotionReveal key={service.title} delay={index * 90}>
                  <Tilt3DCard className="elqyra-card elqyra-card-hover h-full overflow-hidden">
                    <div className={`h-[3px] w-full bg-gradient-to-r ${service.topBar}`} />
                    <div className="flex h-full flex-col justify-between p-6">
                      <div>
                        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${service.iconBox}`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <h3 className="mt-5 font-heading text-lg font-bold text-[#12171A]">
                          {service.title}
                        </h3>
                        <p className="mt-2.5 text-sm text-[#4A585D] leading-relaxed">
                          {service.description}
                        </p>
                        <ul className="mt-5 space-y-2 border-t border-[#DCE8E6] pt-4">
                          {service.points.map((pt) => (
                            <li key={pt} className="flex items-center gap-2 text-xs font-medium text-[#12171A]">
                              <CheckCircle2 className={`w-4 h-4 shrink-0 ${service.checkColor}`} />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6 pt-2">
                        <Link
                          to="/services"
                          className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${service.linkColor}`}
                        >
                          Explore Vertical
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </Tilt3DCard>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. EXECUTION FRAMEWORK (Pure Light Mode Surface) */}
      <section id="execution-framework" className="border-y border-[#DCE8E6]/80 bg-white/60 backdrop-blur-[2px] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#008B74]">
                Delivery Methodology
              </span>
              <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#12171A] sm:text-3xl">
                Interactive 4-Step Execution Framework
              </h2>
              <p className="mt-2 text-sm text-[#4A585D] leading-relaxed">
                Select or hover any delivery phase to inspect its architectural artifacts and
                milestone checkpoint.
              </p>
            </div>
          </MotionReveal>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6 space-y-3">
              {EXECUTION_STEPS.map((item, idx) => {
                const isActive = activeStepIndex === idx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStepIndex(idx)}
                    onMouseEnter={() => setActiveStepIndex(idx)}
                    aria-pressed={isActive}
                    className={`w-full rounded-2xl border p-4 sm:p-5 text-left transition-all duration-200 ${
                      isActive
                        ? 'border-[#008B74] bg-[#EFF9F7] shadow-card focus:outline-none focus:ring-4 focus:ring-[#00C89E]/15'
                        : 'border-[#DCE8E6] bg-white hover:border-[#008B74]/50 focus:outline-none focus:ring-4 focus:ring-[#00C89E]/15'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-heading text-sm font-extrabold transition-colors ${
                          isActive
                            ? 'bg-[#008B74] text-white'
                            : 'bg-white text-[#054E41] border border-[#DCE8E6]'
                        }`}
                      >
                        {item.step}
                      </span>
                      <div>
                        <h3 className="font-heading text-base font-bold text-[#12171A]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-[#4A585D] leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-6">
              <div className="flex h-full flex-col justify-between rounded-2xl sm:rounded-3xl border border-[#DCE8E6] bg-white p-5 sm:p-7 lg:p-8 shadow-elevated">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8E6] bg-white px-3.5 py-1 text-xs font-semibold text-[#054E41]">
                      <Sparkles className="w-3.5 h-3.5 text-[#008B74]" />
                      Phase {activeStep.step} Blueprint
                    </span>
                    <span className="text-xs font-semibold text-[#008B74]">
                      Architectural Preview
                    </span>
                  </div>

                  <h3 className="mt-5 font-heading text-2xl font-extrabold text-[#12171A]">
                    {activeStep.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#4A585D] leading-relaxed">
                    {activeStep.summary}
                  </p>

                  <div className="mt-6 rounded-2xl border border-[#DCE8E6] bg-white p-5">
                    <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#032E26]">
                      Phase Deliverables
                    </p>
                    <ul className="mt-3.5 space-y-3">
                      {activeStep.deliverables.map((del) => (
                        <li key={del} className="flex items-start gap-2.5 text-sm text-[#12171A]">
                          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#008B74]" />
                          <span>{del}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[#008B74]/30 bg-[#EFF9F7] px-4 py-3.5">
                  <ShieldCheck className="w-5 h-5 shrink-0 text-[#008B74]" />
                  <p className="text-xs sm:text-sm font-medium text-[#032E26]">
                    <strong>Checkpoint:</strong> {activeStep.checkpoint}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FEATURED PROJECTS SHOWCASE */}
      <section className="border-b border-[#DCE8E6]/80 elqyra-section-spread py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-widest text-[#008B74]">
                  Verified Track Record · {ELQYRA_CONFIG.trackRecordHighlight}
                </span>
                <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#12171A] sm:text-3xl">
                  Featured Production Builds & Automation Systems
                </h2>
              </div>
              <Link
                to="/solutions"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#008B74] hover:text-[#007360] transition-colors"
              >
                Explore All Solutions
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </MotionReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {FEATURED_PROJECTS.map((project, index) => {
              const Icon = project.icon;
              return (
                <MotionReveal key={project.title} delay={index * 90}>
                  <Tilt3DCard className="elqyra-card elqyra-card-hover h-full overflow-hidden">
                    <div className={`h-[3px] w-full bg-gradient-to-r ${project.topBar}`} />
                    <div className="flex h-full flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${project.iconBox}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${project.badgeStyle}`}>
                            {project.badge}
                          </span>
                        </div>
                        <h3 className="mt-5 font-heading text-lg font-bold text-[#12171A]">
                          {project.title}
                        </h3>
                        <p className="mt-2.5 text-sm text-[#4A585D] leading-relaxed">
                          {project.summary}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap gap-2 border-t border-[#DCE8E6] pt-4">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-lg border border-[#DCE8E6] bg-[#F7FAFA] px-2.5 py-1 text-xs font-medium text-[#12171A]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Tilt3DCard>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. FAQ ACCORDION */}
      <section className="bg-white/60 backdrop-blur-[2px] py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-[#008B74]">
                Frequently Asked Questions
              </span>
              <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#12171A] sm:text-3xl">
                Practical Answers on Timelines, Ownership & Partnerships
              </h2>
            </div>
          </MotionReveal>

          <div className="mt-10 space-y-3">
            {FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-[#DCE8E6] bg-[#F7FAFA] overflow-hidden transition-colors hover:border-[#008B74]/40"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-heading text-sm sm:text-base font-bold text-[#12171A] hover:bg-[#EFF9F7]/60 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[#008B74] transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    id={`faq-panel-${index}`}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-[#DCE8E6] bg-white px-6 py-4 text-sm text-[#4A585D] leading-relaxed">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. PURE LIGHT-MODE CTA STRIP */}
      <section className="border-t border-[#DCE8E6] elqyra-section-spread">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-[#12171A]">
              Ready to Scope Your Next Build or Campus Program?
            </h2>
            <p className="mt-1.5 text-sm text-[#4A585D]">
              Share your requirements directly with {ELQYRA_CONFIG.founderName} and receive a
              clear roadmap within 24 hours.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <Link to="/pricing" className="elqyra-btn-secondary w-full justify-center rounded-full sm:w-auto">
              Explore Packages
            </Link>
            <Link to="/contact" className="elqyra-btn-primary w-full justify-center rounded-full sm:w-auto">
              Request Proposal
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
