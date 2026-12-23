import React, { useEffect, useState } from "react";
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
  Sparkles,
  Building2,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Layers,
  Store,
  TrendingUp,
  Users,
  Lock,
  Workflow,
  Globe,
} from "lucide-react";
import { SEO } from "@/components/seo/SEO";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { BusinessSuitePricingSection } from "@/components/pricing/BusinessSuitePricingSection";
import { BillingPeriod } from "@/data/pricing";
import { trackProductView } from "@/lib/analytics";
import { cn } from "@/lib/utils";

interface SuiteModule {
  id: string;
  number: string;
  title: string;
  availability: string;
  icon: React.ComponentType<{ className?: string }>;
  problem: string;
  summary: string;
  capabilities: string[];
  visualTag: string;
  visualRows: { label: string; value: string }[];
}

const SUITE_MODULES: SuiteModule[] = [
  {
    id: "inventory",
    number: "01",
    title: "Inventory Management",
    availability: "Core Module",
    icon: Boxes,
    problem:
      "Disconnected stock sheets lead to stockouts, over-ordering, shrinkage, and guesswork across branches.",
    summary:
      "Maintain a structured SKU catalog and track stock receipts, dispatches, adjustments, and inter-branch transfers with clear low-stock thresholds.",
    capabilities: [
      "Centralized product catalog with SKU codes, categories, units, cost price, and selling price",
      "Stock-in, stock-out, adjustment, and inter-location transfer tracking",
      "Configurable reorder levels with low-stock alert visibility",
      "Audit-ready stock movement history attributed by user and location",
    ],
    visualTag: "Illustrative Stock Ledger",
    visualRows: [
      { label: "Sample SKU", value: "ZK-CHAIR-001 (48 in stock)" },
      { label: "Reorder Rule", value: "Alert below 10 units" },
      { label: "Tracking Model", value: "Multi-location stock balance" },
    ],
  },
  {
    id: "invoicing-pos",
    number: "02",
    title: "Sales, Invoicing & Point of Sale (POS)",
    availability: "Core Module",
    icon: Receipt,
    problem:
      "Manual receipt books, fragmented sales orders, and disconnected billing tools slow down checkout and make unpaid customer balances hard to track.",
    summary:
      "Combine sales orders, fulfillments, customer directories, fast counter Point of Sale (POS) checkout, NGN-first invoicing, and payments/collections tracking.",
    capabilities: [
      "Sales orders, order fulfillments, and centralized customer directory",
      "Streamlined Point of Sale (POS) checkout and cash register shift management",
      "Professional numbered invoices with line items, discounts, and configurable tax/VAT fields",
      "Payments & collections ledger across paid, partially paid, unpaid, and overdue states",
    ],
    visualTag: "Illustrative Sales & POS Flow",
    visualRows: [
      { label: "Sample Invoice", value: "INV-2026-00124 • NGN" },
      { label: "Channels", value: "Sales Orders, POS & Invoicing" },
      { label: "Collections", value: "Paid / Partial / Unpaid Ledger" },
    ],
  },
  {
    id: "warehouse-ops",
    number: "03",
    title: "Warehouse & Operations",
    availability: "Core Module",
    icon: Warehouse,
    problem:
      "Managing stock across multiple depots, stores, and warehouses without transfer controls or batch visibility leads to shrinkage and expiry losses.",
    summary:
      "Operate multi-warehouse networks with inter-warehouse transfers, cycle stock counts, authorized stock adjustments, and FEFO batch & expiry governance.",
    capabilities: [
      "Multi-warehouse network tracking with real-time per-location stock availability",
      "Inter-warehouse transfer orders with dispatch and receiving verification",
      "Structured stock counts, variance reconciliation, and stock adjustment workflows",
      "FEFO batch & expiry control with lot tracking and expiry alert visibility",
    ],
    visualTag: "Illustrative Warehouse Operations",
    visualRows: [
      { label: "Network", value: "Warehouses, Depots & Branches" },
      { label: "Control", value: "Transfers, Counts & Adjustments" },
      { label: "Compliance", value: "FEFO Batch & Expiry Tracking" },
    ],
  },
  {
    id: "purchase-supply-chain",
    number: "04",
    title: "Purchase & Supply Chain",
    availability: "Core Module",
    icon: ShoppingCart,
    problem:
      "Unstructured purchasing, untracked supplier bills, and scattered expense receipts obscure true landed costs and vendor balances.",
    summary:
      "Manage end-to-end procurement with purchase orders, goods receipts, supplier bills, operating expenses, and a centralized supplier directory.",
    capabilities: [
      "Purchase order creation linked directly to warehouse goods receipt",
      "Supplier directory tracking vendor history, lead times, and payable balances",
      "Supplier bill recording and payment settlement tracking",
      "Operating expense tracking and categorization across business units",
    ],
    visualTag: "Illustrative Supply Chain Flow",
    visualRows: [
      { label: "Procurement", value: "Purchase Orders & Goods Receipt" },
      { label: "Payables", value: "Supplier Bills & Directory" },
      { label: "Expenses", value: "Operating Spend Tracking" },
    ],
  },
  {
    id: "manufacturing",
    number: "05",
    title: "Manufacturing Management",
    availability: "Industry Module",
    icon: Factory,
    problem:
      "Small and mid-sized producers struggle to connect raw material consumption with batch output and finished-goods inventory.",
    summary:
      "Structure raw materials, production runs, and finished goods within the same operational workspace as your inventory and sales.",
    capabilities: [
      "Raw material and component inventory tracking alongside finished products",
      "Structured bill-of-materials (BOM) and production batch workflow support",
      "Material usage visibility and finished-goods stock-in reconciliation",
      "Operational production cost visibility linked to inventory valuation",
    ],
    visualTag: "Illustrative Production Flow",
    visualRows: [
      { label: "Material Inputs", value: "Raw Materials & Components" },
      { label: "Production Stage", value: "Batch / Run Tracking" },
      { label: "Finished Goods", value: "Direct Stock-In Posting" },
    ],
  },
  {
    id: "restaurant",
    number: "06",
    title: "Restaurant Management",
    availability: "Industry Module",
    icon: UtensilsCrossed,
    problem:
      "Food-service operators lose margin when menu orders, kitchen supplies, and shift sales are tracked across separate tools.",
    summary:
      "Manage menu catalogs, counter and table ordering workflows, kitchen supply stock, and daily shift summaries in one place.",
    capabilities: [
      "Structured menu categories, pricing, and item availability controls",
      "Fast order capture and receipt workflows for dine-in and takeaway service",
      "Ingredient and kitchen-stock awareness tied to core inventory",
      "Daily shift sales summaries and top-ordered menu item visibility",
    ],
    visualTag: "Illustrative Hospitality Flow",
    visualRows: [
      { label: "Service Modes", value: "Dine-In, Takeaway & Counter" },
      { label: "Menu Catalog", value: "Categories, Pricing & Modifiers" },
      { label: "Daily Close", value: "Shift & Item Sales Breakdown" },
    ],
  },
  {
    id: "fashion",
    number: "07",
    title: "Fashion Business Management (Design & Tailoring)",
    availability: "Industry Module",
    icon: Shirt,
    problem:
      "Paper measurement notebooks, scattered WhatsApp fabric photos, and missed fitting or collection dates cause costly tailoring errors and unhappy clients.",
    summary:
      "Organize bespoke tailoring and fashion design orders end-to-end — from customer body measurements and style/design preferences to fabric photo uploads, fitting milestones, and tentative delivery schedules.",
    capabilities: [
      "Detailed customer measurement profiles with history for repeat orders and alterations",
      "Style selection & custom fashion design options (garment type, cut, embroidery, lining & trims)",
      "Fabric photo and style inspiration uploads linked directly to each client job card",
      "Collection date, fitting checkpoint, and tentative delivery date tracking with deposit & balance billing",
    ],
    visualTag: "Illustrative Tailoring Job Card",
    visualRows: [
      { label: "Client Spec", value: "Measurements & Design Options" },
      { label: "Order Media", value: "Fabric & Style Reference Photos" },
      { label: "Schedule", value: "Collection & Tentative Delivery" },
    ],
  },
  {
    id: "pharmacy",
    number: "08",
    title: "Pharmacy & Dispensing Management",
    availability: "Industry Module",
    icon: Pill,
    problem:
      "Expired drug write-offs, untracked batch lots, manual unit-to-pack conversions, and disconnected dispensing counters create compliance and margin risks.",
    summary:
      "Run retail pharmacies and multi-branch chemists with FEFO expiry enforcement, batch traceability, prescription dispensing logs, pack-to-unit conversions, and counter POS.",
    capabilities: [
      "FEFO batch & expiry control with near-expiry alerts and automated expired-stock blocks",
      "Prescription dispensing records, dosage notes, and repeat patient history",
      "Multi-unit pack, carton, blister, and tablet conversion tied directly to stock balances",
      "Fast pharmacy counter POS, supplier restock orders, and traceable batch audit logs",
    ],
    visualTag: "Illustrative Pharmacy Operations",
    visualRows: [
      { label: "Expiry Control", value: "FEFO & Near-Expiry Alerts" },
      { label: "Dispensing", value: "Prescriptions & Pack/Unit Splits" },
      { label: "Compliance", value: "Batch Lot & Audit History" },
    ],
  },
  {
    id: "rentals",
    number: "09",
    title: "Rentals & Asset Hire Management",
    availability: "Industry Module",
    icon: KeyRound,
    problem:
      "Spreadsheet booking logs lead to double-booked equipment, uncollected security deposits, missed returns, and untracked damage charges.",
    summary:
      "Coordinate equipment, event, tool, and vehicle hire from reservation to return — with live availability calendars, condition checklists, deposit tracking, and automated rental invoicing.",
    capabilities: [
      "Serialized asset & equipment inventory with conflict-free booking calendar",
      "Check-out and return condition inspections with damage and late-fee billing",
      "Refundable security deposit ledger and flexible daily, weekly, or monthly rate tiers",
      "Overdue return notifications, maintenance scheduling, and asset utilization reports",
    ],
    visualTag: "Illustrative Rental Order",
    visualRows: [
      { label: "Availability", value: "Conflict-Free Asset Calendar" },
      { label: "Handover", value: "Dispatch & Return Checklists" },
      { label: "Settlement", value: "Deposits, Rates & Late Fees" },
    ],
  },
  {
    id: "salon",
    number: "10",
    title: "Salon, Barbershop, Spa & Beauty Studio Management",
    availability: "Industry Module",
    icon: Scissors,
    problem:
      "Paper appointment books, manual barber and stylist commission calculations, and untracked retail/back-bar grooming and beauty products slow down front-desk checkout and erode studio profitability.",
    summary:
      "Manage salon, barbershop, and spa appointments, walk-in queues, service catalogs, barber & stylist commissions, and retail grooming/beauty product sales in one connected workspace.",
    capabilities: [
      "Appointment calendar, walk-in queue tracking, and barber/stylist/therapist chair assignment",
      "Service menu management with duration, pricing, grooming cuts, add-ons, and beauty packages",
      "Combined service + retail grooming/beauty product POS checkout with back-bar consumable tracking",
      "Automated barber & staff commission summaries, client preference notes, and repeat visit history",
    ],
    visualTag: "Illustrative Salon & Barbershop",
    visualRows: [
      { label: "Bookings", value: "Appointments & Walk-In Queue" },
      { label: "Staff", value: "Barber & Stylist Commissions" },
      { label: "Checkout", value: "Services + Retail Grooming POS" },
    ],
  },
  {
    id: "reporting",
    number: "11",
    title: "Reports & Analytics (Business Reporting)",
    availability: "Core Module",
    icon: BarChart3,
    problem:
      "Business owners spend hours manually compiling spreadsheets to understand weekly sales, stock value, and overdue invoices.",
    summary:
      "Access structured operational summaries across sales, inventory valuation, receivables, and branch activity from one dashboard.",
    capabilities: [
      "Sales summaries by date range, branch, and product category",
      "Inventory valuation and low-stock replenishment views",
      "Outstanding receivables and customer balance summaries",
      "Top-selling product and purchasing activity visibility",
    ],
    visualTag: "Illustrative Management Views",
    visualRows: [
      { label: "Sales Overview", value: "Daily, Weekly & Monthly" },
      { label: "Inventory Value", value: "Per-Branch & Consolidated" },
      { label: "Receivables", value: "Aging & Balance Tracking" },
    ],
  },
  {
    id: "zakkyai",
    number: "12",
    title: "ZakkyAI Business Intelligence & Assistance",
    availability: "Assisted Intelligence & Roadmap",
    icon: Sparkles,
    problem:
      "Operational data often sits inside tables and reports without fast, plain-language guidance for busy managers.",
    summary:
      "Designed around Zakeem's ZakkyAI architecture to provide guided operational assistance today, with deeper forecasting and anomaly detection on the product roadmap.",
    capabilities: [
      "Guided natural-language assistance for operational questions and workflows",
      "Structured help interpreting sales, stock, and receivables summaries",
      "Roadmap: AI-assisted reorder recommendations and demand trend insights",
      "Role-scoped assistance respecting organization access boundaries",
    ],
    visualTag: "ZakkyAI Scope & Roadmap",
    visualRows: [
      { label: "Current Scope", value: "Guided Operational Assistance" },
      { label: "Planned Roadmap", value: "Demand & Reorder Intelligence" },
      { label: "Governance", value: "Organization-Scoped Access" },
    ],
  },
  {
    id: "org-rbac",
    number: "13",
    title: "Organization, Branch, Multi-User & Role-Based Access",
    availability: "Platform Foundation",
    icon: Building2,
    problem:
      "Shared logins and flat spreadsheets create accountability gaps as teams expand across stores, warehouses, and offices.",
    summary:
      "Structure your business by organization and branch, assign role-based permissions to staff, and maintain clear operational accountability.",
    capabilities: [
      "Multi-branch organization modeling for warehouses, outlets, and offices",
      "Multi-user workspaces with role-based access control (RBAC)",
      "Clear separation of duties for owners, managers, cashiers, and storekeepers",
      "User-attributed operational activity logs across workflows",
    ],
    visualTag: "Illustrative Access Structure",
    visualRows: [
      { label: "Entity Hierarchy", value: "Organization → Branches" },
      { label: "User Roles", value: "Owner, Manager, Cashier, Store" },
      { label: "Accountability", value: "Role-Gated Actions & Audit Trail" },
    ],
  },
];

