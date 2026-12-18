import React from "react";
import { X, Printer, GraduationCap, ShieldCheck, User, Calendar } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TrainingApplicationRecord } from "@/types/training";

interface StudentIDCardModalProps {
  application: TrainingApplicationRecord;
  passportSignedUrl?: string | null;
  onClose: () => void;
}

function formatCardDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(d);
}

/**
 * Zakeem IT Training — Printable & Downloadable Student ID Card
 *
 * Security & Lifecycle Guard:
 * - Renders strictly when status === "fully_admitted" AND a generated studentId exists.
 * - Issue and expiry dates come strictly from persisted studentIdIssuedAt / studentIdExpiresAt (1 calendar year).
 * - Signature column is intentionally empty for physical/authorized signature (never fabricated).
 */
export const StudentIDCardModal: React.FC<StudentIDCardModalProps> = ({
  application,
  passportSignedUrl,
  onClose,
}) => {
  // Strict eligibility guard: never render card unless Fully Admitted with a valid Student ID
  if (application.status !== "fully_admitted" || !application.studentId) {
    return null;
  }

  const displayName =
    application.applicantType === "organization"
      ? application.organizationName || "Corporate Participant"
      : application.fullName || "Admitted Student";

  const trainingModeLabel = application.trainingMode === "onsite" ? "Onsite" : "Online";
  const photoUrl = passportSignedUrl || application.passportPhotoPreviewDataUrl || null;

  const handlePrintCard = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-id-card-modal-title"
    >
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #zakeem-printable-student-id-card,
          #zakeem-printable-student-id-card * {
            visibility: visible !important;
          }
          #zakeem-printable-student-id-card {
            position: fixed !important;
            left: 50% !important;
            top: 24px !important;
            transform: translateX(-50%) !important;
            width: 540px !important;
            max-width: 100% !important;
            box-shadow: none !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      <div className="w-full max-w-2xl bg-white dark:bg-[#06152b] border border-slate-200 dark:border-white/15 rounded-2xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50 dark:bg-[#081c38]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#e57804]/15 border border-[#e57804]/30 flex items-center justify-center text-[#e57804]">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="student-id-card-modal-title"
                className="text-sm font-bold text-slate-900 dark:text-white"
              >
                Zakeem IT Training — Student ID Card
              </h2>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                ID: {application.studentId} • Valid 1 Calendar Year
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Student ID Card preview"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Card Preview Area */}
        <div className="p-6 flex flex-col items-center justify-center bg-slate-100/80 dark:bg-[#030d1a]">
          <div
            id="zakeem-printable-student-id-card"
            className="w-full max-w-[540px] rounded-2xl overflow-hidden border border-[#e57804]/40 bg-gradient-to-br from-[#06152b] via-[#0a2040] to-[#040e1d] text-white shadow-2xl"
          >
            {/* Top Brand Bar */}
            <div className="px-5 py-3.5 bg-[#040e1d]/90 border-b border-[#e57804]/30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/logos/logo-white.png"
                  alt="Zakeem Solutions"
                  className="h-7 w-auto object-contain"
                />
                <div className="border-l border-white/15 pl-2.5">
                  <div className="text-[11px] font-extrabold tracking-wider uppercase text-white leading-tight">
                    Zakeem IT Training Academy
                  </div>
                  <div className="text-[9px] font-mono uppercase tracking-widest text-[#e57804]">
                    Official Student Identity Card
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/30 text-[10px] font-mono font-bold text-cyan-300 uppercase shrink-0">
                Fully Admitted
              </span>
            </div>

            {/* Card Body */}
            <div className="p-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
              {/* Student Photograph Column */}
              <div className="sm:col-span-4 flex flex-col items-center">
                <div className="w-28 h-32 rounded-xl border-2 border-[#e57804]/60 bg-[#040e1d] overflow-hidden flex items-center justify-center shadow-inner">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={`${displayName} passport photograph`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center p-2 text-slate-400">
                      <User className="w-9 h-9 text-slate-500 mb-1" />
                      <span className="text-[9px] font-mono uppercase">Photo Pending</span>
                    </div>
                  )}
                </div>

                {/* Student ID Pill */}
                <div className="mt-2.5 w-full text-center px-2 py-1 rounded-lg bg-[#e57804]/15 border border-[#e57804]/40">
                  <div className="text-[9px] font-mono uppercase text-amber-200/80">Student ID</div>
                  <div className="text-xs font-mono font-extrabold text-white tracking-wider">
                    {application.studentId}
                  </div>
                </div>
              </div>

              {/* Student Details Column */}
              <div className="sm:col-span-8 space-y-2.5 text-left">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    Student Full Name
                  </div>
                  <div className="text-lg font-extrabold text-white leading-snug break-words">
                    {displayName}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    Programme / Course
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-amber-200 leading-snug">
                    {application.course}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                    <div className="text-[9px] font-mono uppercase text-slate-400">Training Mode</div>
                    <div className="text-xs font-bold text-white mt-0.5">{trainingModeLabel}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                    <div className="text-[9px] font-mono uppercase text-slate-400">Application Ref</div>
                    <div className="text-[11px] font-mono font-semibold text-slate-200 mt-0.5 truncate">
                      {application.applicationReference}
                    </div>
                  </div>
                </div>

                {/* Validity Dates (Persisted 1 Calendar Year) */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <div>
                      <span className="text-slate-400 block text-[9px] font-mono uppercase">Issue Date</span>
                      <span className="font-mono font-semibold text-white">
                        {formatCardDate(application.studentIdIssuedAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-[#e57804] shrink-0" />
                    <div>
                      <span className="text-slate-400 block text-[9px] font-mono uppercase">Expiry Date</span>
                      <span className="font-mono font-semibold text-amber-300">
                        {formatCardDate(application.studentIdExpiresAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Intentionally Empty Signature Column (Reserved for Physical / Authorized Signature) */}
                <div className="pt-2 border-t border-white/10">
                  <div
                    data-testid="student-id-signature-box"
                    aria-label="Authorized Signature Column (Intentionally Blank)"
                    className="h-10 rounded-md border border-dashed border-white/25 bg-white/[0.03]"
                  />
                  <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400 mt-1 text-right">
                    Authorized Signature
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Validity Notice */}
            <div className="px-5 py-2.5 bg-[#040e1d] border-t border-white/10 flex items-center justify-between gap-2 text-[9px] font-mono text-slate-400">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-[#e57804]" />
                Valid for 1 year from issue date. Non-transferable.
              </span>
              <span>www.zakeemsolutions.com</span>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#06152b]">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Use &ldquo;Print / Save as PDF&rdquo; with background graphics enabled for high-resolution output.
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose} className="min-h-[44px]">
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handlePrintCard}
              className="min-h-[44px]"
              leftIcon={<Printer className="w-4 h-4" />}
            >
              Print / Save ID Card PDF
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
