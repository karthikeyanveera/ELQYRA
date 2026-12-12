import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Calculator,
  ArrowRight,
  Clock,
  Sparkles
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Tilt3DCard from '../components/Tilt3DCard';
import MotionReveal from '../components/MotionReveal';
import { formatInr } from '../config/elqyraConfig';

const PACKAGES = [
  {
    name: 'Business Launch Website',
    priceRange: '₹8,000 – ₹15,000',
    billing: 'One-time',
    topBar: 'from-[#008B74] to-[#00C89E]',
    priceColor: 'text-[#008B74]',
    checkColor: 'text-[#008B74]',
    description: 'Up to 5 responsive pages, WhatsApp integration, and foundational local SEO.',
    features: [
      'Up to 5 custom responsive pages',
      'Direct WhatsApp & lead inquiry form',
      'On-page local SEO & fast mobile load',
      'Clean deployment & handover'
    ],
    inquiryType: 'Website Development'
  },
  {
    name: 'Custom Web / Mobile / AI App MVP',
    priceRange: '₹25,000 – ₹60,000+',
    billing: 'Milestone-based',
    topBar: 'from-[#008B74] via-[#00C89E] to-[#0284C7]',
    priceColor: 'text-[#008B74]',
    checkColor: 'text-[#0284C7]',
    description: 'Custom UI/UX, backend & database architecture, admin panel, and AI integration.',
    features: [
      'Custom React UI/UX & API backend',
      'MongoDB database & role-based admin panel',
      'Optional AI workflow or voice assistant integration',
      '50% Advance / 50% Final Handover milestone split'
    ],
    inquiryType: 'Software, Web, Mobile & AI Engineering',
    highlighted: true
  },
  {
    name: 'Local Digital Growth Retainer',
    priceRange: '₹6,000 – ₹12,000 / month',
    billing: 'Monthly Retainer',
    topBar: 'from-[#D97706] to-[#F59E0B]',
    priceColor: 'text-[#D97706]',
    checkColor: 'text-[#D97706]',
    description:
      'Social media creatives, Google Business Profile & local SEO, and ad management (ad spend extra).',
    features: [
      'Google Business Profile & local search optimization',
      'Branded social media creative packs',
      'Campaign management (ad spend billed directly)',
      'Monthly lead & reach reporting'
    ],
    inquiryType: 'Digital Marketing, Local SEO & Brand Growth'
  },
  {
    name: 'Institutional Training Collaboration',
    priceRange: 'Custom MoU',
    billing: 'Per Batch / Academic Format',
    topBar: 'from-[#4F46E5] to-[#818CF8]',
    priceColor: 'text-[#4F46E5]',
    checkColor: 'text-[#4F46E5]',
    description:
      'Zero-fixed-overhead partnership tailored to student batch size, technical track, and duration.',
    features: [
      'Zero-Fixed-Overhead Institutional Partnership',
      'Full-Stack, Practical AI, or Digital Growth tracks',
      'Weekend, Intensive, or Semester Add-On formats',
      'Custom MoU terms discussed privately'
    ],
    inquiryType: 'Academy & College Technical Training Collaborations'
  }
];

const CALCULATOR_TIERS = [
  {
    id: 'launch-site',
    label: 'Business Launch Website',
    min: 8000,
    max: 15000,
    note: 'One-time engagement'
  },
  {
    id: 'custom-mvp',
    label: 'Custom Web / Mobile / AI App MVP',
    min: 25000,
    max: 60000,
    note: 'Milestone-based build'
  },
  {
    id: 'growth-retainer',
    label: 'Local Digital Growth Retainer (First Month)',
    min: 6000,
    max: 12000,
    note: 'Ad spend extra'
  }
];

const ADD_ONS = [
  { id: 'admin-dashboard', label: 'Custom Admin Dashboard', min: 6000, max: 12000 },
  { id: 'ai-workflow', label: 'AI Workflow Integration', min: 8000, max: 18000 },
  { id: 'local-seo', label: 'Local SEO Pack', min: 4000, max: 7500 }
];

const URGENCY_OPTIONS = [
  { id: 'standard', label: 'Standard Timeline', multiplier: 1 },
  { id: 'priority', label: 'Priority Fast-Track', multiplier: 1.2 }
];

