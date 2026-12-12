import { Link, useNavigate } from 'react-router-dom';
import { Code2, TrendingUp, GraduationCap, CheckCircle2, ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Tilt3DCard from '../components/Tilt3DCard';
import MotionReveal from '../components/MotionReveal';

const SERVICE_VERTICALS = [
  {
    id: 'engineering',
    icon: Code2,
    topBar: 'from-[#008B74] via-[#00C89E] to-[#0284C7]',
    iconBox: 'bg-[#EFF9F7] text-[#008B74] border-[#DCE8E6]',
    badgeStyle: 'bg-[#E0F2FE]/70 text-[#0284C7] border-[#38BDF8]/30',
    checkColor: 'text-[#008B74]',
    title: 'Software, Web, Mobile & AI Engineering',
    badge: 'End-to-End Product Delivery',
    summary:
      'Production-ready web portals, custom SaaS and internal business dashboards, cross-platform mobile applications, and practical AI voice or workflow automation.',
    deliverables: [
      'Responsive business websites and custom React + Node.js web apps',
      'Cross-platform mobile apps with clean REST API backends',
      'Multilingual AI voice assistants (Tamil, Hindi & English) & workflow bots',
      'Role-based admin dashboards, analytics, and booking engines',
      'Cloud deployment, SSL setup, and full source code handover'
    ],
    timeline: '1 – 6 Weeks depending on scope'
  },
  {
    id: 'growth',
    icon: TrendingUp,
    topBar: 'from-[#D97706] to-[#F59E0B]',
    iconBox: 'bg-[#FEF3C7] text-[#D97706] border-[#F59E0B]/30',
    badgeStyle: 'bg-[#FEF3C7]/75 text-[#D97706] border-[#F59E0B]/30',
    checkColor: 'text-[#D97706]',
    title: 'Digital Marketing, Local SEO & Brand Growth',
    badge: 'Regional Lead Generation',
    summary:
      'Structured local search optimization, Google Business Profile management, social media brand creatives, and conversion-focused paid ad funnels.',
    deliverables: [
      'Google Business Profile optimization and Coimbatore / regional local SEO',
      'Monthly social media visual creatives and brand messaging calendars',
      'Meta and Google search campaign setup with lead tracking',
      'Landing page conversion optimization aligned with WhatsApp & inquiry flows',
      'Monthly performance review and clear lead attribution reporting'
    ],
    timeline: 'Monthly Retainer Engagement'
  },
  {
    id: 'academy',
    icon: GraduationCap,
    topBar: 'from-[#4F46E5] to-[#818CF8]',
    iconBox: 'bg-[#EEF2FF] text-[#4F46E5] border-[#818CF8]/30',
    badgeStyle: 'bg-[#EEF2FF] text-[#4F46E5] border-[#818CF8]/30',
    checkColor: 'text-[#4F46E5]',
    title: 'Academy & College Technical Training Collaborations',
    badge: 'Zero-Fixed-Overhead Partnership',
    summary:
      'Industry-aligned bootcamps, semester add-on tracks, and intensive workshops delivered directly to engineering and arts & science colleges.',
    deliverables: [
      'Full-Stack Web Development (React, Node.js, Express, MongoDB)',
      'Practical AI & Python Automation workflows',
      'Digital Marketing & Growth fundamentals with live campaign exercises',
      'Hands-on capstone projects reviewed by industry practitioners',
      'Custom MoU terms tailored privately with zero fixed college overhead'
    ],
    timeline: 'Weekend, Intensive, or Semester Formats'
  }
];

export default function Services() {
  const navigate = useNavigate();

  function handleRequestProposal(serviceTitle) {
    navigate('/contact', {
      state: {
        preselectedService: serviceTitle
      }
    });
  }

  return (
    <div>
      <PageHeader
        breadcrumb="Services"
        eyebrow="Our Services"
        title="Three Specialized Verticals Under One Engineering Partner"
        subtitle="Select a vertical below to review concrete deliverables and launch a pre-filled proposal request tailored to your goals."
        actions={
          <Link to="/pricing" className="elqyra-btn-secondary">
            Explore Packages
            <ArrowRight className="w-4 h-4" />
          </Link>
        }
      />

      <section className="elqyra-section-spread py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {SERVICE_VERTICALS.map((vertical, index) => {
            const Icon = vertical.icon;
            return (
              <MotionReveal key={vertical.id} delay={index * 90}>
                <Tilt3DCard maxTilt={3} className="elqyra-card elqyra-card-hover overflow-hidden">
                  <div className={`h-[3px] w-full bg-gradient-to-r ${vertical.topBar}`} />
                  <section className="p-5 sm:p-7 lg:p-9">
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
                      <div className="lg:col-span-5">
                        <div className="flex items-center gap-3">
                          <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${vertical.iconBox}`}>
                            <Icon className="w-6 h-6" />
                          </div>
                          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${vertical.badgeStyle}`}>
                            {vertical.badge}
                          </span>
                        </div>

                        <h2 className="mt-5 font-heading text-2xl font-bold text-[#12171A]">
                          {vertical.title}
                        </h2>
                        <p className="mt-3 text-sm text-[#4A585D] leading-relaxed">
                          {vertical.summary}
                        </p>
                        <p className="mt-4 text-xs font-semibold text-[#054E41]">
                          Typical Engagement:{' '}
                          <span className="text-[#008B74]">{vertical.timeline}</span>
                        </p>

                        <div className="mt-6">
                          <button
                            type="button"
                            onClick={() => handleRequestProposal(vertical.title)}
                            className="elqyra-btn-primary w-full sm:w-auto"
                          >
                            Request Proposal
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="lg:col-span-7 rounded-2xl border border-[#DCE8E6] bg-[#F7FAFA] p-6">
                        <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#032E26]">
                          Concrete Deliverables Checklist
                        </h3>
                        <ul className="mt-4 space-y-3">
                          {vertical.deliverables.map((item) => (
                            <li key={item} className="flex items-start gap-3 text-sm text-[#12171A]">
                              <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${vertical.checkColor}`} />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </section>
                </Tilt3DCard>
              </MotionReveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
