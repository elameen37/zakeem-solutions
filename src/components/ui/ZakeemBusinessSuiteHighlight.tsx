import React, { useState } from "react";
import {
  Boxes,
  Receipt,
  Warehouse,
  ShoppingCart,
  Factory,
  UtensilsCrossed,
  Shirt,
  Pill,
  KeyRound,
  Scissors,
  BarChart3,
  Building2,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { cn } from "@/lib/utils";

type ModuleKey =
  | "inventory"
  | "sales"
  | "warehouse"
  | "purchasing"
  | "manufacturing"
  | "restaurant"
  | "fashion"
  | "pharmacy"
  | "rentals"
  | "salon"
  | "analytics"
  | "organization"
  | "zakkyai";

const MODULE_TABS: { id: ModuleKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "inventory", label: "Inventory", icon: Boxes },
  { id: "sales", label: "Sales & POS", icon: Receipt },
  { id: "warehouse", label: "Warehouse & Ops", icon: Warehouse },
  { id: "purchasing", label: "Purchase & Supply", icon: ShoppingCart },
  { id: "manufacturing", label: "Manufacturing", icon: Factory },
  { id: "restaurant", label: "Restaurants", icon: UtensilsCrossed },
  { id: "fashion", label: "Fashion & Tailoring", icon: Shirt },
  { id: "pharmacy", label: "Pharmacy", icon: Pill },
  { id: "rentals", label: "Rentals", icon: KeyRound },
  { id: "salon", label: "Salon & Beauty", icon: Scissors },
  { id: "analytics", label: "Reports & Analytics", icon: BarChart3 },
  { id: "organization", label: "Branches & RBAC", icon: Building2 },
  { id: "zakkyai", label: "ZakkyAI", icon: Sparkles },
];

const MODULE_CONTENT: Record<
  ModuleKey,
  {
    badge: string;
    headline: string;
    tagline: string;
    description: string;
    capabilities: string[];
    summaryLabel: string;
    summaryItems: { label: string; value: string }[];
  }