export default function Pricing() {
  const navigate = useNavigate();
  const [selectedTierId, setSelectedTierId] = useState('custom-mvp');
  const [selectedAddOns, setSelectedAddOns] = useState(['admin-dashboard']);
  const [urgencyId, setUrgencyId] = useState('standard');

  const tier = CALCULATOR_TIERS.find((t) => t.id === selectedTierId) || CALCULATOR_TIERS[1];
  const urgency = URGENCY_OPTIONS.find((u) => u.id === urgencyId) || URGENCY_OPTIONS[0];

  const addOnSums = selectedAddOns.reduce(
    (acc, id) => {
      const found = ADD_ONS.find((item) => item.id === id);
      if (found) {
        acc.min += found.min;
        acc.max += found.max;
      }
      return acc;
    },
    { min: 0, max: 0 }
  );

  const estimatedMin = Math.round((tier.min + addOnSums.min) * urgency.multiplier);
  const estimatedMax = Math.round((tier.max + addOnSums.max) * urgency.multiplier);
  const advanceMin = Math.round(estimatedMin * 0.5);
  const advanceMax = Math.round(estimatedMax * 0.5);

  function toggleAddOn(id) {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleSendQuoteToContact() {
    const chosenAddOnLabels = ADD_ONS.filter((a) => selectedAddOns.includes(a.id)).map(
      (a) => a.label
    );

    navigate('/contact', {
      state: {
        preselectedService:
          selectedTierId === 'growth-retainer'
            ? 'Digital Marketing, Local SEO & Brand Growth'
            : 'Software, Web, Mobile & AI Engineering',
        pricingQuote: {
          tier: tier.label,
          addOns: chosenAddOnLabels,
          urgency: urgency.label,
          estimatedRange: `${formatInr(estimatedMin)} – ${formatInr(estimatedMax)}`,
          milestoneSplit: `50% Advance (${formatInr(advanceMin)} – ${formatInr(advanceMax)}) / 50% Final Handover (${formatInr(advanceMin)} – ${formatInr(advanceMax)})`
        }
      }
    });
  }

  return (
    <div>
      <PageHeader
        breadcrumb="Packages"
        eyebrow="Engagement & Packages"
        title={
          <>
            Transparent Project <span className="text-[#008B74]">Packages</span> & Milestone Plans
          </>
        }
        subtitle="Clear Indian Rupee engagement bands with structured 50% Advance / 50% Final Handover milestones. Institutional training collaborations operate via custom MoU with zero fixed overhead."
      />

      <section className="elqyra-section-spread py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PACKAGES.map((pkg, index) => (
              <MotionReveal key={pkg.name} delay={index * 80}>
                <Tilt3DCard
                  maxTilt={4}
                  className={`elqyra-card-hover h-full rounded-2xl border shadow-card overflow-hidden ${
                    pkg.highlighted
                      ? 'border-[#008B74] bg-[#EFF9F7]/50'
                      : 'border-[#DCE8E6] bg-white'
                  }`}
                >
                  <div className={`h-[3px] w-full bg-gradient-to-r ${pkg.topBar}`} />
                  <div className="flex h-full flex-col justify-between p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-block rounded-full border border-[#DCE8E6] bg-white px-3 py-1 text-[11px] font-semibold text-[#054E41]">
                          {pkg.billing}
                        </span>
                        {pkg.highlighted && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#008B74] to-[#0284C7] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                            <Sparkles className="w-3 h-3" />
                            Most Requested
                          </span>
                        )}
                      </div>

                      <h2 className="mt-4 font-heading text-lg font-bold text-[#12171A]">{pkg.name}</h2>
                      <p className={`mt-2 font-heading text-2xl font-extrabold ${pkg.priceColor}`}>
                        {pkg.priceRange}
                      </p>
                      <p className="mt-2.5 text-xs sm:text-sm text-[#4A585D] leading-relaxed">
                        {pkg.description}
                      </p>

                      <ul className="mt-5 space-y-2.5 border-t border-[#DCE8E6] pt-4">
                        {pkg.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2 text-xs text-[#12171A]">
                            <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${pkg.checkColor}`} />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        navigate('/contact', {
                          state: {
                            preselectedService: pkg.inquiryType,
                            prefillBudget: `${pkg.name} (${pkg.priceRange})`
                          }
                        })
                      }
                      className={`mt-6 w-full ${
                        pkg.highlighted ? 'elqyra-btn-primary' : 'elqyra-btn-secondary'
                      }`}
                    >
                      Inquire About Package
                    </button>
                  </div>
                </Tilt3DCard>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#DCE8E6]/80 elqyra-section-spread py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal delay={80}>
            <div className="rounded-2xl sm:rounded-3xl border border-[#DCE8E6] bg-white overflow-hidden shadow-elevated">
              <div className="h-[3px] w-full bg-gradient-to-r from-[#008B74] via-[#00C89E] via-[#0284C7] to-[#D97706]" />
              <div className="p-5 sm:p-6 lg:p-9">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF9F7] text-[#008B74] border border-[#DCE8E6]">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-heading text-2xl font-extrabold text-[#12171A]">
                    Interactive Instant INR Quote & Milestone Calculator
                  </h2>
                  <p className="text-sm text-[#4A585D]">
                    Estimate your investment range and inspect the visual 50% Project Kickoff / 50%
                    Final Handover split.
                  </p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <h3 className="font-heading text-sm font-bold text-[#12171A]">
                      1. Choose Project Tier
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {CALCULATOR_TIERS.map((item) => {
                        const active = selectedTierId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedTierId(item.id)}
                            aria-pressed={active}
                            className={`rounded-2xl border p-4 text-left transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#00C89E]/15 ${
                              active
                                ? 'border-[#008B74] bg-[#EFF9F7] shadow-sm'
                                : 'border-[#DCE8E6] bg-[#F7FAFA] hover:border-[#008B74]/50'
                            }`}
                          >
                            <p className="font-heading text-sm font-bold text-[#12171A]">{item.label}</p>
                            <p className="mt-1 text-xs font-semibold text-[#008B74]">
                              {formatInr(item.min)} – {formatInr(item.max)}
                            </p>
                            <p className="mt-1 text-[11px] text-[#4A585D]">{item.note}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-heading text-sm font-bold text-[#12171A]">
                      2. Optional Add-Ons
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {ADD_ONS.map((addon) => {
                        const checked = selectedAddOns.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleAddOn(addon.id)}
                            aria-pressed={checked}
                            className={`rounded-2xl border p-4 text-left transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#00C89E]/15 ${
                              checked
                                ? 'border-[#008B74] bg-[#EFF9F7] shadow-sm'
                                : 'border-[#DCE8E6] bg-[#F7FAFA] hover:border-[#008B74]/50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-heading text-sm font-bold text-[#12171A]">
                                {addon.label}
                              </span>
                              <input
                                type="checkbox"
                                checked={checked}
                                readOnly
                                tabIndex={-1}
                                className="h-4 w-4 accent-[#008B74]"
                              />
                            </div>
                            <p className="mt-1.5 text-xs font-medium text-[#008B74]">
                              + {formatInr(addon.min)} – {formatInr(addon.max)}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-heading text-sm font-bold text-[#12171A]">
                      3. Timeline Urgency
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {URGENCY_OPTIONS.map((opt) => {
                        const active = urgencyId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setUrgencyId(opt.id)}
                            aria-pressed={active}
                            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#00C89E]/15 ${
                              active
                                ? 'border-[#008B74] bg-[#EFF9F7] shadow-sm'
                                : 'border-[#DCE8E6] bg-[#F7FAFA] hover:border-[#008B74]/50'
                            }`}
                          >
                            <div>
                              <p className="font-heading text-sm font-bold text-[#12171A]">{opt.label}</p>
                              <p className="mt-0.5 text-xs text-[#4A585D]">
                                {opt.id === 'priority'
                                  ? 'Dedicated accelerated sprint schedule'
                                  : 'Balanced standard delivery cadence'}
                              </p>
                            </div>
                            <Clock className="w-4 h-4 text-[#008B74] shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Pure Light Mode Output Summary Panel */}
                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-[#DCE8E6] bg-white p-6 h-full flex flex-col justify-between shadow-card">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#054E41]">
                        Estimated Investment Range
                      </p>
                      <p className="mt-2 font-heading text-3xl font-extrabold text-[#008B74]">
                        {formatInr(estimatedMin)} – {formatInr(estimatedMax)}
                      </p>

                      <div className="mt-6 rounded-2xl border border-[#DCE8E6] bg-[#F7FAFA] p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#032E26]">
                          Milestone Payment Split
                        </p>
                        <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full border border-[#DCE8E6] bg-[#EFF9F7]">
                          <div className="w-1/2 bg-gradient-to-r from-[#008B74] to-[#00C89E] transition-all duration-300" />
                          <div className="w-1/2 bg-gradient-to-r from-[#0284C7] to-[#F59E0B] transition-all duration-300" />
                        </div>
                        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="rounded-xl border border-[#DCE8E6] bg-white p-3">
                            <div className="flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-full bg-[#008B74]" />
                              <span className="text-[11px] font-semibold text-[#4A585D]">
                                50% Project Kickoff
                              </span>
                            </div>
                            <p className="mt-1.5 font-heading text-xs sm:text-sm font-extrabold text-[#12171A]">
                              {formatInr(advanceMin)} – {formatInr(advanceMax)}
                            </p>
                          </div>
                          <div className="rounded-xl border border-[#DCE8E6] bg-white p-3">
                            <div className="flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" />
                              <span className="text-[11px] font-semibold text-[#4A585D]">
                                50% Final Handover
                              </span>
                            </div>
                            <p className="mt-1.5 font-heading text-xs sm:text-sm font-extrabold text-[#12171A]">
                              {formatInr(advanceMin)} – {formatInr(advanceMax)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 text-xs text-[#4A585D] space-y-1.5">
                        <p>
                          <strong className="text-[#12171A]">Selected Tier:</strong> {tier.label}
                        </p>
                        <p>
                          <strong className="text-[#12171A]">Timeline:</strong> {urgency.label}
                        </p>
                        <p>
                          <strong className="text-[#12171A]">Add-Ons:</strong>{' '}
                          {selectedAddOns.length > 0
                            ? ADD_ONS.filter((a) => selectedAddOns.includes(a.id))
                                .map((a) => a.label)
                                .join(', ')
                            : 'None selected'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleSendQuoteToContact}
                      className="elqyra-btn-primary mt-6 w-full py-3.5"
                    >
                      Lock Estimate & Request Proposal
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>
    </div>
  );
}
