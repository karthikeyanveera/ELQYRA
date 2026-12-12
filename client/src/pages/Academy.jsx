import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Users,
  Calendar,
  Building2,
  CheckCircle2,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Tilt3DCard from '../components/Tilt3DCard';
import MotionReveal from '../components/MotionReveal';
import { ELQYRA_CONFIG } from '../config/elqyraConfig';

const TRACKS = [
  {
    id: 'fullstack',
    title: 'Full-Stack Web Development',
    summary: 'React, Tailwind CSS, Node.js, Express, REST APIs, and MongoDB deployment.',
    outcomes: 'Students build and deploy a live full-stack web application with database persistence.'
  },
  {
    id: 'ai-python',
    title: 'Practical AI & Python Automation',
    summary: 'Python scripting, API orchestration, document/voice workflows, and automation pipelines.',
    outcomes: 'Students design practical automation workflows and multilingual assistant prototypes.'
  },
  {
    id: 'growth',
    title: 'Digital Marketing & Growth',
    summary: 'Local SEO, Google Business optimization, content funnels, and campaign analytics.',
    outcomes: 'Students plan and audit real regional growth and brand visibility campaigns.'
  }
];

const FORMATS = [
  {
    title: 'Weekend Bootcamp',
    detail: 'Focused Saturday & Sunday sessions across 2–4 weekends without disrupting regular classes.'
  },
  {
    title: 'Semester Add-On',
    detail: 'Structured weekly lab hours integrated across the academic semester with capstone review.'
  },
  {
    title: 'Intensive Workshop',
    detail: '3-to-5-day immersive campus sprint tailored for rapid practical skill building.'
  }
];

const COLLEGE_RESPONSIBILITIES = [
  'Computer lab or seminar hall with projector and internet connectivity',
  'Student batch mobilization and attendance coordination',
  'Department faculty point-of-contact for schedule alignment',
  'Participation certificates co-branded under institutional MoU'
];

const ELQYRA_RESPONSIBILITIES = [
  'Industry practitioners delivering live coding and practical labs',
  'Structured curriculum, lab exercises, and capstone project briefs',
  'Continuous mentor feedback and project evaluation rubrics',
  'Zero-fixed-overhead engagement aligned to batch requirements'
];