const TARGET_BUSINESSES = [
  {
    title: "Retail & Wholesale Businesses",
    description:
      "Supermarkets, distributors, electronics dealers, hardware suppliers, and multi-outlet merchants managing high-turnover catalogs and receivables.",
    icon: Store,
  },
  {
    title: "Manufacturing Businesses",
    description:
      "Light manufacturers, workshops, food processors, and fabrication teams tracking raw materials, production runs, and finished stock.",
    icon: Factory,
  },
  {
    title: "Restaurants & Food-Service Operators",
    description:
      "Restaurants, cafes, bakeries, and quick-service kitchens coordinating menu sales, counter orders, and ingredient stock.",
    icon: UtensilsCrossed,
  },
  {
    title: "Fashion Designers, Tailors & Ateliers",
    description:
      "Bespoke tailors, couture houses, and ready-to-wear studios managing client measurements, design styles, fabric photos, fittings, and delivery dates.",
    icon: Shirt,
  },
  {
    title: "Pharmacies & Community Chemists",
    description:
      "Retail pharmacies and multi-branch pharmaceutical stores requiring FEFO expiry control, batch traceability, pack-to-unit conversions, and fast counter POS.",
    icon: Pill,
  },
  {
    title: "Equipment, Event & Fleet Rentals",
    description:
      "Rental companies hiring out generators, event canopies/AV gear, vehicles, or construction tools with booking calendars, deposits, and return checklists.",
    icon: KeyRound,
  },
  {
    title: "Salons, Barbershops, Spas & Beauty Studios",
    description:
      "Hair salons, barbershops, spas, and aesthetic studios coordinating appointments, walk-in queues, barber & stylist commissions, treatment menus, and retail grooming/beauty inventory.",
    icon: Scissors,
  },
  {
    title: "Growing Multi-Branch Operations",
    description:
      "Expanding SMEs operating across multiple stores, depots, or cities that need centralized visibility and role-based team controls.",
    icon: Building2,
  },
];

