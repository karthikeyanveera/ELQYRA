import { useEffect } from 'react';
import { X, ShieldCheck, FileText } from 'lucide-react';
import { ELQYRA_CONFIG } from '../config/elqyraConfig';

export default function LegalModal({ type, onClose }) {
  useEffect(() => {
    if (!type) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [type, onClose]);

  if (!type) return null;

  const isPrivacy = type === 'privacy';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#12171A]/40 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-2xl border border-[#DCE8E6] bg-white shadow-elevated flex flex-col animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DCE8E6] bg-[#EFF9F7] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#DCE8E6] text-[#008B74]">
              {isPrivacy ? <ShieldCheck className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
            </div>
            <div>
              <h2 id="legal-modal-title" className="font-heading text-lg font-bold text-[#12171A]">
                {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
              </h2>
              <p className="text-xs text-[#4A585D]">
                {ELQYRA_CONFIG.companyName} · {ELQYRA_CONFIG.location}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-2 text-[#4A585D] hover:bg-white hover:text-[#12171A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-4 text-sm text-[#4A585D] leading-relaxed">
          {isPrivacy ? (
            <>
              <p>
                <strong className="text-[#12171A]">{ELQYRA_CONFIG.companyName}</strong> ({ELQYRA_CONFIG.businessStructure},
                led by {ELQYRA_CONFIG.founderName}) respects your privacy and handles all project,
                institutional, and career inquiry records responsibly.
              </p>
              <div>
                <h3 className="font-heading text-sm font-bold text-[#12171A] mb-1">
                  1. Information Collected
                </h3>
                <p>
                  When you submit a proposal inquiry or career application, we collect your name,
                  organization or institution name, email address, phone number, project scope, or
                  portfolio links solely to evaluate and respond to your request.
                </p>
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-[#12171A] mb-1">
                  2. Purpose & Confidentiality
                </h3>
                <p>
                  Submitted details are used strictly for client communication, technical scoping,
                  campus collaboration planning, or candidate evaluation. We never sell or rent
                  contact records to third-party brokers.
                </p>
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-[#12171A] mb-1">
                  3. Data Retention & Requests
                </h3>
                <p>
                  You may request updates or removal of your submitted inquiry or application data at
                  any time by emailing{' '}
                  <a
                    href={`mailto:${ELQYRA_CONFIG.email}`}
                    className="font-medium text-[#008B74] hover:underline"
                  >
                    {ELQYRA_CONFIG.email}
                  </a>
                  .
                </p>
              </div>
            </>
          ) : (
            <>
              <p>
                These Terms & Conditions govern advisory engagements, software engineering projects,
                digital growth retainers, and institutional training collaborations delivered by{' '}
                <strong className="text-[#12171A]">{ELQYRA_CONFIG.companyName}</strong>.
              </p>
              <div>
                <h3 className="font-heading text-sm font-bold text-[#12171A] mb-1">
                  1. Scope & Estimates
                </h3>
                <p>
                  Instant estimates generated through the pricing calculator provide indicative INR
                  ranges. Final project deliverables, timelines, and commercial terms are confirmed
                  in a written Statement of Work or institutional Memorandum of Understanding (MoU).
                </p>
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-[#12171A] mb-1">
                  2. Milestone Payments & Handover
                </h3>
                <p>
                  Custom software and website projects follow structured INR milestones (typically
                  50% Advance upon kickoff and 50% Final Handover upon verified deployment). Full
                  source code and administrative access are transferred upon final milestone
                  settlement.
                </p>
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-[#12171A] mb-1">
                  3. Institutional Collaborations
                </h3>
                <p>
                  College bootcamps and skill workshops operate under a Zero-Fixed-Overhead
                  Institutional Partnership with tailored MoU terms aligned with each academic batch.
                </p>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end border-t border-[#DCE8E6] bg-[#F7FAFA] px-6 py-3.5">
          <button type="button" onClick={onClose} className="elqyra-btn-primary py-2 px-4">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