export default function Academy() {
  const navigate = useNavigate();
  const [selectedTrack, setSelectedTrack] = useState(TRACKS[0].title);
  const [batchSize, setBatchSize] = useState(60);
  const [deliveryFormat, setDeliveryFormat] = useState(FORMATS[0].title);

  const activeTrackObj = TRACKS.find((t) => t.title === selectedTrack) || TRACKS[0];

  function handleSendAcademyProposal() {
    navigate('/contact', {
      state: {
        preselectedService: 'Academy & College Technical Training Collaborations',
        academyConfig: {
          track: selectedTrack,
          batchSize,
          format: deliveryFormat
        }
      }
    });
  }

  return (
    <div>
      <PageHeader
        breadcrumb="Academy"
        badge="ELQYRA Academy · Campus Collaborations"
        badgeIcon={GraduationCap}
        title="Interactive Campus Bootcamp & Training Collaborator"
        subtitle={`Configure your technical track, estimated student batch size, and academic delivery format. ${ELQYRA_CONFIG.companyName} partners with colleges across Tamil Nadu through a Zero-Fixed-Overhead Institutional Partnership.`}
      />

      <section className="elqyra-section-spread py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <MotionReveal delay={60}>
                <div className="elqyra-card overflow-hidden">
                  <div className="h-[3px] w-full bg-gradient-to-r from-[#4F46E5] to-[#818CF8]" />
                  <div className="p-5 sm:p-6 lg:p-7">
                    <h2 className="font-heading text-lg font-bold text-[#12171A]">
                      1. Select Technical Track
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-3">
                      {TRACKS.map((track) => {
                        const active = selectedTrack === track.title;
                        return (
                          <button
                            key={track.id}
                            type="button"
                            onClick={() => setSelectedTrack(track.title)}
                            aria-pressed={active}
                            className={`rounded-2xl border p-4 text-left transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#00C89E]/15 ${
                              active
                                ? 'border-[#008B74] bg-[#EFF9F7] shadow-sm'
                                : 'border-[#DCE8E6] bg-[#F7FAFA] hover:border-[#008B74]/50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-heading text-sm sm:text-base font-bold text-[#12171A]">
                                {track.title}
                              </span>
                              {active && (
                                <span className="rounded-full bg-[#008B74] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                                  Selected
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 text-xs sm:text-sm text-[#4A585D]">{track.summary}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </MotionReveal>

              <MotionReveal delay={120}>
                <div className="elqyra-card elqyra-card-hover overflow-hidden">
                  <div className="h-[3px] w-full bg-gradient-to-r from-[#008B74] to-[#00C89E]" />
                  <div className="p-5 sm:p-6 lg:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Users className="w-5 h-5 text-[#4F46E5]" />
                        <h2 className="font-heading text-lg font-bold text-[#12171A]">
                          2. Estimated Batch Size
                        </h2>
                      </div>
                      <span className="rounded-xl border border-[#818CF8]/30 bg-[#EEF2FF] px-3.5 py-1.5 font-heading text-base font-extrabold text-[#4F46E5]">
                        {batchSize} Students
                      </span>
                    </div>

                    <div className="mt-5">
                      <input
                        type="range"
                        min={20}
                        max={120}
                        step={5}
                        value={batchSize}
                        onChange={(e) => setBatchSize(Number(e.target.value))}
                        aria-label="Estimated Batch Size"
                        className="w-full accent-[#4F46E5] cursor-pointer focus:outline-none focus:ring-4 focus:ring-[#00C89E]/15 rounded-lg"
                      />
                      <div className="mt-2 flex justify-between text-xs text-[#4A585D]">
                        <span>20 Students</span>
                        <span>60 Students</span>
                        <span>120 Students</span>
                      </div>
                    </div>
                  </div>
                </div>
              </MotionReveal>

              <MotionReveal delay={160}>
                <div className="elqyra-card elqyra-card-hover overflow-hidden">
                  <div className="h-[3px] w-full bg-gradient-to-r from-[#0284C7] to-[#38BDF8]" />
                  <div className="p-5 sm:p-6 lg:p-7">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-5 h-5 text-[#0284C7]" />
                      <h2 className="font-heading text-lg font-bold text-[#12171A]">
                        3. Select Delivery Format
                      </h2>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {FORMATS.map((fmt) => {
                        const active = deliveryFormat === fmt.title;
                        return (
                          <button
                            key={fmt.title}
                            type="button"
                            onClick={() => setDeliveryFormat(fmt.title)}
                            aria-pressed={active}
                            className={`rounded-2xl border p-4 text-left transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#00C89E]/15 ${
                              active
                                ? 'border-[#008B74] bg-[#EFF9F7] shadow-sm'
                                : 'border-[#DCE8E6] bg-[#F7FAFA] hover:border-[#008B74]/50'
                            }`}
                          >
                            <p className="font-heading text-sm font-bold text-[#12171A]">{fmt.title}</p>
                            <p className="mt-1.5 text-xs text-[#4A585D] leading-relaxed">{fmt.detail}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </MotionReveal>
            </div>

            <div className="lg:col-span-5">
              <MotionReveal delay={120}>
                <Tilt3DCard maxTilt={3} className="elqyra-card-hover rounded-2xl sm:rounded-3xl border border-[#DCE8E6] bg-white overflow-hidden shadow-elevated">
                  <div className="h-[3px] w-full bg-gradient-to-r from-[#4F46E5] via-[#0284C7] to-[#008B74]" />
                  <div className="p-5 sm:p-6 lg:p-7">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#818CF8]/30 bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#4F46E5]" />
                      Zero-Fixed-Overhead Institutional Partnership
                    </span>

                  <h2 className="mt-4 font-heading text-xl font-extrabold text-[#12171A]">
                    Your Program Configuration
                  </h2>

                  <dl className="mt-5 space-y-3 border-y border-[#DCE8E6] py-4 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#4A585D]">Technical Track</dt>
                      <dd className="font-semibold text-[#12171A] text-right">{selectedTrack}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#4A585D]">Estimated Batch Size</dt>
                      <dd className="font-semibold text-[#12171A]">{batchSize} Students</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#4A585D]">Delivery Format</dt>
                      <dd className="font-semibold text-[#12171A]">{deliveryFormat}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#4A585D]">Commercial Structure</dt>
                      <dd className="font-semibold text-[#008B74] text-right">Custom MoU Terms</dd>
                    </div>
                  </dl>

                  <div className="mt-4 rounded-2xl border border-[#DCE8E6] bg-[#F7FAFA] p-4">
                    <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#032E26]">
                      Expected Student Outcome
                    </p>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#4A585D] leading-relaxed">
                      {activeTrackObj.outcomes}
                    </p>
                  </div>

                  <p className="mt-4 text-xs text-[#4A585D] leading-relaxed">
                    We operate strictly on a Zero-Fixed-Overhead Institutional Partnership model
                    with custom MoU terms discussed privately with your leadership team.
                  </p>

                  <button
                    type="button"
                    onClick={handleSendAcademyProposal}
                    className="elqyra-btn-primary mt-6 w-full py-3.5"
                  >
                    Proceed with This Campus Configuration
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  </div>
                </Tilt3DCard>
              </MotionReveal>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#DCE8E6]/80 bg-white/60 backdrop-blur-[2px] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#008B74]">
                Collaboration Model
              </span>
              <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#12171A]">
                Clear Two-Column Responsibility Split
              </h2>
              <p className="mt-2 text-sm text-[#4A585D]">
                Designed so faculty and placement teams can launch industry-grade bootcamps smoothly.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              <Tilt3DCard maxTilt={4} className="elqyra-card elqyra-card-hover overflow-hidden">
                <div className="h-[3px] w-full bg-gradient-to-r from-[#0284C7] to-[#38BDF8]" />
                <div className="p-6">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7] border border-[#38BDF8]/30">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <h3 className="font-heading text-base font-bold text-[#12171A]">
                      Host Institute / College
                    </h3>
                  </div>
                  <ul className="mt-4 space-y-3">
                    {COLLEGE_RESPONSIBILITIES.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#12171A]">
                        <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#0284C7]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Tilt3DCard>

              <Tilt3DCard maxTilt={4} className="elqyra-card elqyra-card-hover overflow-hidden">
                <div className="h-[3px] w-full bg-gradient-to-r from-[#4F46E5] to-[#818CF8]" />
                <div className="p-6">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5] border border-[#818CF8]/30">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <h3 className="font-heading text-base font-bold text-[#12171A]">
                      {ELQYRA_CONFIG.companyName}
                    </h3>
                  </div>
                  <ul className="mt-4 space-y-3">
                    {ELQYRA_RESPONSIBILITIES.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#12171A]">
                        <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#4F46E5]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Tilt3DCard>
            </div>
          </MotionReveal>
        </div>
      </section>
    </div>
  );
}