const BUSINESS_VALUES = [
  {
    title: "Clear Operational Visibility",
    description:
      "See stock levels, open invoices, branch activity, and sales summaries in one structured workspace instead of chasing scattered files.",
    icon: BarChart3,
  },
  {
    title: "Coordinated Workflows",
    description:
      "Connect inventory, counter POS, invoicing, production, and team roles so every department works from consistent records.",
    icon: Workflow,
  },
  {
    title: "Structured Team Accountability",
    description:
      "Assign branch and role permissions so managers, cashiers, and storekeepers operate with clear boundaries and traceable activity.",
    icon: Lock,
  },
  {
    title: "Built for Growing Nigerian & African Businesses",
    description:
      "Designed with NGN-first workflows (optional USD), configurable tax/VAT fields, and practical multi-branch usability.",
    icon: Globe,
  },
];

const BUSINESS_SUITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Zakeem Business Suite",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: "https://www.zakeemsolutions.com/products/business-suite",
  description:
    "All-in-one business management platform covering inventory management, invoicing and sales, POS, manufacturing, restaurant operations, fashion business workflows, pharmacy, rentals, salon & beauty, reporting, multi-branch access control, and ZakkyAI assistance.",
  publisher: {
    "@type": "Organization",
    name: "Zakeem Solutions",
    url: "https://www.zakeemsolutions.com",
  },
};

