import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  MessageSquarePlus,
  X,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_MAX_MESSAGE_LENGTH,
  FeedbackCategory,
  FeedbackValidationErrors,
  submitWebsiteFeedback,
  validateFeedbackPayload,
} from "@/lib/feedbackService";

/**
 * Zakeem Solutions — Floating Public Website Feedback Widget
 *
 * Docked cleanly on the right viewport edge (top-1/2) so it NEVER collides
 * with MobileTabBar (bottom), BackToTop (bottom-left), ZakkyAI (bottom-right),
 * or PWAUpdateToast / PWAInstallInvitation.
 */
export const FloatingFeedbackWidget: React.FC = () => {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<FeedbackCategory>("General Feedback");
  const [message, setMessage] = useState("");
  const [pageContext, setPageContext] = useState(pathname);
  const [honeypot, setHoneypot] = useState("");

  const [errors, setErrors] = useState<FeedbackValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    status: "idle" | "success" | "error";
    referenceId?: string;
    message?: string;
  }>({ status: "idle" });

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPageContext(pathname);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => nameInputRef.current?.focus(), 100);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  // Do not display public feedback trigger inside internal admin portals
  if (pathname.startsWith("/admin") || pathname.startsWith("/zakeem-admin3100")) {
    return null;
  }

  const handleReset = () => {
    setName("");
    setEmail("");
    setCategory("General Feedback");
    setMessage("");
    setPageContext(pathname);
    setHoneypot("");
    setErrors({});
    setSubmitState({ status: "idle" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const payload = {
      name,
      email,
      category,
      message,
      pageContext,
      honeypot,
    };

    const validation = validateFeedbackPayload(payload);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    setSubmitState({ status: "idle" });

    try {
      const res = await submitWebsiteFeedback(payload);
      if (res.success) {
        setSubmitState({
          status: "success",
          referenceId: res.referenceId,
          message:
            "Thank you for sharing your feedback with Zakeem Solutions. We have received your message and sent an acknowledgement to your email.",
        });
      } else {
        setSubmitState({
          status: "error",
          referenceId: res.referenceId,
          message:
            res.error ||
            "Unable to deliver your feedback right now. Please try again later.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="print:hidden">
      {/* Docked Right-Edge Floating Trigger Button (Zero collision with bottom widgets) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Website Feedback Form"
          data-testid="floating-feedback-trigger"
          className={cn(
            "fixed right-0 top-[44%] -translate-y-1/2 z-30",
            "flex flex-col items-center justify-center gap-1.5 px-2 py-3 min-w-[44px] min-h-[44px]",
            "rounded-l-2xl border border-r-0 shadow-xl backdrop-blur-xl transition-all duration-200 cursor-pointer",
            "bg-white/95 hover:bg-slate-50 text-slate-900 border-slate-300 hover:border-[#e57804]",
            "dark:bg-[#081c38]/95 dark:hover:bg-[#0c2850] dark:text-white dark:border-[#e57804]/40 dark:hover:border-[#e57804]",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e57804]"
          )}
        >
          <MessageSquarePlus className="w-4 h-4 text-[#e57804] shrink-0" />
          <span className="[writing-mode:vertical-rl] rotate-180 text-[10px] font-mono font-bold uppercase tracking-widest">
            Feedback
          </span>
        </button>
      )}

      {/* Feedback Modal Dialog */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[65] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="website-feedback-dialog-title"
          data-testid="floating-feedback-modal"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#06152b] text-slate-900 dark:text-white shadow-2xl overflow-hidden my-auto">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#081c38] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#e57804]/15 border border-[#e57804]/30 flex items-center justify-center text-[#e57804] shrink-0">
                  <MessageSquarePlus className="w-4 h-4" />
                </div>
                <div>
                  <h2
                    id="website-feedback-dialog-title"
                    className="text-sm sm:text-base font-bold text-slate-900 dark:text-white"
                  >
                    Share Your Feedback
                  </h2>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Direct to Zakeem Solutions • info@zakeemsolutions.com
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Feedback Form"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5">
              {submitState.status === "success" ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Feedback Received
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {submitState.message}
                    </p>
                    {submitState.referenceId && (
                      <p className="text-xs font-mono text-[#e57804] font-semibold pt-1">
                        Reference: {submitState.referenceId}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleReset}
                      className="min-h-[44px]"
                    >
                      Send Another
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        handleReset();
                        setIsOpen(false);
                      }}
                      className="min-h-[44px]"
                    >
                      Done
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {/* Honeypot anti-bot field */}
                  <div style={{ position: "absolute", left: "-9999px", display: "none" }} aria-hidden="true">
                    <input
                      type="text"
                      name="hp_website_feedback"
                      tabIndex={-1}
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {submitState.status === "error" && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 text-xs text-red-700 dark:text-red-300 flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                      <span>{submitState.message}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label htmlFor="feedback-name" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Your Name <span className="text-[#e57804]">*</span>
                      </label>
                      <input
                        ref={nameInputRef}
                        id="feedback-name"
                        type="text"
                        required
                        maxLength={120}
                        placeholder="e.g. Amina Bello"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setErrors((err) => ({ ...err, name: undefined }));
                        }}
                        className={cn(
                          "w-full px-3 py-2.5 min-h-[44px] rounded-xl text-sm border focus:outline-none focus:ring-1 focus:ring-[#e57804]",
                          "bg-slate-50 dark:bg-[#081c38] text-slate-900 dark:text-white placeholder-slate-400",
                          errors.name ? "border-red-500" : "border-slate-300 dark:border-white/15"
                        )}
                      />
                      {errors.name && <p className="text-[11px] text-red-600 dark:text-red-400">{errors.name}</p>}
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="feedback-email" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Email Address <span className="text-[#e57804]">*</span>
                      </label>
                      <input
                        id="feedback-email"
                        type="email"
                        required
                        maxLength={254}
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setErrors((err) => ({ ...err, email: undefined }));
                        }}
                        className={cn(
                          "w-full px-3 py-2.5 min-h-[44px] rounded-xl text-sm border focus:outline-none focus:ring-1 focus:ring-[#e57804]",
                          "bg-slate-50 dark:bg-[#081c38] text-slate-900 dark:text-white placeholder-slate-400",
                          errors.email ? "border-red-500" : "border-slate-300 dark:border-white/15"
                        )}
                      />
                      {errors.email && <p className="text-[11px] text-red-600 dark:text-red-400">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label htmlFor="feedback-category" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Feedback Category <span className="text-[#e57804]">*</span>
                      </label>
                      <select
                        id="feedback-category"
                        value={category}
                        onChange={(e) => {
                          setCategory(e.target.value as FeedbackCategory);
                          setErrors((err) => ({ ...err, category: undefined }));
                        }}
                        className="w-full px-3 py-2.5 min-h-[44px] rounded-xl text-sm border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#081c38] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#e57804]"
                      >
                        {FEEDBACK_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      {errors.category && <p className="text-[11px] text-red-600 dark:text-red-400">{errors.category}</p>}
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="feedback-context" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Product / Page Context <span className="text-slate-400">(Optional)</span>
                      </label>
                      <input
                        id="feedback-context"
                        type="text"
                        maxLength={200}
                        placeholder="/products/..."
                        value={pageContext}
                        onChange={(e) => setPageContext(e.target.value)}
                        className="w-full px-3 py-2.5 min-h-[44px] rounded-xl text-sm border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#081c38] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#e57804]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label htmlFor="feedback-message" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Your Message <span className="text-[#e57804]">*</span>
                      </label>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {message.length}/{FEEDBACK_MAX_MESSAGE_LENGTH}
                      </span>
                    </div>
                    <textarea
                      id="feedback-message"
                      rows={4}
                      required
                      maxLength={FEEDBACK_MAX_MESSAGE_LENGTH}
                      placeholder="Tell us about your experience, product question, or suggestion..."
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        setErrors((err) => ({ ...err, message: undefined }));
                      }}
                      className={cn(
                        "w-full px-3 py-2.5 rounded-xl text-sm border resize-none focus:outline-none focus:ring-1 focus:ring-[#e57804]",
                        "bg-slate-50 dark:bg-[#081c38] text-slate-900 dark:text-white placeholder-slate-400",
                        errors.message ? "border-red-500" : "border-slate-300 dark:border-white/15"
                      )}
                    />
                    {errors.message && <p className="text-[11px] text-red-600 dark:text-red-400">{errors.message}</p>}
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsOpen(false)}
                      disabled={isSubmitting}
                      className="min-h-[44px]"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={isSubmitting}
                      className="min-h-[44px] px-5"
                      leftIcon={
                        isSubmitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )
                      }
                    >
                      {isSubmitting ? "Sending..." : "Submit Feedback"}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
