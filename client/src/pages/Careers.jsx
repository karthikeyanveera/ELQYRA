import { useState, useRef } from 'react';
import {
  Briefcase,
  MapPin,
  CheckCircle2,
  ArrowRight,
  Mail,
  MessageCircle,
  Loader2
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Tilt3DCard from '../components/Tilt3DCard';
import MotionReveal from '../components/MotionReveal';
import { submitCareerApplication } from '../services/api';
import {
  ELQYRA_CONFIG,
  buildMailtoUrl,
  buildWhatsAppUrl
} from '../config/elqyraConfig';

const DEPARTMENTS = ['All Roles', 'Engineering & AI', 'Growth & Marketing', 'Technical Training'];

const OPEN_POSITIONS = [
  {
    title: 'Full-Stack Web & React Developer',
    department: 'Engineering & AI',
    topBar: 'from-[#008B74] to-[#00C89E]',
    badgeStyle: 'border-[#DCE8E6] bg-[#EFF9F7] text-[#054E41]',
    location: 'Coimbatore / Hybrid',
    engagement: 'Full-Time / Project-Based',
    description:
      'Build responsive React + Tailwind user interfaces, Node.js/Express REST APIs, and MongoDB-backed admin dashboards for client platforms.',
    skills: ['React 18', 'Tailwind CSS', 'Node.js & Express', 'MongoDB']
  },
  {
    title: 'AI & Python Automation Engineer',
    department: 'Engineering & AI',
    topBar: 'from-[#0284C7] to-[#38BDF8]',
    badgeStyle: 'border-[#38BDF8]/30 bg-[#E0F2FE] text-[#0284C7]',
    location: 'Coimbatore / Hybrid',
    engagement: 'Full-Time / Project-Based',
    description:
      'Design practical Python automation pipelines, multilingual voice AI flows (Tamil, Hindi, English), and API integration workflows.',
    skills: ['Python', 'Voice / NLP Workflows', 'REST APIs', 'Automation Scripting']
  },
  {
    title: 'Digital Marketing & Local SEO Specialist',
    department: 'Growth & Marketing',
    topBar: 'from-[#D97706] to-[#F59E0B]',
    badgeStyle: 'border-[#F59E0B]/30 bg-[#FEF3C7] text-[#D97706]',
    location: 'Coimbatore / Hybrid',
    engagement: 'Part-Time / Retainer',
    description:
      'Manage Google Business Profiles, regional Tamil Nadu search rankings, social creative calendars, and lead-generation campaigns.',
    skills: ['Local SEO', 'Google Business Profile', 'Meta & Google Ads', 'Content Strategy']
  },
  {
    title: 'Campus Technical Trainer',
    department: 'Technical Training',
    topBar: 'from-[#4F46E5] to-[#818CF8]',
    badgeStyle: 'border-[#818CF8]/30 bg-[#EEF2FF] text-[#4F46E5]',
    location: 'Coimbatore & Tamil Nadu Campuses',
    engagement: 'Bootcamp / Cohort-Based',
    description:
      'Deliver practical hands-on workshops in Full-Stack Web Development, Python Automation, or Digital Growth at partner colleges.',
    skills: ['Live Coding Instruction', 'Project Mentoring', 'Full-Stack or AI', 'Workshop Delivery']
  }
];

const SELECTION_STEPS = [
  { step: '01', title: 'Application Review', detail: 'We review your skills, portfolio, and project links.' },
  { step: '02', title: 'Practical Task', detail: 'A concise real-world build or growth exercise.' },
  { step: '03', title: 'Technical Discussion', detail: 'Direct conversation with Karthikeyan V on architecture and goals.' },
  { step: '04', title: 'Onboarding', detail: 'Clear role scope, schedule alignment, and team integration.' }
];

export default function Careers({ onShowToast }) {
  const formRef = useRef(null);
  const [selectedDepartment, setSelectedDepartment] = useState('All Roles');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: OPEN_POSITIONS[0].title,
    portfolioUrl: '',
    coverNote: ''
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const visiblePositions =
    selectedDepartment === 'All Roles'
      ? OPEN_POSITIONS
      : OPEN_POSITIONS.filter((job) => job.department === selectedDepartment);

  function handleApplyNow(roleTitle) {
    setFormData((prev) => ({ ...prev, role: roleTitle }));
    setSubmittedRecord(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  }

  function validate() {
    const nextErrors = {};
    if (!formData.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'A valid email address is required.';
    }
    if (!formData.phone.trim()) nextErrors.phone = 'Phone or WhatsApp number is required.';
    if (!formData.role.trim()) nextErrors.role = 'Please select a role.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function buildApplicationSummary(refId) {
    return [
      `Application Reference: ${refId || 'Draft'}`,
      `Role: ${formData.role}`,
      `Candidate: ${formData.fullName}`,
      `Email: ${formData.email}`,
      `Phone: ${formData.phone}`,
      formData.portfolioUrl ? `Portfolio / GitHub URL: ${formData.portfolioUrl}` : '',
      formData.coverNote ? `Note: ${formData.coverNote}` : ''
    ]
      .filter(Boolean)
      .join('\n');
  }

  async function triggerChannelDispatch(channel, refId) {
    const summary = buildApplicationSummary(refId);

    if (channel === 'Email') {
      window.location.href = buildMailtoUrl(
        `Career Application: ${formData.role} (${formData.fullName})`,
        summary
      );
      return;
    }

    if (channel === 'WhatsApp') {
      window.open(buildWhatsAppUrl(summary), '_blank', 'noopener,noreferrer');
    }
  }

  async function handleSubmit(event, preferredChannel = 'Direct Portal') {
    if (event) event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await submitCareerApplication({
        ...formData,
        preferredChannel
      });

      setSubmittedRecord({
        referenceId: response.referenceId,
        role: formData.role,
        fullName: formData.fullName
      });

      onShowToast({
        title: 'Application Saved',
        message: `Reference ID ${response.referenceId} recorded successfully.`
      });

      if (preferredChannel !== 'Direct Portal') {
        await triggerChannelDispatch(preferredChannel, response.referenceId);
      }
    } catch (error) {
      onShowToast({
        type: 'error',
        title: 'Database Save Unavailable',
        message: `${error.message} You can still send your application directly below.`
      });
      if (preferredChannel !== 'Direct Portal') {
        await triggerChannelDispatch(preferredChannel, 'Direct-Channel');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        breadcrumb="Careers"
        badge={`Careers at ${ELQYRA_CONFIG.companyName}`}
        badgeIcon={Briefcase}
        title="Build Practical Software, AI Workflows & Campus Impact With Us"
        subtitle="Join our Coimbatore-based team working on real client web platforms, AI automation, regional digital growth, and college engineering bootcamps."
      />

      <section className="elqyra-section-spread py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter jobs by department">
            {DEPARTMENTS.map((dept) => {
              const active = selectedDepartment === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDepartment(dept)}
                  aria-pressed={active}
                  className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#00C89E]/15 ${
                    active
                      ? 'border-[#008B74] bg-[#008B74] text-white shadow-sm'
                      : 'border-[#DCE8E6] bg-white text-[#4A585D] hover:border-[#008B74]/50 hover:text-[#12171A]'
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {visiblePositions.map((job, idx) => (
              <MotionReveal key={job.title} delay={idx * 80}>
                <Tilt3DCard maxTilt={4} className="elqyra-card elqyra-card-hover h-full overflow-hidden">
                  <div className={`h-[3px] w-full bg-gradient-to-r ${job.topBar}`} />
                  <article className="flex h-full flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${job.badgeStyle}`}>
                          {job.department}
                        </span>
                        <span className="text-xs font-medium text-[#4A585D]">{job.engagement}</span>
                      </div>

                      <h2 className="mt-4 font-heading text-xl font-bold text-[#12171A]">
                        {job.title}
                      </h2>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#4A585D]">
                        <MapPin className="w-3.5 h-3.5 text-[#008B74]" />
                        {job.location}
                      </p>

                      <p className="mt-3 text-sm text-[#4A585D] leading-relaxed">
                        {job.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {job.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-lg border border-[#DCE8E6] bg-[#F7FAFA] px-2.5 py-1 text-xs font-medium text-[#12171A]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#DCE8E6]">
                      <button
                        type="button"
                        onClick={() => handleApplyNow(job.title)}
                        className="elqyra-btn-primary w-full sm:w-auto"
                      >
                        Apply Now
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                </Tilt3DCard>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[#DCE8E6]/80 bg-white/60 backdrop-blur-[2px] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <span className="text-xs font-bold uppercase tracking-widest text-[#008B74]">
              Hiring Process
            </span>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#12171A]">
              4-Step Selection Process
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SELECTION_STEPS.map((item) => (
                <div key={item.step} className="rounded-2xl border border-[#DCE8E6] bg-white p-5 shadow-card">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF9F7] border border-[#DCE8E6] font-heading text-xs font-extrabold text-[#054E41]">
                    {item.step}
                  </span>
                  <h3 className="mt-3 font-heading text-base font-bold text-[#12171A]">{item.title}</h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#4A585D] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </MotionReveal>
        </div>
      </section>

      <section id="application-form" ref={formRef} className="elqyra-section-spread py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <MotionReveal delay={80}>
            <div className="rounded-2xl sm:rounded-3xl border border-[#DCE8E6] bg-white p-5 sm:p-7 lg:p-10 shadow-elevated">
              <div className="flex flex-col justify-between gap-4 border-b border-[#DCE8E6] pb-6 sm:flex-row sm:items-center">
                <div className="max-w-2xl">
                  <h2 className="font-heading text-2xl font-extrabold text-[#12171A]">
                    Submit Your Application
                  </h2>
                  <p className="mt-1.5 text-sm text-[#4A585D]">
                    Applications are saved directly to our candidate database and assigned an official
                    tracking reference ID.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#054E41]">
                  <span className="rounded-full bg-[#EFF9F7] px-3 py-1 border border-[#DCE8E6]">
                    Step 1: Details
                  </span>
                  <span className="text-[#4A585D]">→</span>
                  <span className="rounded-full bg-[#F7FAFA] px-3 py-1 border border-[#DCE8E6] text-[#4A585D]">
                    Step 2: Reference ID
                  </span>
                </div>
              </div>

              {submittedRecord && (
                <div className="animate-fade-in mt-6 rounded-2xl border border-[#008B74]/40 bg-[#EFF9F7] p-5 shadow-sm">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#008B74] shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-heading text-base font-bold text-[#032E26]">
                        Application Received Successfully
                      </h3>
                      <p className="mt-1 text-sm text-[#054E41]">
                        Thank you, <strong>{submittedRecord.fullName}</strong>. Your application for{' '}
                        <strong>{submittedRecord.role}</strong> is logged under Reference ID:{' '}
                        <span className="inline-block rounded-lg bg-white px-2.5 py-0.5 font-heading font-bold text-[#008B74] border border-[#DCE8E6]">
                          {submittedRecord.referenceId}
                        </span>
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => triggerChannelDispatch('Email', submittedRecord.referenceId)}
                          className="elqyra-btn-secondary py-2 px-3.5 text-xs"
                        >
                          <Mail className="w-3.5 h-3.5 text-[#008B74]" />
                          Send Copy via Email
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerChannelDispatch('WhatsApp', submittedRecord.referenceId)}
                          className="elqyra-btn-secondary py-2 px-3.5 text-xs"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#008B74]" />
                          Send via WhatsApp
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={(e) => handleSubmit(e, 'Direct Portal')} className="mt-8 space-y-5" noValidate>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="career-fullName" className="elqyra-label">
                      Full Name *
                    </label>
                    <input
                      id="career-fullName"
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                      placeholder="Your full name"
                      className="elqyra-input"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="career-email" className="elqyra-label">
                      Email Address *
                    </label>
                    <input
                      id="career-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="you@example.com"
                      className="elqyra-input"
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="career-phone" className="elqyra-label">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="career-phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+91 85318 03653"
                      className="elqyra-input"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                  </div>

                  <div>
                    <label htmlFor="career-role" className="elqyra-label">
                      Role Applying For *
                    </label>
                    <select
                      id="career-role"
                      value={formData.role}
                      onChange={(e) => handleChange('role', e.target.value)}
                      className="elqyra-input"
                    >
                      {OPEN_POSITIONS.map((job) => (
                        <option key={job.title} value={job.title}>
                          {job.title}
                        </option>
                      ))}
                    </select>
                    {errors.role && <p className="mt-1 text-xs text-red-600">{errors.role}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="career-portfolio" className="elqyra-label">
                    Portfolio / GitHub / Project URL
                  </label>
                  <input
                    id="career-portfolio"
                    type="url"
                    value={formData.portfolioUrl}
                    onChange={(e) => handleChange('portfolioUrl', e.target.value)}
                    placeholder="https://github.com/username or https://yourportfolio.com"
                    className="elqyra-input"
                  />
                </div>

                <div>
                  <label htmlFor="career-note" className="elqyra-label">
                    Cover Note & Relevant Projects
                  </label>
                  <textarea
                    id="career-note"
                    rows={4}
                    value={formData.coverNote}
                    onChange={(e) => handleChange('coverNote', e.target.value)}
                    placeholder="Briefly share projects you have shipped, tools you enjoy, and your availability."
                    className="elqyra-input"
                  />
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="elqyra-btn-primary w-full px-6 py-3 sm:w-auto"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Submit Application
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmit(null, 'WhatsApp')}
                    className="elqyra-btn-secondary w-full py-3 sm:w-auto"
                  >
                    <MessageCircle className="w-4 h-4 text-[#008B74]" />
                    Save & Send via WhatsApp
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmit(null, 'Email')}
                    className="elqyra-btn-secondary w-full py-3 sm:w-auto"
                  >
                    <Mail className="w-4 h-4 text-[#008B74]" />
                    Save & Send via Email
                  </button>
                </div>
              </form>
            </div>
          </MotionReveal>
        </div>
      </section>
    </div>
  );
}
