import { Link } from 'react-router-dom';
import {
  Target,
  Compass,
  ShieldCheck,
  Code2,
  Zap,
  Users,
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  ArrowRight
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Tilt3DCard from '../components/Tilt3DCard';
import MotionReveal from '../components/MotionReveal';
import { ELQYRA_CONFIG, buildWhatsAppUrl, buildTelUrl, buildMailtoUrl } from '../config/elqyraConfig';

const PRINCIPLES = [
  {
    icon: Code2,
    topBar: 'from-[#008B74] to-[#00C89E]',
    iconBox: 'bg-[#EFF9F7] text-[#008B74] border-[#DCE8E6]',
    title: 'Maintainable Architecture',
    description:
      'Clean modular codebases, predictable API contracts, and structured documentation that any engineering team can scale.'
  },
  {
    icon: ShieldCheck,
    topBar: 'from-[#0284C7] to-[#38BDF8]',
    iconBox: 'bg-[#E0F2FE] text-[#0284C7] border-[#38BDF8]/30',
    title: 'Full Client Ownership',
    description:
      'Zero proprietary lock-in. Upon handover, clients retain full repository access, cloud ownership, and database control.'
  },
  {
    icon: Zap,
    topBar: 'from-[#D97706] to-[#F59E0B]',
    iconBox: 'bg-[#FEF3C7] text-[#D97706] border-[#F59E0B]/30',
    title: 'Practical AI & Automation',
    description:
      'We deploy AI where it solves concrete operational bottlenecks—like multilingual voice support and lead outreach—not as gimmicks.'
  },
  {
    icon: Users,
    topBar: 'from-[#4F46E5] to-[#818CF8]',
    iconBox: 'bg-[#EEF2FF] text-[#4F46E5] border-[#818CF8]/30',
    title: 'Industry-Aligned Mentoring',
    description:
      'Our academy collaborations bridge Tamil Nadu college classrooms with real-world full-stack and AI engineering standards.'
  }
];

export default function About() {
  return (
    <div>
      <PageHeader
        breadcrumb="About"
        badge={`About ${ELQYRA_CONFIG.companyName}`}
        title="Bridging Modern Software Engineering, Local Digital Growth & Technical Education"
        subtitle={`Headquartered in ${ELQYRA_CONFIG.location}, ${ELQYRA_CONFIG.companyName} delivers production-grade software, multilingual AI automation, and practical campus engineering programs without agency bloat.`}
      />

      <section className="elqyra-section-spread py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="rounded-2xl sm:rounded-3xl border border-[#DCE8E6] bg-white p-5 sm:p-6 lg:p-9 shadow-card">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#008B74]">
                    Company Overview
                  </span>
                  <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#12171A]">
                    Built for Dependable Engineering Execution in Tamil Nadu
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-[#4A585D] leading-relaxed">
                    With <strong className="text-[#12171A]">{ELQYRA_CONFIG.trackRecordHighlight}</strong>{' '}
                    spanning travel booking platforms, multilingual voice AI systems, and automated
                    outreach pipelines, we combine disciplined full-stack software engineering with
                    measurable local growth and student technical training.
                  </p>
                </div>
                <div className="lg:col-span-4 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[#DCE8E6] bg-[#EFF9F7] p-4">
                    <p className="font-heading text-2xl font-extrabold text-[#008B74]">3+</p>
                    <p className="mt-1 text-xs font-semibold text-[#12171A]">Completed Projects</p>
                  </div>
                  <div className="rounded-2xl border border-[#818CF8]/30 bg-[#EEF2FF] p-4">
                    <p className="font-heading text-2xl font-extrabold text-[#4F46E5]">3</p>
                    <p className="mt-1 text-xs font-semibold text-[#12171A]">Core Pillars</p>
                  </div>
                </div>
              </div>
            </div>
          </MotionReveal>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <MotionReveal delay={60}>
              <Tilt3DCard maxTilt={4} className="elqyra-card elqyra-card-hover h-full overflow-hidden">
                <div className="h-[3px] w-full bg-gradient-to-r from-[#0284C7] to-[#38BDF8]" />
                <div className="p-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7] border border-[#38BDF8]/30">
                    <Compass className="w-5 h-5" />
                  </div>
                  <h2 className="mt-4 font-heading text-xl font-bold text-[#12171A]">Our Vision</h2>
                  <p className="mt-2.5 text-sm text-[#4A585D] leading-relaxed">
                    To be Tamil Nadu’s most trusted engineering and technical talent partner—helping
                    local businesses modernize operations with reliable software and empowering
                    students to build production-ready systems before graduation.
                  </p>
                </div>
              </Tilt3DCard>
            </MotionReveal>

            <MotionReveal delay={140}>
              <Tilt3DCard maxTilt={4} className="elqyra-card elqyra-card-hover h-full overflow-hidden">
                <div className="h-[3px] w-full bg-gradient-to-r from-[#4F46E5] to-[#818CF8]" />
                <div className="p-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5] border border-[#818CF8]/30">
                    <Target className="w-5 h-5" />
                  </div>
                  <h2 className="mt-4 font-heading text-xl font-bold text-[#12171A]">Our Mission</h2>
                  <p className="mt-2.5 text-sm text-[#4A585D] leading-relaxed">
                    Deliver transparent INR-scoped software, AI automation, and local SEO growth
                    campaigns while partnering with colleges through zero-fixed-overhead bootcamps
                    anchored in real project execution.
                  </p>
                </div>
              </Tilt3DCard>
            </MotionReveal>
          </div>
        </div>
      </section>

      <section className="border-y border-[#DCE8E6]/80 bg-white/55 backdrop-blur-[2px] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <span className="text-xs font-bold uppercase tracking-widest text-[#008B74]">
              Engineering Standards
            </span>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#12171A]">
              Four Core Engineering Principles
            </h2>
          </MotionReveal>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <MotionReveal key={item.title} delay={idx * 70}>
                  <Tilt3DCard className="elqyra-card elqyra-card-hover h-full overflow-hidden">
                    <div className={`h-[3px] w-full bg-gradient-to-r ${item.topBar}`} />
                    <div className="p-6">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${item.iconBox}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="mt-4 font-heading text-base font-bold text-[#12171A]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#4A585D] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </Tilt3DCard>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pure Light Mode Founder Spotlight */}
      <section className="elqyra-section-spread py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal delay={80}>
            <Tilt3DCard maxTilt={3} className="rounded-2xl sm:rounded-3xl border border-[#DCE8E6] bg-white overflow-hidden shadow-elevated">
              <div className="h-[3px] w-full bg-gradient-to-r from-[#008B74] via-[#00C89E] to-[#0284C7]" />
              <div className="p-5 sm:p-7 lg:p-10">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#DCE8E6] bg-[#EFF9F7] px-3.5 py-1 text-xs font-semibold text-[#054E41]">
                    Leadership Spotlight · {ELQYRA_CONFIG.businessStructure}
                  </span>
                  <h2 className="mt-4 font-heading text-2xl font-extrabold text-[#12171A] sm:text-3xl">
                    {ELQYRA_CONFIG.founderName}
                  </h2>
                  <p className="mt-1 font-heading text-sm font-semibold text-[#008B74]">
                    {ELQYRA_CONFIG.founderTitle} — {ELQYRA_CONFIG.companyName}
                  </p>
                  <p className="mt-4 text-sm text-[#4A585D] leading-relaxed">
                    Leading architecture, full-stack product delivery, AI workflow automation, and
                    institutional technical training directly from {ELQYRA_CONFIG.location}. Every
                    client project and campus engagement receives direct architectural oversight from
                    scoping through final deployment.
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#4A585D]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#008B74]" />
                      {ELQYRA_CONFIG.location}
                    </span>
                    <span>Operating Schedule: {ELQYRA_CONFIG.operatingSchedule}</span>
                  </div>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      `Hello ${ELQYRA_CONFIG.founderName}, I would like to discuss a project with ELQYRA TECHNOLOGIES.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="elqyra-btn-secondary w-full justify-start"
                  >
                    <MessageCircle className="w-4 h-4 text-[#008B74]" />
                    WhatsApp: {ELQYRA_CONFIG.whatsappDisplay}
                  </a>
                  <a
                    href={buildTelUrl()}
                    className="elqyra-btn-secondary w-full justify-start"
                  >
                    <Phone className="w-4 h-4 text-[#0284C7]" />
                    Call: {ELQYRA_CONFIG.whatsappDisplay}
                  </a>
                  <a
                    href={buildMailtoUrl('Direct Inquiry — ELQYRA TECHNOLOGIES', '')}
                    className="elqyra-btn-primary w-full justify-start"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span className="break-all sm:break-normal">Email {ELQYRA_CONFIG.email}</span>
                  </a>
                  <Link
                    to="/contact"
                    className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#008B74] hover:underline"
                  >
                    Or submit a structured proposal brief
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
              </div>
            </Tilt3DCard>
          </MotionReveal>
        </div>
      </section>
    </div>
  );
}
