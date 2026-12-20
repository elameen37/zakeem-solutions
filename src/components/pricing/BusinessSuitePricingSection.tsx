import React from "react";
import {
  CheckCircle2,
  Minus,
  ArrowRight,
  Users,
  Warehouse,
  Boxes,
  FileText,
} from "lucide-react";
import {
  BillingPeriod,
  BUSINESS_SUITE_PRICING_PLANS,
  formatNaira,
} from "@/data/pricing";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface BusinessSuitePricingSectionProps {
  billingPeriod: BillingPeriod;
  onBillingPeriodChange: (period: BillingPeriod) => void;
  compactHeader?: boolean;
}

export const BusinessSuitePricingSection: React.FC<BusinessSuitePricingSectionProps> = ({
  billingPeriod,
  onBillingPeriodChange,
  compactHeader = false,
}) => {
  return (
    <div id="business-suite-pricing" className="scroll-mt-24">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-8">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-2.5">
          <Badge variant="neon">Flagship Starter Platform</Badge>
          <Badge variant="outline" className="text-white border-white/20 bg-white/5">
            Transparent NGN Plans
          </Badge>
        </div>
        <h3
          className={cn(
            "font-extrabold text-white tracking-tight",
            compactHeader ? "text-2xl sm:text-3xl" : "text-2xl sm:text-4xl"
          )}
        >
          Zakeem Business Suite Subscription Plans
        </h3>
        <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
          Start with essential inventory, invoicing, and retail POS, or scale seamlessly into multi-warehouse FEFO governance, ZakkyAI analytics, API access, and full manufacturing workflows.
        </p>
      </div>

      {/* Billing Switcher (Exact Monthly vs Annual NGN Catalog) */}
      <div className="flex justify-center mb-10">
        <div
          role="group"
          aria-label="Billing frequency"
          className="inline-flex items-center p-1 rounded-2xl bg-[#06152b] border border-white/15"
        >
          <button
            type="button"
            onClick={() => onBillingPeriodChange("monthly")}
            aria-pressed={billingPeriod === "monthly"}
            className={cn(
              "px-4 py-2 min-h-[40px] rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer",
              billingPeriod === "monthly"
                ? "bg-[#e57804] text-white shadow-md shadow-[#e57804]/25"
                : "text-slate-300 hover:text-white"
            )}
          >
            Monthly Billing (NGN)
          </button>
          <button
            type="button"
            onClick={() => onBillingPeriodChange("annual")}
            aria-pressed={billingPeriod === "annual"}
            className={cn(
              "px-4 py-2 min-h-[40px] rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer",
              billingPeriod === "annual"
                ? "bg-[#e57804] text-white shadow-md shadow-[#e57804]/25"
                : "text-slate-300 hover:text-white"
            )}
          >
            Annual Billing (NGN)
          </button>
        </div>
      </div>

      {/* 3-Tier Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
        {BUSINESS_SUITE_PRICING_PLANS.map((plan) => {
          const isAnnual = billingPeriod === "annual";
          const displayPrice = isAnnual
            ? formatNaira(plan.annualPrice)
            : formatNaira(plan.monthlyPrice);
          const periodLabel = isAnnual ? "/ yr (billed annually)" : "/ mo (billed monthly)";
          const secondaryPriceNote = isAnnual
            ? `Equivalent to ${formatNaira(plan.monthlyPrice)} / month`
            : `Annual plan: ${formatNaira(plan.annualPrice)} / year`;
          const ctaHref = `${plan.ctaHref}&billing=${billingPeriod}`;

          return (
            <div
              key={plan.id}
              data-surface="dark"
              className={cn(
                "rounded-3xl border p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 relative",
                plan.featured
                  ? "bg-gradient-to-b from-[#0a2347] via-[#081c38] to-[#06152b] border-[#e57804] shadow-2xl shadow-[#e57804]/20 lg:scale-[1.02] z-10"
                  : "bg-[#081c38] border-white/10 hover:border-white/25"
              )}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <Badge variant="neon">{plan.badge}</Badge>
                </div>
              )}

              <div>
                {/* Plan Code & Title */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-mono font-bold text-[#e57804] uppercase tracking-wider">
                    {plan.code}
                  </span>
                  <span className="text-[11px] font-mono text-emerald-400">
                    Active in Catalog
                  </span>
                </div>

                <h4 className="text-2xl font-extrabold text-white tracking-tight">
                  {plan.name}
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-1.5 mb-5 min-h-[42px]">
                  {plan.description}
                </p>

                {/* Price Box */}
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 mb-5">
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="text-3xl sm:text-4xl font-mono font-extrabold text-white">
                      {displayPrice}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      {periodLabel}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-amber-300/90 mt-1.5">
                    {secondaryPriceNote}
                  </p>
                </div>

                {/* Resource Limits */}
                <div className="mb-5">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                    Resource Limits
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2 text-slate-200">
                      <Users className="w-3.5 h-3.5 text-[#e57804] shrink-0" />
                      <span>{plan.limits.maxUsers}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2 text-slate-200">
                      <Warehouse className="w-3.5 h-3.5 text-[#e57804] shrink-0" />
                      <span>{plan.limits.maxWarehouses}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2 text-slate-200">
                      <Boxes className="w-3.5 h-3.5 text-[#e57804] shrink-0" />
                      <span>{plan.limits.maxProducts}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2 text-slate-200">
                      <FileText className="w-3.5 h-3.5 text-[#e57804] shrink-0" />
                      <span>{plan.limits.monthlyInvoices}</span>
                    </div>
                  </div>
                </div>

                {/* Feature Entitlements */}
                <div className="space-y-2.5 mb-6">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    Feature Entitlements
                  </p>
                  {plan.entitlements.map((feat) => (
                    <div
                      key={feat.title}
                      className={cn(
                        "flex items-start gap-2.5 text-xs leading-snug",
                        feat.included ? "text-slate-200" : "text-slate-500"
                      )}
                    >
                      {feat.included ? (
                        <CheckCircle2 className="w-4 h-4 text-[#e57804] shrink-0 mt-0.5" />
                      ) : (
                        <Minus className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span className={cn("font-semibold", !feat.included && "line-through")}>
                          {feat.title}
                        </span>
                        {feat.included && (
                          <p className="text-[11px] text-slate-400 mt-0.5">{feat.detail}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                variant={plan.featured ? "primary" : "outline"}
                size="lg"
                href={ctaHref}
                data-analytics-id={`pricing-business-suite-${plan.code}-cta`}
                className={cn(
                  "w-full",
                  !plan.featured && "border-white/20 text-white hover:bg-white/10 hover:text-white"
                )}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {plan.ctaLabel}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