> = {
  inventory: {
    badge: "Core Module",
    headline: "Multi-Location Inventory & Stock Control",
    tagline: "Structured SKU catalogs, stock movements, and low-stock reorder alerts",
    description:
      "Track products across warehouses, stores, and regional branches with structured SKU management, stock-in/stock-out ledgers, adjustments, and threshold alerts.",
    capabilities: [
      "Centralized product catalog with SKU, unit, cost, and selling price fields",
      "Stock receipts, dispatches, inter-branch transfers, and adjustments",
      "Configurable low-stock thresholds and replenishment visibility",
      "Audit-ready movement history attributed by user and branch",
    ],
    summaryLabel: "Illustrative Inventory Snapshot",
    summaryItems: [
      { label: "Catalog Structure", value: "SKU & Category Taxonomy" },
      { label: "Stock Tracking", value: "Multi-Location Ledger" },
      { label: "Alerting", value: "Reorder Level Triggers" },
    ],
  },
  sales: {
    badge: "Core Module",
    headline: "Sales, Invoicing & Point of Sale (POS)",
    tagline: "Sales orders, fulfillments, counter POS, professional invoices, and collections",
    description:
      "Connect sales orders, customer directories, front-counter POS checkout, and B2B invoicing directly to live stock. Issue NGN-first professional invoices, track paid/partial/unpaid collections, and manage fulfillments cleanly.",
    capabilities: [
      "Sales orders, order fulfillments, and customer directory management",
      "Streamlined Point of Sale (POS) checkout and cash register shifts",
      "Professional numbered invoices with configurable tax and VAT fields",
      "Payments & collections tracking across paid, partially paid, and overdue balances",
    ],
    summaryLabel: "Illustrative Sales & POS Flow",
    summaryItems: [
      { label: "Commercial Flow", value: "Orders, Fulfillments & POS" },
      { label: "Currency Support", value: "NGN-First (Optional USD)" },
      { label: "Collections", value: "Invoices & Payment Ledger" },
    ],
  },
  warehouse: {
    badge: "Core Module",
    headline: "Warehouse & Operations Control",
    tagline: "Multi-warehouse transfers, stock counts, adjustments, and FEFO batch tracking",
    description:
      "Coordinate stock across central warehouses, regional depots, and retail outlets. Execute inter-warehouse transfers, run cycle stock counts, track FEFO lot/expiry batches, and maintain a clean stock ledger.",
    capabilities: [
      "Multi-warehouse directory with per-location stock balances and reservations",
      "Inter-warehouse transfer orders with dispatch and receipt verification",
      "Physical stock counts, variance reconciliation, and authorized adjustments",
      "FEFO batch & expiry governance with automated expiry alert visibility",
    ],
    summaryLabel: "Illustrative Warehouse Network",
    summaryItems: [
      { label: "Locations", value: "Warehouses, Depots & Stores" },
      { label: "Movements", value: "Transfers, Counts & Ledger" },
      { label: "Governance", value: "FEFO Batch & Expiry Control" },
    ],
  },
  purchasing: {
    badge: "Core Module",
    headline: "Purchase & Supply Chain Management",
    tagline: "Purchase orders, goods receipts, supplier bills, and operating expenses",
    description:
      "Keep procurement and vendor payables organized from requisition to settlement. Raise purchase orders, receive goods into warehouses, record supplier bills, track operating expenses, and manage supplier directories.",
    capabilities: [
      "Purchase orders linked directly to goods receipt and warehouse stock-in",
      "Supplier directory with purchase history, pricing, and payable balances",
      "Supplier bill tracking and settlement status visibility",
      "Operating expense recording and categorization across branches",
    ],
    summaryLabel: "Illustrative Procurement Flow",
    summaryItems: [
      { label: "Ordering", value: "POs & Goods Receipts" },
      { label: "Payables", value: "Supplier Bills & Balances" },
      { label: "Spend Control", value: "Operating Expenses Ledger" },
    ],
  },
  manufacturing: {
    badge: "Industry Module",
    headline: "Manufacturing & Production Operations",
    tagline: "Coordinate raw materials, production runs, and finished-goods output",
    description:
      "Built for growing production teams moving beyond spreadsheets. Track raw material stock, structure production stages, monitor work-in-progress, and record finished goods back into inventory.",
    capabilities: [
      "Raw material and component inventory tracking alongside finished goods",
      "Bill-of-materials and production batch workflow modeling",
      "Material consumption and finished-output reconciliation",
      "Production cost visibility tied to inventory valuation",
    ],
    summaryLabel: "Illustrative Production Architecture",
    summaryItems: [
      { label: "Inputs", value: "Raw Materials & BOM" },
      { label: "Workflow", value: "Batch / Run Tracking" },
      { label: "Output", value: "Finished Goods Stock-In" },
    ],
  },
  restaurant: {
    badge: "Industry Module",
    headline: "Restaurant & Food-Service Management",
    tagline: "Menu control, counter ordering, kitchen flow, and ingredient tracking",
    description:
      "Designed for restaurants, cafes, and quick-service food operators. Organize menu items, process orders cleanly, keep ingredient stock visible, and monitor daily shift sales.",
    capabilities: [
      "Menu item management with pricing, modifiers, and category grouping",
      "Fast order capture and receipt generation at the counter or table",
      "Ingredient and kitchen-supply stock awareness",
      "Daily shift summaries and top-selling item reporting",
    ],
    summaryLabel: "Illustrative Hospitality Flow",
    summaryItems: [
      { label: "Service Modes", value: "Dine-In, Takeaway & Counter" },
      { label: "Catalog", value: "Menu & Ingredient Tracking" },
      { label: "Visibility", value: "Shift & Daily Sales Totals" },
    ],
  },
  fashion: {
    badge: "Industry Module",
    headline: "Fashion Design & Tailoring Operations",
    tagline: "Client measurements, style selection, fabric photo uploads, and delivery scheduling",
    description:
      "Built for bespoke tailors, fashion designers, and couture ateliers. Capture detailed client body measurements, document chosen garment styles and design options, upload fabric and reference photos, and track collection dates, fittings, and tentative delivery dates in one structured workflow.",
    capabilities: [
      "Client measurement profiles (bust, waist, hip, shoulder, sleeve, length & custom fit notes)",
      "Style selection & fashion design options (cut, neckline, embroidery, lining & finishing)",
      "Fabric and reference style photo uploads attached directly to each tailoring order",
      "Collection date, fitting checkpoints, and tentative delivery date tracking with deposit invoicing",
    ],
    summaryLabel: "Illustrative Tailoring Order",
    summaryItems: [
      { label: "Client Spec", value: "Measurements & Design Options" },
      { label: "Order Media", value: "Fabric & Style Reference Photos" },
      { label: "Timeline", value: "Collection, Fitting & Delivery Dates" },
    ],
  },
  pharmacy: {
    badge: "Industry Module",
    headline: "Pharmacy & Dispensing Operations",
    tagline: "FEFO expiry control, batch/lot traceability, prescription dispensing, and counter POS",
    description:
      "Built for retail pharmacies, community chemists, and multi-branch pharmaceutical stores. Enforce strict First-Expired-First-Out (FEFO) stock dispatch, track drug batches and expiry alerts, manage prescription refills, and run fast counter POS checkout.",
    capabilities: [
      "FEFO batch & expiry governance with proactive near-expiry and expired-stock blocks",
      "Prescription & dispensing records linked to patient profiles and dosage notes",
      "Multi-unit pack-to-blister/tablet conversion and controlled stock reconciliation",
      "Fast pharmacy counter POS, supplier restocking, and regulatory audit trails",
    ],
    summaryLabel: "Illustrative Pharmacy Control",
    summaryItems: [
      { label: "Expiry Safety", value: "FEFO & Near-Expiry Alerts" },
      { label: "Dispensing", value: "Prescriptions & Pack/Unit Splits" },
      { label: "Traceability", value: "Batch Lot & Audit Ledger" },
    ],
  },
  rentals: {
    badge: "Industry Module",
    headline: "Rentals & Asset Hire Management",
    tagline: "Booking calendars, asset availability, security deposits, check-out/return inspections, and billing",
    description:
      "Designed for equipment hire firms, event rental companies, car/fleet rentals, and tool leasing businesses. Prevent double-bookings with real-time asset availability calendars, track item condition on dispatch and return, and automate rental invoices and refundable deposits.",
    capabilities: [
      "Serialized asset catalog with live availability, maintenance status, and booking calendar",
      "Check-out and return condition checklists with damage/late-return fee calculation",
      "Security deposit tracking, partial payments, and flexible daily/weekly/monthly billing",
      "Overdue return alerts and asset utilization reporting across branches",
    ],
    summaryLabel: "Illustrative Rental Workflow",
    summaryItems: [
      { label: "Scheduling", value: "Conflict-Free Booking Calendar" },
      { label: "Asset Control", value: "Dispatch & Return Inspections" },
      { label: "Billing", value: "Deposits, Duration & Late Fees" },
    ],
  },
  salon: {
    badge: "Industry Module",
    headline: "Salon, Barbershop, Spa & Beauty Studio Operations",
    tagline: "Appointment booking, walk-in queues, barber & stylist commissions, service menus, and retail POS",
    description:
      "Tailored for hair salons, barbershops, spas, and beauty studios. Manage client appointments and walk-in queues, assign barbers, stylists, or therapists to chairs, track service commissions, sell retail grooming and beauty products alongside treatments, and retain client preferences.",
    capabilities: [
      "Appointment scheduling, walk-in queue management, and barber/stylist chair assignment",
      "Service menu catalog with duration, pricing, add-on treatments, grooming cuts, and combo packages",
      "Retail grooming & beauty product POS paired with back-bar consumable stock tracking",
      "Automated barber & staff commission tracking, client visit history, and repeat booking visibility",
    ],
    summaryLabel: "Illustrative Salon & Barbershop",
    summaryItems: [
      { label: "Bookings", value: "Appointments & Walk-In Queue" },
      { label: "Team", value: "Barber & Stylist Commissions" },
      { label: "Commerce", value: "Services + Retail Grooming POS" },
    ],
  },
  analytics: {
    badge: "Platform Intelligence",
    headline: "Reports & Analytics Suite",
    tagline: "Executive operational visibility across sales, stock valuation, payables, and receivables",
    description:
      "Replace manual end-of-week spreadsheet compilation with structured executive reports covering sales trends, inventory valuation, outstanding receivables, supplier spend, and CSV management exports.",
    capabilities: [
      "Sales performance reports by period, branch, and product category",
      "Inventory valuation, movement summaries, and stock-aging visibility",
      "Outstanding customer receivables and supplier payable summaries",
      "Low-stock reorder reports and CSV management exports",
    ],
    summaryLabel: "Illustrative Reports & Analytics",
    summaryItems: [
      { label: "Commercial View", value: "Sales, Receivables & Spend" },
      { label: "Stock View", value: "Valuation & Reorder Reports" },
      { label: "Exports", value: "Executive & CSV Suites" },
    ],
  },
  organization: {
    badge: "Platform Foundation",
    headline: "Multi-User, Role-Based Access & Branch Control",
    tagline: "Structured permissions for owners, managers, cashiers, and storekeepers",
    description:
      "Scale from a single store to multiple branches without losing oversight. Organize teams by branch and role so staff only see and perform the actions appropriate to their responsibilities.",
    capabilities: [
      "Multi-branch organization structure (head office, warehouses, outlets)",
      "Role-based access boundaries for owners, managers, and operational staff",
      "User-attributed operational logs for accountability",
      "Centralized workspace configuration per business entity",
    ],
    summaryLabel: "Illustrative Access Architecture",
    summaryItems: [
      { label: "Hierarchy", value: "Organization -> Branches" },
      { label: "Access Control", value: "Role-Based Permissions" },
      { label: "Governance", value: "Action Attribution" },
    ],
  },
  zakkyai: {
    badge: "Assisted Intelligence",
    headline: "ZakkyAI Business Intelligence & Assistance",
    tagline: "Guided operational assistance integrated into the Zakeem ecosystem",
    description:
      "Built on Zakeem's ZakkyAI architecture to help teams navigate operational questions, interpret business summaries, and adopt structured AI-assisted workflows as capabilities expand.",
    capabilities: [
      "Natural-language operational guidance for business teams",
      "Structured assistance for understanding inventory and sales summaries",
      "Designed to expand with deeper forecasting and anomaly insights on the roadmap",
      "Scoped within organization access boundaries",
    ],
    summaryLabel: "ZakkyAI Positioning",
    summaryItems: [
      { label: "Current Scope", value: "Guided Business Assistance" },
      { label: "Roadmap", value: "Demand & Reorder Insights" },
      { label: "Security", value: "Role-Scoped Access" },
    ],
  },
};

