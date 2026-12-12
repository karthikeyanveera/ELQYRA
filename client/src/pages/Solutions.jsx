import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Layers, Bot, Globe, Send, ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Tilt3DCard from '../components/Tilt3DCard';
import MotionReveal from '../components/MotionReveal';
import { ELQYRA_CONFIG } from '../config/elqyraConfig';

const FILTER_TABS = ['All', 'Completed Projects (3+)', 'Platforms & Accelerators'];

function MiniBrowserMockup({ projectId }) {
  if (projectId === 'travel-booking') {
    return (
      <div className="mb-5 overflow-hidden rounded-2xl border border-[#DCE8E6] bg-[#F7FAFA] transition-transform duration-300 group-hover:scale-[1.015]">
        <div className="flex items-center justify-between border-b border-[#DCE8E6] bg-white px-3.5 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#DCE8E6]" />
            <span className="h-2 w-2 rounded-full bg-[#DCE8E6]" />
            <span className="h-2 w-2 rounded-full bg-[#00C89E]" />
          </div>
          <span className="text-[11px] font-semibold text-[#4A585D]">
            Travel Booking Admin Console
          </span>
          <span className="rounded-full bg-[#EFF9F7] px-2 py-0.5 text-[10px] font-bold text-[#008B74]">
            Production
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 p-3 sm:grid-cols-3 sm:p-3.5">
          <div className="rounded-xl border border-[#DCE8E6] bg-white p-2.5">
            <p className="text-[10px] text-[#4A585D]">Itinerary Modules</p>
            <p className="mt-1 font-heading text-sm font-extrabold text-[#12171A]">Packages</p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[#EFF9F7] overflow-hidden">
              <div className="h-full w-4/5 rounded-full bg-[#008B74]" />
            </div>
          </div>
          <div className="rounded-xl border border-[#DCE8E6] bg-white p-2.5">
            <p className="text-[10px] text-[#4A585D]">Booking Engine</p>
            <p className="mt-1 font-heading text-sm font-extrabold text-[#0284C7]">Synced</p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[#E0F2FE] overflow-hidden">
              <div className="h-full w-3/4 rounded-full bg-[#0284C7]" />
            </div>
          </div>
          <div className="rounded-xl border border-[#DCE8E6] bg-white p-2.5">
            <p className="text-[10px] text-[#4A585D]">Inquiry Flow</p>
            <div className="mt-2 flex items-end gap-1 h-7">
              <span className="w-2 rounded-t bg-[#DCE8E6] h-3" />
              <span className="w-2 rounded-t bg-[#F59E0B] h-5" />
              <span className="w-2 rounded-t bg-[#008B74] h-7" />
              <span className="w-2 rounded-t bg-[#0284C7] h-5" />
              <span className="w-2 rounded-t bg-[#00C89E] h-6" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (projectId === 'multilingual-voice-ai') {
    return (
      <div className="mb-5 overflow-hidden rounded-2xl border border-[#DCE8E6] bg-[#F7FAFA] transition-transform duration-300 group-hover:scale-[1.015]">
        <div className="flex items-center justify-between border-b border-[#DCE8E6] bg-white px-3.5 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#DCE8E6]" />
            <span className="h-2 w-2 rounded-full bg-[#DCE8E6]" />
            <span className="h-2 w-2 rounded-full bg-[#00C89E]" />
          </div>
          <span className="text-[11px] font-semibold text-[#4A585D]">
            Multilingual Voice Pipeline
          </span>
          <span className="rounded-full bg-[#E0F2FE] px-2 py-0.5 text-[10px] font-bold text-[#0284C7]">
            3 Languages
          </span>
        </div>
        <div className="p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-[#0284C7]/35 bg-[#E0F2FE] px-2.5 py-1 text-[11px] font-semibold text-[#0284C7]">
              Tamil (தமிழ்)
            </span>
            <span className="rounded-lg border border-[#DCE8E6] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#12171A]">
              Hindi (हिन्दी)
            </span>
            <span className="rounded-lg border border-[#DCE8E6] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#12171A]">
              English
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCE8E6] bg-white px-3 py-2.5">
            <div className="flex items-center gap-1 h-7">
              {[4, 7, 5, 8, 6, 9, 5, 7, 4, 8, 6, 5].map((h, i) => (
                <span
                  key={i}
                  style={{ height: `${h * 3}px` }}
                  className={`w-1.5 rounded-full ${
                    i % 3 === 0 ? 'bg-[#0284C7]' : i % 3 === 1 ? 'bg-[#008B74]' : 'bg-[#38BDF8]'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] font-semibold text-[#0284C7]">
              Intent Captured → Routed
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (projectId === 'outreach-suite') {
    return (
      <div className="mb-5 overflow-hidden rounded-2xl border border-[#DCE8E6] bg-[#F7FAFA] transition-transform duration-300 group-hover:scale-[1.015]">
        <div className="flex items-center justify-between border-b border-[#DCE8E6] bg-white px-3.5 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#DCE8E6]" />
            <span className="h-2 w-2 rounded-full bg-[#DCE8E6]" />
            <span className="h-2 w-2 rounded-full bg-[#00C89E]" />
          </div>
          <span className="text-[11px] font-semibold text-[#4A585D]">
            Outreach & Follow-Up Suite
          </span>
          <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#D97706]">
            Automated
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 p-3 sm:grid-cols-12 sm:items-center sm:p-3.5">
          <div className="space-y-2 sm:col-span-7">
            <div className="rounded-lg border border-[#DCE8E6] bg-white px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px]">
              <span className="font-medium text-[#12171A]">Institutional Leads</span>
              <span className="font-bold text-[#008B74]">Active</span>
            </div>
            <div className="rounded-lg border border-[#DCE8E6] bg-white px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px]">
              <span className="font-medium text-[#12171A]">B2B Follow-Up Queue</span>
              <span className="font-bold text-[#D97706]">Scheduled</span>
            </div>
          </div>
          <div className="rounded-xl border border-[#DCE8E6] bg-white p-2.5 sm:col-span-5">
            <p className="text-[10px] text-[#4A585D]">Pipeline Cadence</p>
            <div className="mt-2 flex items-end justify-between gap-1.5 h-10">
              <span className="w-3 rounded-t bg-[#DCE8E6] h-4" />
              <span className="w-3 rounded-t bg-[#F59E0B] h-7" />
              <span className="w-3 rounded-t bg-[#008B74] h-9" />
              <span className="w-3 rounded-t bg-[#0284C7] h-8" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-5 overflow-hidden rounded-2xl border border-[#DCE8E6] bg-[#F7FAFA] transition-transform duration-300 group-hover:scale-[1.015]">
      <div className="flex items-center justify-between border-b border-[#DCE8E6] bg-white px-3.5 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#DCE8E6]" />
          <span className="h-2 w-2 rounded-full bg-[#DCE8E6]" />
          <span className="h-2 w-2 rounded-full bg-[#00C89E]" />
        </div>
        <span className="text-[11px] font-semibold text-[#4A585D]">
          Campus Capstone Accelerator
        </span>
        <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-bold text-[#4F46E5]">
          MoU Ready
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 p-3 sm:grid-cols-3 sm:p-3.5">
        {['Full-Stack Labs', 'Python & AI', 'Capstone QA'].map((mod, idx) => (
          <div key={mod} className="rounded-xl border border-[#DCE8E6] bg-white p-2.5">
            <p className="text-[10px] font-semibold text-[#12171A]">{mod}</p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[#EEF2FF] overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  idx === 0 ? 'bg-[#008B74] w-full' : idx === 1 ? 'bg-[#0284C7] w-4/5' : 'bg-[#4F46E5] w-full'
                }`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const SOLUTIONS = [
  {
    id: 'travel-booking',
    icon: Globe,
    topBar: 'from-[#008B74] to-[#00C89E]',
    iconBox: 'bg-[#EFF9F7] text-[#008B74] border-[#DCE8E6]',
    badgeStyle: 'bg-[#EFF9F7] text-[#054E41] border-[#DCE8E6]',
    category: 'Completed Projects (3+)',
    badge: 'Completed Project',
    title: 'Tours & Travel Booking Platform with Custom Admin Dashboard',
    summary:
      'End-to-end customer booking web portal paired with an operations dashboard for package pricing, itinerary updates, inquiry tracking, and seasonal slot management.',
    highlights: [
      'Responsive package discovery & instant WhatsApp/form reservation workflow',
      'Role-based custom admin dashboard for itinerary & lead lifecycle control',
      'Optimized search metadata and fast mobile checkout inquiry path'
    ],
    outcomes: 'Replaced fragmented spreadsheet tracking with unified booking & inquiry operations.',
    tags: ['React', 'Node.js', 'Express', 'MongoDB', 'Admin Dashboard']
  },
  {
    id: 'multilingual-voice-ai',
    icon: Bot,
    topBar: 'from-[#0284C7] to-[#38BDF8]',
    iconBox: 'bg-[#E0F2FE] text-[#0284C7] border-[#38BDF8]/30',
    badgeStyle: 'bg-[#E0F2FE]/80 text-[#0284C7] border-[#38BDF8]/30',
    category: 'Completed Projects (3+)',
    badge: 'Completed Project',
    title: 'Multilingual AI Voice Assistant (Tamil, Hindi & English)',
    summary:
      'Conversational AI voice workflow engineered to greet callers naturally in Tamil, Hindi, or English, capture structured intent, and route qualified inquiries to staff.',
    highlights: [
      'Automatic language recognition and natural voice synthesis across 3 languages',
      'Structured slot filling for appointment, pricing, and support triage',
      'Real-time call summary logging into operational lead pipelines'
    ],
    outcomes: 'Enabled reliable multilingual customer engagement beyond standard office hours.',
    tags: ['Python', 'Voice AI', 'NLP Pipelines', 'Multilingual Workflows']
  },
  {
    id: 'outreach-suite',
    icon: Send,
    topBar: 'from-[#D97706] to-[#F59E0B]',
    iconBox: 'bg-[#FEF3C7] text-[#D97706] border-[#F59E0B]/30',
    badgeStyle: 'bg-[#FEF3C7]/80 text-[#D97706] border-[#F59E0B]/30',
    category: 'Completed Projects (3+)',
    badge: 'Completed Project',
    title: 'Automated Client & Institutional Outreach Suite',
    summary:
      'Modular outreach and follow-up automation system built to organize B2B and college partnership contacts, personalize communications, and track response statuses.',
    highlights: [
      'Structured prospect segmentation by region, sector, and institution type',
      'Automated follow-up cadence with human-in-the-loop approval checkpoints',
      'Centralized status dashboard preventing duplicate or missed follow-ups'
    ],
    outcomes: 'Streamlined consistent outreach execution for regional business and campus growth.',
    tags: ['Automation', 'REST APIs', 'CRM Workflows', 'Analytics']
  },
  {
    id: 'campus-accelerator',
    icon: Layers,
    topBar: 'from-[#4F46E5] to-[#818CF8]',
    iconBox: 'bg-[#EEF2FF] text-[#4F46E5] border-[#818CF8]/30',
    badgeStyle: 'bg-[#EEF2FF] text-[#4F46E5] border-[#818CF8]/30',
    category: 'Platforms & Accelerators',
    badge: 'Platform Accelerator',
    title: 'Campus Bootcamp & Capstone Delivery Accelerator',
    summary:
      'Reusable curriculum blueprint, starter full-stack templates, and evaluation rubrics supporting zero-fixed-overhead college training collaborations.',
    highlights: [
      'Pre-built React, Express, and MongoDB starter scaffolds for student teams',
      'Structured milestone checklists for Weekend, Semester, and Intensive batches',
      'Practical project evaluation criteria aligned with industry hiring standards'
    ],
    outcomes: 'Accelerates college workshop setup while ensuring uniform student project quality.',
    tags: ['ELQYRA Academy', 'Full-Stack Labs', 'Python & AI']
  }
];

export default function Solutions() {
  const [activeTab, setActiveTab] = useState('All');

  const filteredSolutions =
    activeTab === 'All'
      ? SOLUTIONS
      : SOLUTIONS.filter((item) => item.category === activeTab);

  return (
    <div>
      <PageHeader
        breadcrumb="Solutions"
        eyebrow="Proven Delivery"
        title="Completed Projects & Reusable Solution Accelerators"
        subtitle={`Explore production systems delivered by ${ELQYRA_CONFIG.companyName} across custom web platforms, multilingual voice AI, and outreach automation.`}
        actions={
          <Link to="/contact" className="elqyra-btn-primary">
            Discuss a Similar Build
            <ArrowRight className="w-4 h-4" />
          </Link>
        }
      />

      <section className="elqyra-section-spread py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            role="tablist"
            aria-label="Filter solutions by category"
            className="flex flex-wrap gap-2.5"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab)}
                  className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#00C89E]/15 ${
                    isActive
                      ? 'border-[#008B74] bg-[#008B74] text-white shadow-sm'
                      : 'border-[#DCE8E6] bg-white text-[#4A585D] hover:border-[#008B74]/50 hover:text-[#12171A]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredSolutions.map((project, index) => {
              const Icon = project.icon;
              return (
                <MotionReveal key={project.id} delay={index * 90}>
                  <Tilt3DCard maxTilt={4} className="group elqyra-card elqyra-card-hover h-full overflow-hidden">
                    <div className={`h-[3px] w-full bg-gradient-to-r ${project.topBar}`} />
                    <article className="flex h-full flex-col justify-between p-6 sm:p-7">
                      <div>
                        <MiniBrowserMockup projectId={project.id} />

                        <div className="flex items-center justify-between gap-3">
                          <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${project.iconBox}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${project.badgeStyle}`}>
                            {project.badge}
                          </span>
                        </div>

                        <h2 className="mt-4 font-heading text-xl font-bold text-[#12171A]">
                          {project.title}
                        </h2>
                        <p className="mt-2.5 text-sm text-[#4A585D] leading-relaxed">
                          {project.summary}
                        </p>

                        <div className="mt-5 rounded-2xl border border-[#DCE8E6] bg-[#F7FAFA] p-4">
                          <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#032E26]">
                            Architecture Highlights
                          </h3>
                          <ul className="mt-3 space-y-2">
                            {project.highlights.map((hl) => (
                              <li key={hl} className="flex items-start gap-2 text-xs sm:text-sm text-[#12171A]">
                                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#008B74]" />
                                <span>{hl}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <p className="mt-4 text-xs sm:text-sm font-medium text-[#054E41]">
                          Outcome: <span className="font-normal text-[#4A585D]">{project.outcomes}</span>
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2 border-t border-[#DCE8E6] pt-4">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-lg border border-[#DCE8E6] bg-[#F7FAFA] px-2.5 py-1 text-xs font-medium text-[#4A585D]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </article>
                  </Tilt3DCard>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