export const ZakeemBusinessSuitePage: React.FC = () => {
  const [selectedPreview, setSelectedPreview] = useState<"overview" | "modules" | "branches">("overview");
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");

  useEffect(() => {
    trackProductView({
      id: "zakeem-business-suite",
      name: "Zakeem Business Suite",
      slug: "business-suite",
      category: "Enterprise ERP",
      status: "Available",
    });
  }, []);

  return (
    <>
      <SEO
        title="Zakeem Business Suite | All-in-One Business Management Platform"
        description="One powerful platform to manage inventory, invoicing, POS, manufacturing, restaurants, fashion, pharmacy, rentals, salon & beauty operations, business reporting, multi-branch teams, and ZakkyAI assistance."
        canonical="https://www.zakeemsolutions.com/products/business-suite"
        schema={BUSINESS_SUITE_SCHEMA}
      />

      {/* A. PRODUCT HERO */}
      <section
        data-surface="dark"
        className="relative pt-12 pb-20 md:pt-20 md:pb-28 bg-[#040e1d] border-b border-white/10 overflow-hidden"
      >
        <div className="absolute top-0 right-1/4 w-[520px] h-[380px] bg-[#e57804]/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Left */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="neon">Flagship Starter Platform</Badge>
                <span className="text-xs font-mono text-slate-300">
                  Zakeem Solutions Product Portfolio
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08]">
                Zakeem <span className="text-[#e57804]">Business Suite</span>
              </h1>

              <p className="text-lg sm:text-xl font-semibold text-amber-200/95">
                One powerful platform to manage, operate, and grow your business.
              </p>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                From inventory and sales to manufacturing, restaurants, fashion, pharmacy, rentals, and salon &amp; beauty operations, Zakeem Business Suite brings essential business workflows together in one intelligent management platform — backed by multi-branch organization control, role-based access, reporting, and ZakkyAI assistance.
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  href="#modules"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  data-analytics-id="business-suite-hero-explore-cta"
                >
                  Explore Features
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  href="/request-demo?product=business-suite"
                  className="text-white border-white/25 hover:border-[#e57804] hover:bg-white/10"
                  data-analytics-id="business-suite-hero-demo-cta"
                >
                  Request a Demo
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-lg">
                <div>
                  <p className="text-lg sm:text-xl font-bold text-white">13+ Modules</p>
                  <p className="text-[11px] font-mono text-slate-400">Unified Architecture</p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-bold text-[#e57804]">NGN / USD</p>
                  <p className="text-[11px] font-mono text-slate-400">Multi-Currency Ready</p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-bold text-emerald-400">Multi-Branch</p>
                  <p className="text-[11px] font-mono text-slate-400">Role-Based Access</p>
                </div>
              </div>
            </div>

            {/* Hero Right: Illustrative Platform Visual */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-gradient-to-b from-[#081c38] to-[#051226] p-5 sm:p-6 shadow-2xl space-y-5">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <p className="text-xs font-bold text-white">Zakeem Business Suite</p>
                    <p className="text-[10px] font-mono text-amber-300 uppercase tracking-wider">
                      Illustrative Workspace Preview • Sample Data
                    </p>
                  </div>
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                </div>

                {/* Preview Switcher */}
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#040e1d] border border-white/10">
                  {(
                    [
                      { id: "overview", label: "Operations" },
                      { id: "modules", label: "Industries" },
                      { id: "branches", label: "Branches" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedPreview(tab.id)}
                      className={cn(
                        "py-2 px-2 rounded-lg text-[11px] font-mono font-semibold transition-colors cursor-pointer min-h-[36px]",
                        selectedPreview === tab.id
                          ? "bg-[#e57804] text-white"
                          : "text-slate-400 hover:text-white"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {selectedPreview === "overview" && (
                  <div className="space-y-2.5">
                    <div className="p-3.5 rounded-xl bg-[#06152b] border border-white/10 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] font-mono text-slate-400">Sample Stock Item</p>
                        <p className="text-xs font-semibold text-white">Premium Office Chair (ZK-CHAIR-001)</p>
                      </div>
                      <span className="text-xs font-mono text-emerald-400">48 Units</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#06152b] border border-white/10 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] font-mono text-slate-400">Sample Invoice</p>
                        <p className="text-xs font-semibold text-white">INV-2026-00124 • Example Business Ltd.</p>
                      </div>
                      <span className="text-xs font-mono text-amber-300">NGN</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#06152b] border border-white/10 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] font-mono text-slate-400">Active Workflows</p>
                        <p className="text-xs font-semibold text-white">Inventory • POS • Reporting • ZakkyAI</p>
                      </div>
                      <span className="text-[11px] font-mono text-sky-400">Connected</span>
                    </div>
                  </div>
                )}

                {selectedPreview === "modules" && (
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {[
                      { label: "Inventory & POS", tag: "Core" },
                      { label: "Manufacturing", tag: "Industry" },
                      { label: "Restaurants", tag: "Industry" },
                      { label: "Fashion & Tailoring", tag: "Industry" },
                      { label: "Pharmacy", tag: "Industry" },
                      { label: "Rentals", tag: "Industry" },
                      { label: "Salon & Beauty", tag: "Industry" },
                      { label: "ZakkyAI Assist", tag: "Intelligence" },
                    ].map((m) => (
                      <div
                        key={m.label}
                        className="p-3 rounded-xl bg-[#06152b] border border-white/10"
                      >
                        <p className="font-semibold text-white">{m.label}</p>
                        <p className="text-[10px] font-mono text-amber-300 mt-0.5">{m.tag}</p>
                      </div>
                    ))}
                  </div>
                )}

                {selectedPreview === "branches" && (
                  <div className="space-y-2.5">
                    {[
                      { name: "Main Warehouse (Ikeja)", role: "Storekeeper & Inventory" },
                      { name: "Retail Showroom (Lekki)", role: "POS & Counter Sales" },
                      { name: "Regional Office (Abuja)", role: "Management & Reporting" },
                    ].map((branch) => (
                      <div
                        key={branch.name}
                        className="p-3.5 rounded-xl bg-[#06152b] border border-white/10 flex items-center justify-between gap-2"
                      >
                        <span className="text-xs font-semibold text-white">{branch.name}</span>
                        <span className="text-[10px] font-mono text-slate-400">{branch.role}</span>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-[11px] text-slate-400 leading-relaxed border-t border-white/10 pt-3">
                  Illustrative product overview for demonstration purposes. Talk to our engineering team for a live walkthrough tailored to your operational modules.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. PLATFORM OVERVIEW */}
      <section className="py-16 lg:py-24 border-b border-slate-200 dark:border-white/10">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <SectionHeader
            badge="Platform Overview"
            title="Built to Unify"
            highlightedWord="Modern Business Operations."
            description="Instead of stitching together separate tools for stockrooms, checkout counters, production floors, kitchens, and boutiques, Zakeem Business Suite gives organizations one structured operational foundation."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#06152b]/70 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#e57804]/10 border border-[#e57804]/25 flex items-center justify-center text-[#e57804]">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Core Commerce Foundation
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Inventory control, product catalogs, invoicing, Point of Sale (POS), customer receivables, and supplier records operate on one shared operational model.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#06152b]/70 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#e57804]/10 border border-[#e57804]/25 flex items-center justify-center text-[#e57804]">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Vertical Industry Readiness
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Dedicated operational modules support manufacturing, restaurants, fashion &amp; tailoring, pharmacy dispensing, asset rentals, and salon &amp; beauty studios without forcing awkward workarounds.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#06152b]/70 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#e57804]/10 border border-[#e57804]/25 flex items-center justify-center text-[#e57804]">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Governance & Assisted Intelligence
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Multi-branch organization controls, role-based user access, operational analytics, and ZakkyAI assistance help teams stay aligned as they scale.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* C. MAJOR MODULES */}
      <section id="modules" className="py-16 lg:py-24 scroll-mt-24 border-b border-slate-200 dark:border-white/10">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <SectionHeader
            badge="Platform Modules"
            title="13+ Integrated Modules."
            highlightedWord="One Cohesive Suite."
            description="Every module in Zakeem Business Suite is structured around real operational problems — spanning sales, warehouse & operations, purchase & supply chain, reports & analytics, six industry verticals (Manufacturing, Restaurants, Fashion & Tailoring, Pharmacy, Rentals, Salon & Beauty), and ZakkyAI assistance."
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-10">
            {SUITE_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <article
                  key={mod.id}
                  id={`module-${mod.id}`}
                  className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#06152b]/75 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-xs dark:shadow-none"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-[#e57804]/10 border border-[#e57804]/25 flex items-center justify-center text-[#e57804] shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400">
                            Module {mod.number}
                          </span>
                          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                            {mod.title}
                          </h3>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="border-[#e57804]/30 text-[#e57804] shrink-0 text-[10px]"
                      >
                        {mod.availability}
                      </Badge>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#081c38]/80 border border-slate-200/80 dark:border-white/10">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-amber-300/90 mb-1">
                        Operational Challenge Addressed
                      </p>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {mod.problem}
                      </p>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {mod.summary}
                    </p>

                    <ul className="space-y-2">
                      {mod.capabilities.map((cap) => (
                        <li
                          key={cap}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#e57804] shrink-0 mt-0.5" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Illustrative Module Architecture Strip */}
                  <div className="pt-4 border-t border-slate-200/80 dark:border-white/10">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      {mod.visualTag}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {mod.visualRows.map((row) => (
                        <div
                          key={row.label}
                          className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#040e1d] border border-slate-200/70 dark:border-white/10"
                        >
                          <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                            {row.label}
                          </p>
                          <p className="text-[11px] font-semibold text-slate-900 dark:text-white mt-0.5">
                            {row.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. BUSINESS VALUE */}
      <section
        data-surface="dark"
        className="py-16 lg:py-24 bg-[#040e1d] border-b border-white/10"
      >
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <SectionHeader
            badge="Operational Value"
            title="Operate With Clarity,"
            highlightedWord="Not Guesswork."
            description="Bringing daily workflows into one platform helps teams coordinate faster, reduce manual reconciliation, and maintain clearer oversight across branches."
            inverted={true}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
            {BUSINESS_VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="p-6 rounded-2xl bg-[#081c38]/80 border border-white/10 space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#e57804]/15 border border-[#e57804]/30 flex items-center justify-center text-[#e57804]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">{val.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {val.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. TARGET BUSINESSES */}
      <section className="py-16 lg:py-24 border-b border-slate-200 dark:border-white/10">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <SectionHeader
            badge="Who It Is Built For"
            title="Designed for"
            highlightedWord="Diverse Commercial Teams."
            description="Whether you run a single storefront or coordinate multiple branches and production lines, Zakeem Business Suite adapts to your operational model."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
            {TARGET_BUSINESSES.map((biz) => {
              const Icon = biz.icon;
              return (
                <div
                  key={biz.title}
                  className="p-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#06152b]/70 space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#e57804]/10 border border-[#e57804]/25 flex items-center justify-center text-[#e57804]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {biz.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {biz.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. COMMERCIAL SUBSCRIPTION PLANS */}
      <section
        data-surface="dark"
        className="py-16 lg:py-24 bg-[#040e1d] border-b border-white/10"
      >
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <BusinessSuitePricingSection
            billingPeriod={billingPeriod}
            onBillingPeriodChange={setBillingPeriod}
          />
        </div>
      </section>

      {/* G. CONVERSION SECTION */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div
            data-surface="dark"
            className="rounded-3xl bg-gradient-to-br from-[#081c38] via-[#06152b] to-[#040e1d] border border-[#e57804]/30 p-8 sm:p-12 text-center space-y-6 shadow-2xl"
          >
            <div className="flex justify-center">
              <Badge variant="neon">Get Started with Zakeem Business Suite</Badge>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Ready to Unify Your Business Operations?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Schedule a guided walkthrough with our solutions team to see how Zakeem Business Suite fits your inventory, invoicing, POS, manufacturing, restaurant, fashion, pharmacy, rental, or salon &amp; beauty workflows. Start on Starter (₦7,500/mo), Growth (₦9,500/mo), or Enterprise (₦11,000/mo).
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                href="/request-demo?product=business-suite"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full sm:w-auto"
                data-analytics-id="business-suite-bottom-demo-cta"
              >
                Request a Demo
              </Button>
              <Button
                variant="outline"
                size="lg"
                href="/contact"
                className="w-full sm:w-auto text-white border-white/25 hover:border-[#e57804] hover:bg-white/10"
                data-analytics-id="business-suite-bottom-contact-cta"
              >
                Contact Zakeem Solutions
              </Button>
              <Button
                variant="ghost"
                size="lg"
                href="/products"
                className="w-full sm:w-auto text-slate-200 hover:text-white"
                data-analytics-id="business-suite-bottom-explore-cta"
              >
                Explore the Platform
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ZakeemBusinessSuitePage;