export const ZakeemBusinessSuiteHighlight: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ModuleKey>("inventory");
  const current = MODULE_CONTENT[activeTab];

  return (
    <section
      data-surface="dark"
      aria-label="Zakeem Business Suite Flagship Platform"
      className="py-20 lg:py-28 relative overflow-hidden bg-[#040e1d] border-y border-white/10"
    >
      {/* Architectural ambient glow */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[520px] h-[520px] bg-[#e57804]/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 lg:mb-14 gap-6">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <Badge variant="neon">Flagship Starter Platform</Badge>
              <span className="text-xs font-mono text-slate-300">
                13+ Integrated Business Modules
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
              ZAKEEM <span className="text-[#e57804]">BUSINESS SUITE</span>
            </h2>
            <p className="mt-3 text-lg md:text-xl font-semibold text-amber-200/95">
              One powerful platform to manage, operate, and grow your business.
            </p>
            <p className="mt-3 text-sm md:text-base text-slate-300 max-w-2xl leading-relaxed">
              From inventory and sales to manufacturing, restaurants, fashion, pharmacy, rentals, and salon &amp; beauty operations, Zakeem Business Suite brings essential business workflows together in one intelligent management platform.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
            <Button
              variant="primary"
              size="md"
              href="/products/business-suite"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              data-analytics-id="business-suite-highlight-explore-cta"
            >
              Explore Zakeem Business Suite
            </Button>
            <Button
              variant="outline"
              size="md"
              href="/request-demo?product=business-suite"
              className="text-white border-white/20 hover:border-[#e57804] hover:bg-white/10"
              data-analytics-id="business-suite-highlight-demo-cta"
            >
              Request a Demo
            </Button>
          </div>
        </div>

        {/* Interactive Module Selector */}
        <div
          role="tablist"
          aria-label="Zakeem Business Suite Modules"
          className="flex overflow-x-auto gap-2 p-1.5 bg-[#06152b] border border-white/10 rounded-2xl mb-8 no-scrollbar"
        >
          {MODULE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl text-xs md:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer shrink-0",
                  isSelected
                    ? "bg-[#e57804] text-white shadow-lg shadow-[#e57804]/25 border border-[#e57804]"
                    : "text-slate-300 hover:text-white hover:bg-white/5 border border-transparent"
                )}
              >
                <Icon className={cn("w-4 h-4", isSelected ? "text-white" : "text-slate-300")} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Module Showcase Canvas */}
        <div className="rounded-2xl md:rounded-3xl border border-white/15 bg-gradient-to-b from-[#091f3d] to-[#040e1d] p-5 sm:p-8 md:p-10 shadow-2xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e57804]/15 border border-[#e57804]/30 text-amber-300 text-xs font-mono">
                <span>{current.badge}</span>
              </div>

              <div>
                <h3 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                  {current.headline}
                </h3>
                <p className="text-sm text-amber-200/90 mt-1.5 font-medium">
                  {current.tagline}
                </p>
              </div>

              <p className="text-sm md:text-base text-slate-300 leading-relaxed">
                {current.description}
              </p>

              <ul className="space-y-2.5 pt-1">
                {current.capabilities.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-[#e57804] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Architectural Summary Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#06152b]/90 border border-white/10 p-5 sm:p-6 space-y-4 shadow-inner">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                    {current.summaryLabel}
                  </span>
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                </div>

                <div className="space-y-3">
                  {current.summaryItems.map((row) => (
                    <div
                      key={row.label}
                      className="p-3.5 rounded-xl bg-[#081c38] border border-white/10 flex items-center justify-between gap-3"
                    >
                      <span className="text-xs font-mono text-slate-400">{row.label}</span>
                      <span className="text-xs font-semibold text-white text-right">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span>Zakeem Business Suite</span>
                  <span className="text-emerald-400">Multi-Industry Architecture</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
