import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Printer,
  Receipt,
  FileText,
  CheckCircle2,
  ArrowLeft,
  Calendar,
  Landmark,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TrainingApplicationRecord } from "@/types/training";
import {
  TRAINING_PAYMENT_ACCOUNTS,
  TRAINING_PAYMENT_INSTRUCTIONS,
} from "@/data/trainingPaymentAccounts";
import { cn } from "@/lib/utils";

export type TrainingPaymentType = "full" | "part";

export interface TrainingPaymentRecordSummary {
  paymentType: TrainingPaymentType;
  paymentDate: string;
  totalFee: number;
  amountPaid: number;
  balanceDue: number;
  bankChannel: string;
  paymentReference: string;
  documentNumber: string;
  generatedAt: string;
}

interface TrainingPaymentDocumentModalProps {
  application: TrainingApplicationRecord;
  initialRecord?: TrainingPaymentRecordSummary | null;
  onGenerated?: (record: TrainingPaymentRecordSummary) => void;
  onClose: () => void;
}

function formatNaira(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  return `₦${safe.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

function buildDocumentNumber(type: TrainingPaymentType, appRef: string, dateStr: string): string {
  const ym = (dateStr || new Date().toISOString().slice(0, 10)).replace(/-/g, "").slice(0, 6);
  const suffix = appRef.replace(/[^A-Z0-9]/gi, "").slice(-4).toUpperCase() || "0001";
  return type === "full" ? `ZIT-RCT-${ym}-${suffix}` : `ZIT-INV-${ym}-${suffix}`;
}

/**
 * Zakeem IT Training — Payment Entry Popup & Auto-Generated Receipt / Invoice Modal
 *
 * - Complete (Full) Payment  -> Generates Official Payment Receipt with PAID E-STAMP
 * - Part Payment             -> Generates Official Training Invoice with Balance Due & Bank Details
 * - Uses ReactDOM.createPortal outside [role="dialog"] and #root so Print / Save PDF never renders blank.
 */
export const TrainingPaymentDocumentModal: React.FC<TrainingPaymentDocumentModalProps> = ({
  application,
  initialRecord,
  onGenerated,
  onClose,
}) => {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [step, setStep] = useState<"form" | "preview">(initialRecord ? "preview" : "form");
  const [paymentType, setPaymentType] = useState<TrainingPaymentType>(
    initialRecord?.paymentType || "full"
  );
  const [paymentDate, setPaymentDate] = useState<string>(initialRecord?.paymentDate || todayIso);
  const [totalFeeInput, setTotalFeeInput] = useState<string>(
    initialRecord ? String(initialRecord.totalFee) : ""
  );
  const [amountPaidInput, setAmountPaidInput] = useState<string>(
    initialRecord ? String(initialRecord.amountPaid) : ""
  );
  const [bankChannel, setBankChannel] = useState<string>(
    initialRecord?.bankChannel ||
      `${TRAINING_PAYMENT_ACCOUNTS[0].bankName} — ${TRAINING_PAYMENT_ACCOUNTS[0].accountName} (${TRAINING_PAYMENT_ACCOUNTS[0].accountNumber})`
  );
  const [paymentReference, setPaymentReference] = useState<string>(
    initialRecord?.paymentReference || ""
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [generatedDoc, setGeneratedDoc] = useState<TrainingPaymentRecordSummary | null>(
    initialRecord || null
  );

  const applicantName =
    application.applicantType === "organization"
      ? application.organizationName || application.fullName || "Organization Applicant"
      : application.fullName || "Training Applicant";

  const applicantEmail =
    application.applicantType === "organization"
      ? application.businessEmail || ""
      : application.email || "";

  const parsedTotal = useMemo(() => Number(totalFeeInput.replace(/,/g, "")) || 0, [totalFeeInput]);
  const parsedPaid = useMemo(
    () => (paymentType === "full" ? parsedTotal : Number(amountPaidInput.replace(/,/g, "")) || 0),
    [paymentType, parsedTotal, amountPaidInput]
  );
  const computedBalance = Math.max(0, parsedTotal - parsedPaid);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!paymentDate) {
      setFormError("Please select the payment date.");
      return;
    }
    if (parsedTotal <= 0) {
      setFormError("Please enter a valid total training fee greater than ₦0.");
      return;
    }
    if (paymentType === "part") {
      if (parsedPaid <= 0) {
        setFormError("Please enter the part-payment amount received.");
        return;
      }
      if (parsedPaid >= parsedTotal) {
        setFormError(
          "Part payment amount equals or exceeds the total fee. Switch to Complete (Full) Payment to issue a PAID Receipt."
        );
        return;
      }
    }

    const summary: TrainingPaymentRecordSummary = {
      paymentType,
      paymentDate,
      totalFee: parsedTotal,
      amountPaid: parsedPaid,
      balanceDue: paymentType === "full" ? 0 : Math.max(0, parsedTotal - parsedPaid),
      bankChannel,
      paymentReference: paymentReference.trim(),
      documentNumber: buildDocumentNumber(paymentType, application.applicationReference, paymentDate),
      generatedAt: new Date().toISOString(),
    };

    setGeneratedDoc(summary);
    onGenerated?.(summary);
    setStep("preview");
  };

  const handlePrint = () => {
    window.print();
  };

  const renderPrintableDocument = (doc: TrainingPaymentRecordSummary) => {
    const isFull = doc.paymentType === "full";
    return (
      <div className="bg-white text-slate-900 rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm relative overflow-hidden">
        {/* PAID E-STAMP watermark/seal strictly for Full Payment Receipt */}
        {isFull && (
          <div
            aria-label="PAID Official Electronic Stamp"
            className="pointer-events-none select-none absolute top-24 right-6 sm:right-10 -rotate-12 border-4 border-emerald-600/80 text-emerald-700 rounded-xl px-4 py-2 text-center bg-emerald-50/85 shadow-sm"
          >
            <div className="text-2xl sm:text-3xl font-black tracking-[0.22em] leading-none">
              PAID
            </div>
            <div className="text-[9px] font-mono font-bold uppercase tracking-widest mt-1 border-t border-emerald-600/40 pt-1">
              ZAKEEM E-STAMP • {formatDisplayDate(doc.paymentDate)}
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/logos/logo-color.png?v=3"
              alt="Zakeem Solutions"
              className="h-9 w-auto object-contain"
            />
            <div>
              <div className="text-sm font-extrabold tracking-tight text-slate-950 uppercase">
                Zakeem Solutions Limited
              </div>
              <div className="text-[11px] font-mono text-slate-600">
                Zakeem IT Training Academy • www.zakeemsolutions.com
              </div>
              <div className="text-[10px] font-mono text-slate-500">
                admissions@zakeemsolutions.com • +234 806 3291 667
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span
              className={cn(
                "inline-block px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider border",
                isFull
                  ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                  : "bg-amber-50 text-amber-800 border-amber-300"
              )}
            >
              {isFull ? "Official Payment Receipt" : "Training Invoice (Part Payment)"}
            </span>
            <div className="text-xs font-mono font-bold text-slate-900 mt-1.5">
              {doc.documentNumber}
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              Payment Date: {formatDisplayDate(doc.paymentDate)}
            </div>
          </div>
        </div>

        {/* Recipient & Application Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-b border-slate-200 text-xs">
          <div className="space-y-1">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
              {isFull ? "Received From" : "Billed To"}
            </div>
            <div className="text-sm font-bold text-slate-950">{applicantName}</div>
            {applicantEmail && <div className="text-slate-600">{applicantEmail}</div>}
            {application.mobileNumber && (
              <div className="text-slate-600 font-mono">{application.mobileNumber}</div>
            )}
          </div>

          <div className="space-y-1 sm:text-right">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Training Enrollment Details
            </div>
            <div className="font-semibold text-slate-900">{application.course}</div>
            <div className="text-slate-600 font-mono">
              Ref: {application.applicationReference}
              {application.studentId ? ` • Student ID: ${application.studentId}` : ""}
            </div>
            <div className="text-slate-600 capitalize">
              Mode: {application.trainingMode || "online"} • Start: {application.preferredStartDate}
            </div>
          </div>
        </div>

        {/* Financial Breakdown Table */}
        <div className="py-4">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 border-y border-slate-300 text-slate-700 font-mono uppercase text-[10px]">
                <th className="py-2.5 px-3 text-left">Description</th>
                <th className="py-2.5 px-3 text-right">Amount (NGN)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-3 px-3">
                  <div className="font-semibold text-slate-900">
                    Zakeem IT Training Programme — {application.course}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Channel: {doc.bankChannel}
                    {doc.paymentReference ? ` • Ref: ${doc.paymentReference}` : ""}
                  </div>
                </td>
                <td className="py-3 px-3 text-right font-mono font-semibold text-slate-900">
                  {formatNaira(doc.totalFee)}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="mt-4 ml-auto max-w-xs space-y-1.5 text-xs font-mono">
            <div className="flex justify-between text-slate-600">
              <span>Total Programme Fee:</span>
              <span className="font-semibold text-slate-900">{formatNaira(doc.totalFee)}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span>Amount Paid ({formatDisplayDate(doc.paymentDate)}):</span>
              <span className="font-bold">{formatNaira(doc.amountPaid)}</span>
            </div>
            <div
              className={cn(
                "flex justify-between pt-2 border-t border-slate-300 text-sm font-extrabold",
                isFull ? "text-emerald-700" : "text-amber-700"
              )}
            >
              <span>{isFull ? "Status:" : "Balance Due:"}</span>
              <span>{isFull ? "PAID IN FULL (₦0.00)" : formatNaira(doc.balanceDue)}</span>
            </div>
          </div>
        </div>

        {/* Balance Payment Accounts (shown on Part-Payment Invoice) */}
        {!isFull && (
          <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-800">
              Payment Accounts for Outstanding Balance
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              {TRAINING_PAYMENT_ACCOUNTS.map((acc) => (
                <div key={acc.id} className="p-2 rounded-lg bg-white border border-slate-200">
                  <div className="font-bold text-slate-900">{acc.bankName}</div>
                  <div className="text-slate-600">{acc.accountName}</div>
                  <div className="font-mono font-bold text-slate-950">{acc.accountNumber}</div>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-slate-600">
              {TRAINING_PAYMENT_INSTRUCTIONS.receiptNote} WhatsApp:{" "}
              <strong>{TRAINING_PAYMENT_INSTRUCTIONS.whatsappDisplay}</strong> • Email:{" "}
              <strong>{TRAINING_PAYMENT_INSTRUCTIONS.emails.join(" / ")}</strong>
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-5 pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] font-mono text-slate-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>
              {isFull
                ? "Electronically stamped PAID by Zakeem Solutions Limited."
                : "Official Part-Payment Invoice issued by Zakeem Solutions Limited."}
            </span>
          </span>
          <span>Issued: {new Date(doc.generatedAt).toLocaleDateString()}</span>
        </div>
      </div>
    );
  };

  return (
    <>
      <style>{`
        @media print {
          #root {
            display: none !important;
          }
          .zakeem-payment-doc-print-portal {
            display: block !important;
            position: static !important;
            background: #ffffff !important;
            padding: 10mm !important;
          }
        }
      `}</style>

      {/* Screen Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Training Payment Receipt and Invoice Generator"
        className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:hidden"
      >
        <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#06152b] border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden my-auto">
          {/* Modal Header */}
          <div className="px-6 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 bg-slate-50 dark:bg-[#081c38]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#e57804]/15 border border-[#e57804]/30 flex items-center justify-center text-[#e57804]">
                {paymentType === "full" ? (
                  <Receipt className="w-4 h-4" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {step === "form"
                    ? "Record Payment & Generate Document"
                    : generatedDoc?.paymentType === "full"
                    ? "Official Payment Receipt (PAID)"
                    : "Official Part-Payment Invoice"}
                </h2>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {application.applicationReference} • {applicantName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close payment modal"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {step === "form" ? (
            <form onSubmit={handleGenerate} className="p-6 space-y-5">
              {/* Payment Type Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300 font-semibold">
                  Payment Status *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentType("full");
                      setFormError(null);
                    }}
                    className={cn(
                      "p-3.5 rounded-2xl border text-left transition-all cursor-pointer",
                      paymentType === "full"
                        ? "bg-emerald-500/10 border-emerald-500 text-slate-900 dark:text-white ring-1 ring-emerald-500/40"
                        : "bg-slate-50 dark:bg-[#081c38]/60 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
                    )}
                  >
                    <div className="flex items-center gap-2 font-bold text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>Complete (Full) Payment</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Issues an Official Receipt with a PAID E-STAMP.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentType("part");
                      setFormError(null);
                    }}
                    className={cn(
                      "p-3.5 rounded-2xl border text-left transition-all cursor-pointer",
                      paymentType === "part"
                        ? "bg-amber-500/10 border-amber-500 text-slate-900 dark:text-white ring-1 ring-amber-500/40"
                        : "bg-slate-50 dark:bg-[#081c38]/60 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
                    )}
                  >
                    <div className="flex items-center gap-2 font-bold text-xs">
                      <FileText className="w-4 h-4 text-amber-500" />
                      <span>Part Payment</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Issues an Official Invoice showing balance due & bank details.
                    </p>
                  </button>
                </div>
              </div>

              {/* Date & Amounts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="training-pay-date"
                    className="block text-xs font-mono uppercase text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5 inline mr-1 text-[#e57804]" />
                    Payment Date *
                  </label>
                  <input
                    id="training-pay-date"
                    type="date"
                    required
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081c38] border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#e57804]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="training-total-fee"
                    className="block text-xs font-mono uppercase text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Total Course Fee (NGN) *
                  </label>
                  <input
                    id="training-total-fee"
                    type="number"
                    min="1"
                    step="any"
                    required
                    placeholder="e.g. 150000"
                    value={totalFeeInput}
                    onChange={(e) => setTotalFeeInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081c38] border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#e57804]"
                  />
                </div>
              </div>

              {paymentType === "part" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="training-amount-paid"
                      className="block text-xs font-mono uppercase text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      Part Payment Received (NGN) *
                    </label>
                    <input
                      id="training-amount-paid"
                      type="number"
                      min="1"
                      step="any"
                      required
                      placeholder="e.g. 75000"
                      value={amountPaidInput}
                      onChange={(e) => setAmountPaidInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081c38] border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#e57804]"
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col justify-center">
                    <span className="text-[10px] font-mono uppercase text-amber-600 dark:text-amber-300">
                      Calculated Balance Due
                    </span>
                    <span className="text-sm font-mono font-bold text-slate-900 dark:text-white mt-0.5">
                      {formatNaira(computedBalance)}
                    </span>
                  </div>
                </div>
              )}

              {/* Bank Channel & Reference */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="training-pay-bank"
                    className="block text-xs font-mono uppercase text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    <Landmark className="w-3.5 h-3.5 inline mr-1 text-[#e57804]" />
                    Receiving Account
                  </label>
                  <select
                    id="training-pay-bank"
                    value={bankChannel}
                    onChange={(e) => setBankChannel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081c38] border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#e57804]"
                  >
                    {TRAINING_PAYMENT_ACCOUNTS.map((acc) => {
                      const label = `${acc.bankName} — ${acc.accountName} (${acc.accountNumber})`;
                      return (
                        <option key={acc.id} value={label}>
                          {label}
                        </option>
                      );
                    })}
                    <option value="Cash / Direct Settlement">Cash / Direct Settlement</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="training-pay-ref"
                    className="block text-xs font-mono uppercase text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Transfer Reference (Optional)
                  </label>
                  <input
                    id="training-pay-ref"
                    type="text"
                    maxLength={80}
                    placeholder="e.g. NIP/TRF-99812"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081c38] border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#e57804]"
                  />
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs"
                >
                  {formError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                <Button type="button" variant="ghost" size="sm" onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  leftIcon={
                    paymentType === "full" ? (
                      <Receipt className="w-4 h-4" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )
                  }
                >
                  {paymentType === "full"
                    ? "Generate PAID Receipt"
                    : "Generate Part-Payment Invoice"}
                </Button>
              </div>
            </form>
          ) : (
            <div className="p-5 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {generatedDoc && renderPrintableDocument(generatedDoc)}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep("form")}
                  leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
                >
                  Edit Payment Details
                </Button>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={onClose}>
                    Close
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={handlePrint}
                    leftIcon={<Printer className="w-4 h-4" />}
                  >
                    Print / Save PDF
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dedicated Print-Only Portal outside #root and [role="dialog"] */}
      {step === "preview" &&
        generatedDoc &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="hidden zakeem-payment-doc-print-portal">
            {renderPrintableDocument(generatedDoc)}
          </div>,
          document.body
        )}
    </>
  );
};
