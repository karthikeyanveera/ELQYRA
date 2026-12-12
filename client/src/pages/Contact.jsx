import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  MessageCircle,
  Phone,
  Mail,
  CheckCircle2,
  MapPin,
  Clock,
  Loader2
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Tilt3DCard from '../components/Tilt3DCard';
import MotionReveal from '../components/MotionReveal';
import { submitInquiry } from '../services/api';
import {
  ELQYRA_CONFIG,
  buildWhatsAppUrl,
  buildTelUrl,
  buildMailtoUrl
} from '../config/elqyraConfig';

const INQUIRY_TYPES = [
  'Software, Web, Mobile & AI Engineering',
  'Digital Marketing, Local SEO & Brand Growth',
  'Academy & College Technical Training Collaborations',
  'Website Development',
  'General Business Inquiry'
];

export default function Contact({ onShowToast }) {
  const location = useLocation();
  const routeState = location.state || {};

  const [formData, setFormData] = useState({
    fullName: '',
    organization: '',
    email: '',
    phone: '',
    inquiryType: INQUIRY_TYPES[0],
    budgetOrBatch: '',
    requirements: ''
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    if (!routeState || Object.keys(routeState).length === 0) return;

    setFormData((prev) => {
      const next = { ...prev };

      if (routeState.preselectedService) {
        next.inquiryType = routeState.preselectedService;
      }

      if (routeState.prefillBudget) {
        next.budgetOrBatch = routeState.prefillBudget;
      }

      if (routeState.academyConfig) {
        const { track, batchSize, format } = routeState.academyConfig;
        next.inquiryType = 'Academy & College Technical Training Collaborations';
        next.budgetOrBatch = `${track} | ${batchSize} Students | ${format}`;
        next.requirements =
          `Institutional Bootcamp Collaboration Request:\n` +
          `• Technical Track: ${track}\n` +
          `• Estimated Batch Size: ${batchSize} Students\n` +
          `• Preferred Format: ${format}\n` +
          `• Model: Zero-Fixed-Overhead Institutional Partnership (Custom MoU)`;
      }

      if (routeState.pricingQuote) {
        const { tier, addOns, urgency, estimatedRange, milestoneSplit } = routeState.pricingQuote;
        next.budgetOrBatch = `${estimatedRange} (${urgency})`;
        next.requirements =
          `Quote Calculator Scope:\n` +
          `• Tier: ${tier}\n` +
          `• Add-Ons: ${addOns.length > 0 ? addOns.join(', ') : 'None'}\n` +
          `• Timeline: ${urgency}\n` +
          `• Estimated Range: ${estimatedRange}\n` +
          `• Payment Milestone: ${milestoneSplit}`;
      }

      return next;
    });
  }, [routeState]);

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
    if (!formData.requirements.trim()) {
      nextErrors.requirements = 'Please share your project or campus requirements.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function buildProposalSummary(refId) {
    return [
      `Proposal Reference: ${refId || 'Inquiry'}`,
      `Name: ${formData.fullName}`,
      formData.organization ? `Company / College: ${formData.organization}` : '',
      `Email: ${formData.email}`,
      `Phone: ${formData.phone}`,
      `Inquiry Type: ${formData.inquiryType}`,
      formData.budgetOrBatch ? `Budget / Batch Info: ${formData.budgetOrBatch}` : '',
      `Requirements:\n${formData.requirements}`
    ]
      .filter(Boolean)
      .join('\n');
  }

  async function openSelectedChannel(channel, refId) {
    const summary = buildProposalSummary(refId);

    if (channel === 'WhatsApp') {
      window.open(buildWhatsAppUrl(summary), '_blank', 'noopener,noreferrer');
      return;
    }

    if (channel === 'Email') {
      window.location.href = buildMailtoUrl(
        `Proposal Inquiry (${refId}) — ${formData.inquiryType}`,
        summary
      );
    }
  }

  async function handleSubmit(event, channel = 'Direct Portal') {
    if (event) event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await submitInquiry({
        ...formData,
        preferredChannel: channel
      });

      setSubmittedRecord({
        referenceId: response.referenceId,
        fullName: formData.fullName,
        inquiryType: formData.inquiryType
      });

      onShowToast({
        title: 'Proposal Inquiry Saved',
        message: `Reference ID ${response.referenceId} generated successfully.`
      });

      if (channel !== 'Direct Portal') {
        await openSelectedChannel(channel, response.referenceId);
      }
    } catch (error) {
      onShowToast({
        type: 'error',
        title: 'Server Save Unavailable',
        message: `${error.message} Proceeding with your direct contact channel.`
      });

      if (channel !== 'Direct Portal') {
        await openSelectedChannel(channel, 'Direct-Channel');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        breadcrumb="Contact"
        badge={`Contact & Proposal Desk · ${ELQYRA_CONFIG.shortLocation}`}
        title="Start a Software Build, Growth Retainer or Campus Collaboration"
        subtitle="Reach out directly via WhatsApp, Phone, or Email, or submit your structured brief below to receive a tracked Reference ID and tailored proposal within 24 hours."
      />

      <section className="elqyra-section-spread py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <MotionReveal delay={40}>
              <Tilt3DCard maxTilt={4} className="elqyra-card elqyra-card-hover h-full overflow-hidden">
                <div className="h-[3px] w-full bg-gradient-to-r from-[#008B74] to-[#00C89E]" />
                <div className="flex h-full flex-col justify-between p-6">
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF9F7] text-[#008B74] border border-[#DCE8E6]">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <h2 className="mt-4 font-heading text-lg font-bold text-[#12171A]">
                      WhatsApp & Phone Direct
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-[#008B74]">
                      {ELQYRA_CONFIG.whatsappDisplay}
                    </p>
                    <p className="mt-2 text-xs sm:text-sm text-[#4A585D]">
                      Fastest channel for project scoping calls and quick campus coordination.
                    </p>
                  </div>
                  <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                    <a
                      href={buildWhatsAppUrl(
                        `Hello ${ELQYRA_CONFIG.companyName}, I would like to discuss a project.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="elqyra-btn-primary flex-1"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Message on WhatsApp
                    </a>
                    <a href={buildTelUrl()} className="elqyra-btn-secondary flex-1">
                      <Phone className="w-4 h-4 text-[#0284C7]" />
                      Call Now
                    </a>
                  </div>
                </div>
              </Tilt3DCard>
            </MotionReveal>

            <MotionReveal delay={100}>
              <Tilt3DCard maxTilt={4} className="elqyra-card elqyra-card-hover h-full overflow-hidden">
                <div className="h-[3px] w-full bg-gradient-to-r from-[#4F46E5] to-[#818CF8]" />
                <div className="flex h-full flex-col justify-between p-6">
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5] border border-[#818CF8]/30">
                      <Mail className="w-5 h-5" />
                    </div>
                    <h2 className="mt-4 font-heading text-lg font-bold text-[#12171A]">Email Desk</h2>
                    <p className="mt-1 text-sm font-semibold text-[#4F46E5] break-all sm:break-normal">
                      {ELQYRA_CONFIG.email}
                    </p>
                    <p className="mt-2 text-xs sm:text-sm text-[#4A585D]">
                      Send detailed RFP documents, college brochures, or formal inquiries directly.
                    </p>
                  </div>
                  <a
                    href={buildMailtoUrl('Proposal Request — ELQYRA TECHNOLOGIES', '')}
                    className="elqyra-btn-secondary mt-5 w-full"
                  >
                    <Mail className="w-4 h-4 text-[#4F46E5]" />
                    Send Email
                  </a>
                </div>
              </Tilt3DCard>
            </MotionReveal>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <MotionReveal delay={80}>
                <div className="rounded-2xl sm:rounded-3xl border border-[#DCE8E6] bg-white p-5 sm:p-7 lg:p-9 shadow-elevated">
                  <div className="flex flex-col justify-between gap-4 border-b border-[#DCE8E6] pb-6 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="font-heading text-2xl font-extrabold text-[#12171A]">
                        Project & Institutional Proposal Form
                      </h2>
                      <p className="mt-1.5 text-sm text-[#4A585D]">
                        Save your inquiry to our database and optionally launch WhatsApp or Email with
                        your pre-formatted brief.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#054E41] shrink-0">
                      <span className="rounded-full bg-[#EFF9F7] px-3 py-1 border border-[#DCE8E6]">
                        1. Scope
                      </span>
                      <span className="text-[#4A585D]">→</span>
                      <span className="rounded-full bg-[#F7FAFA] px-3 py-1 border border-[#DCE8E6] text-[#4A585D]">
                        2. ELQ-INQ ID
                      </span>
                    </div>
                  </div>

                  {submittedRecord && (
                    <div className="animate-fade-in mt-6 rounded-2xl border border-[#008B74]/40 bg-[#EFF9F7] p-5 shadow-sm">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-6 h-6 text-[#008B74] shrink-0 mt-0.5" />
                        <div>
                          <h3 className="font-heading text-base font-bold text-[#032E26]">
                            Proposal Inquiry Saved
                          </h3>
                          <p className="mt-1 text-sm text-[#054E41]">
                            Thank you, <strong>{submittedRecord.fullName}</strong>. Your inquiry for{' '}
                            <strong>{submittedRecord.inquiryType}</strong> is registered under
                            Reference ID:{' '}
                            <span className="inline-block rounded-lg bg-white px-2.5 py-0.5 font-heading font-bold text-[#008B74] border border-[#DCE8E6]">
                              {submittedRecord.referenceId}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <form
                    onSubmit={(e) => handleSubmit(e, 'Direct Portal')}
                    className="mt-7 space-y-5"
                    noValidate
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-fullName" className="elqyra-label">
                          Full Name *
                        </label>
                        <input
                          id="contact-fullName"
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
                        <label htmlFor="contact-organization" className="elqyra-label">
                          Company / College Name
                        </label>
                        <input
                          id="contact-organization"
                          type="text"
                          value={formData.organization}
                          onChange={(e) => handleChange('organization', e.target.value)}
                          placeholder="Business or institution name"
                          className="elqyra-input"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-email" className="elqyra-label">
                          Email Address *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleChange('email', e.target.value)}
                          placeholder="name@company.com"
                          className="elqyra-input"
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="contact-phone" className="elqyra-label">
                          Phone / WhatsApp Number *
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => handleChange('phone', e.target.value)}
                          placeholder="+91 85318 03653"
                          className="elqyra-input"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="contact-inquiryType" className="elqyra-label">
                          Inquiry Type
                        </label>
                        <select
                          id="contact-inquiryType"
                          value={formData.inquiryType}
                          onChange={(e) => handleChange('inquiryType', e.target.value)}
                          className="elqyra-input"
                        >
                          {INQUIRY_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="contact-budgetOrBatch" className="elqyra-label">
                          Estimated Budget (INR) / Batch Info
                        </label>
                        <input
                          id="contact-budgetOrBatch"
                          type="text"
                          value={formData.budgetOrBatch}
                          onChange={(e) => handleChange('budgetOrBatch', e.target.value)}
                          placeholder="e.g. ₹25,000 – ₹60,000 or 60 Students"
                          className="elqyra-input"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-requirements" className="elqyra-label">
                        Project Requirements / Collaboration Scope *
                      </label>
                      <textarea
                        id="contact-requirements"
                        rows={5}
                        value={formData.requirements}
                        onChange={(e) => handleChange('requirements', e.target.value)}
                        placeholder="Describe your product goals, target launch timeline, or college workshop preferences..."
                        className="elqyra-input"
                      />
                      {errors.requirements && (
                        <p className="mt-1 text-xs text-red-600">{errors.requirements}</p>
                      )}
                    </div>

                    <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="elqyra-btn-primary w-full px-6 py-3 sm:w-auto"
                      >
                        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        Save & Submit Proposal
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

            <div className="lg:col-span-4 space-y-6">
              <MotionReveal delay={140}>
                <div className="elqyra-card p-6">
                  <h3 className="font-heading text-lg font-bold text-[#12171A]">
                    Consultancy Overview
                  </h3>
                  <dl className="mt-4 space-y-3.5 text-sm">
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-[#4A585D]">
                        Principal Lead
                      </dt>
                      <dd className="mt-0.5 font-semibold text-[#12171A]">
                        {ELQYRA_CONFIG.founderName} ({ELQYRA_CONFIG.businessStructure})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-[#4A585D]">
                        Location
                      </dt>
                      <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-[#12171A]">
                        <MapPin className="w-4 h-4 text-[#008B74] shrink-0" />
                        {ELQYRA_CONFIG.location}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-[#4A585D]">
                        Operating Schedule
                      </dt>
                      <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-[#12171A]">
                        <Clock className="w-4 h-4 text-[#008B74] shrink-0" />
                        {ELQYRA_CONFIG.operatingSchedule}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-[#4A585D]">
                        Track Record
                      </dt>
                      <dd className="mt-0.5 font-semibold text-[#008B74]">
                        {ELQYRA_CONFIG.trackRecordHighlight}
                      </dd>
                    </div>
                  </dl>
                </div>
              </MotionReveal>

              <MotionReveal delay={180}>
                <div className="rounded-2xl border border-[#DCE8E6] bg-[#EFF9F7]/75 p-6 shadow-card">
                  <h3 className="font-heading text-base font-bold text-[#032E26]">
                    What Happens After You Submit?
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-[#054E41]">
                    <li>1. Instant Reference ID confirmation for your records.</li>
                    <li>2. Scope and technical feasibility review within 24 hours.</li>
                    <li>3. Clear INR milestone plan or custom institutional MoU discussion.</li>
                  </ul>
                </div>
              </MotionReveal>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
