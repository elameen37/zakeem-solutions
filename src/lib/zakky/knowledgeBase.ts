/**
 * Zakeem Solutions — Authoritative Website Knowledge Layer for ZakkyAI
 *
 * Dynamically pulls verified data from the repository's canonical registries
 * (ecosystem.ts, pricing.ts, trainingCourses.ts, services.ts, solutions.ts)
 * so ZakkyAI never drifts out of sync with published website content.
 */

import { ZAKEEM_APPLICATIONS } from "@/data/ecosystem";
import {
  BUSINESS_SUITE_PRICING_PLANS,
  STACK_MODULES,
  formatNaira,
} from "@/data/pricing";
import { AUTHORITATIVE_TRAINING_COURSES } from "@/data/trainingCourses";
import { SERVICES } from "@/data/services";
import { SOLUTIONS } from "@/data/solutions";
import { ZakkyActionLink } from "./types";

export type KnowledgeEntity =
  | "company"
  | "products"
  | "business-suite"
  | "business-suite-pricing"
  | "manufacturing"
  | "restaurant"
  | "fashion"
  | "realty-erp"
  | "it-training"
  | "software-dev"
  | "ai-automation"
  | "solutions"
  | "demo"
  | "contact";

export interface KnowledgeFact {
  id: string;
  entity: KnowledgeEntity;
  topic: string;
  keywords: string[];
  phrases: string[];
  summary: string;
  details: string;
  actions: ZakkyActionLink[];
}

function buildBusinessSuitePricingTable(): string {
  const rows = BUSINESS_SUITE_PRICING_PLANS.map((plan) => {
    const included = plan.entitlements
      .filter((e) => e.included)
      .map((e) => e.title)
      .join(", ");
    return `| **${plan.name}** | ${formatNaira(plan.monthlyPrice)} / mo | ${formatNaira(plan.annualPrice)} / yr | ${plan.limits.maxUsers}, ${plan.limits.maxWarehouses}, ${plan.limits.maxProducts}, ${plan.limits.monthlyInvoices} | ${included} |`;
  }).join("\n");

  return (
    "| Plan | Monthly (NGN) | Annual (NGN) | Resource Limits | Included Entitlements |\n" +
    "| :--- | :--- | :--- | :--- | :--- |\n" +
    rows
  );
}

function buildStandaloneModulesList(): string {
  return STACK_MODULES.filter((m) => m.category === "Business Suite" && m.monthlyPrice)
    .map(
      (m) =>
        `- **${m.name.replace("Business Suite: ", "")}:** ${formatNaira(m.monthlyPrice || 0)} / mo (${formatNaira((m.monthlyPrice || 0) * 12)} / yr) — ${m.tagline}`
    )
    .join("\n");
}

function buildTrainingCoursesList(): string {
  return AUTHORITATIVE_TRAINING_COURSES.map(
    (c) => `- **${c.title}** (*${c.level} — ${c.badge}*): ${c.summary}`
  ).join("\n");
}

function buildServicesList(): string {
  return SERVICES.map((s) => `- **${s.title}:** ${s.description || s.tagline}`).join("\n");
}

function buildProductsSummary(): string {
  return ZAKEEM_APPLICATIONS.slice(0, 6)
    .map((p) => `- **${p.name}** (*${p.status}*): ${p.tagline}`)
    .join("\n");
}

function buildSolutionsList(): string {
  return SOLUTIONS.slice(0, 8)
    .map((s) => `- **${s.title}:** ${s.description || s.tagline}`)
    .join("\n");
}

export const ZAKKY_KNOWLEDGE_BASE: KnowledgeFact[] = [
  {
    id: "about-zakeem",
    entity: "company",
    topic: "About Zakeem Solutions",
    keywords: [
      "about",
      "company",
      "zakeem solutions",
      "who are you",
      "what does zakeem do",
      "mission",
      "philosophy",
      "partnership",
      "work with",
    ],
    phrases: [
      "what does zakeem solutions do",
      "about zakeem",
      "who is zakeem",
      "how can i work with zakeem",
    ],
    summary:
      "**Zakeem Solutions** is an enterprise technology, software engineering, and digital transformation company serving businesses and institutions across Nigeria and globally (*Technology • Intelligence • Delivery*).",
    details:
      "We operate across three core areas:\n- **Proprietary Product Platforms:** Led by our flagship **Zakeem Business Suite** alongside **Zakeem Realty ERP**, **Zakeem Forecourt**, **Zakeem Smart Attendance**, **Zakeem Events Booking**, and **Zakeem Cortex AI**.\n- **Custom Engineering & Advisory Services:** Bespoke software development, web applications, AI & process automation, cloud infrastructure, cybersecurity, and CTO advisory.\n- **Zakeem IT Training Academy:** Structured Online and Onsite technology and AI certification programmes.\n\n**Offices:** Lagos (Victoria Island) and Abuja (Central Business District), Nigeria.",
    actions: [
      { label: "About Zakeem Solutions", href: "/about" },
      { label: "Explore Products", href: "/products" },
      { label: "Contact Our Team", href: "/contact" },
    ],
  },
  {
    id: "products-overview",
    entity: "products",
    topic: "Products & Platforms Overview",
    keywords: [
      "products",
      "platforms",
      "apps",
      "software",
      "portfolio",
      "ecosystem",
      "difference",
      "compare",
      "which platform",
      "suitable",
    ],
    phrases: [
      "what products does zakeem",
      "which platform is suitable",
      "difference between business suite and realty erp",
      "business suite vs realty erp",
    ],
    summary:
      "Zakeem Solutions offers a portfolio of enterprise software platforms led by **Zakeem Business Suite** (our primary flagship starter application for general commercial operations) and **Zakeem Realty ERP** (our specialized real estate platform).",
    details:
      `### Key Published Products\n${buildProductsSummary()}\n\n### Choosing Between Business Suite & Realty ERP\n- **Choose Zakeem Business Suite** if you run a retail, wholesale, distribution, manufacturing, restaurant, fashion/boutique, or multi-branch commercial business needing inventory, invoicing, POS, reporting, and ZakkyAI assistance (starting from **₦7,500 / mo**).\n- **Choose Zakeem Realty ERP** if you are a real estate developer, property manager, or land aggregator needing property sales, GIS plot subdivision, tenant lease accounting, and construction procurement (starting from **₦150,000 / mo**).`,
    actions: [
      { label: "Zakeem Business Suite", href: "/products/business-suite" },
      { label: "Zakeem Realty ERP", href: "/products/zakeem-realty-erp" },
      { label: "All Products", href: "/products" },
    ],
  },
  {
    id: "business-suite-overview",
    entity: "business-suite",
    topic: "Zakeem Business Suite",
    keywords: [
      "business suite",
      "zakeem business suite",
      "flagship",
      "inventory and invoice",
      "all-in-one",
      "business operations",
      "growing businesses",
      "sme",
    ],
    phrases: [
      "what is zakeem business suite",
      "what business operations can it manage",
      "is it suitable for growing businesses",
      "tell me about business suite",
    ],
    summary:
      "**Zakeem Business Suite** is Zakeem Solutions' primary flagship starter application — one unified platform to manage, operate, and grow your business.",
    details:
      "It brings together **13+ integrated business modules** in one NGN-first (optional USD) platform:\n1. **Inventory Management** (SKUs, stock movements, reorder alerts)\n2. **Sales, Invoicing & Point of Sale (POS)** (sales orders, fulfillments, customer directory, numbered invoices, retail POS & collections)\n3. **Warehouse & Operations** (multi-warehouse network, inter-warehouse transfers, stock counts, adjustments & FEFO batch/expiry control)\n4. **Purchase & Supply Chain** (purchase orders, goods receipts, supplier bills, operating expenses & supplier directory)\n5. **Manufacturing Management** (BOM versioning, work centres, production orders, QC, scrap, costing)\n6. **Restaurant Management** (menu catalog, dine-in/takeaway orders, kitchen stock)\n7. **Fashion Design & Tailoring Management** (client measurements, style/design options, fabric photo uploads, collection & tentative delivery dates)\n8. **Pharmacy & Dispensing Management** (FEFO expiry control, batch/lot traceability, prescription logs, pack-to-unit splits & counter POS)\n9. **Rentals & Asset Hire Management** (booking calendars, security deposits, check-out/return inspections & duration billing)\n10. **Salon, Barbershop, Spa & Beauty Studio Management** (appointment booking, walk-in queues, barber & stylist commissions, service menus & retail grooming/beauty POS)\n11. **Reports & Analytics** (valuation, sales, receivables, payables, CSV exports)\n12. **Multi-User, Organization & Role-Based Access (RBAC)**\n13. **ZakkyAI Business Intelligence & Assistance** (read-only natural language inventory/commercial analytics on Growth & Enterprise, with expanded forecasting on the roadmap)\n\nPlans start at **₦7,500 / mo** (Starter), **₦9,500 / mo** (Growth), and **₦11,000 / mo** (Enterprise).",
    actions: [
      { label: "Explore Business Suite", href: "/products/business-suite" },
      { label: "View NGN Plans", href: "/pricing" },
      { label: "Request a Demo", href: "/request-demo?product=business-suite" },
    ],
  },
  {
    id: "business-suite-inventory",
    entity: "business-suite",
    topic: "Inventory Management & Multi-Warehouse",
    keywords: [
      "inventory",
      "stock",
      "warehouse",
      "warehouses",
      "sku",
      "fefo",
      "batch",
      "expiry",
      "reorder",
      "transfer",
      "transfers",
    ],
    phrases: [
      "does it support inventory",
      "manage multiple warehouses",
      "multi-warehouse",
      "inventory across",
      "low stock",
      "fefo batch",
    ],
    summary:
      "Zakeem Business Suite provides structured **Inventory Management**, multi-warehouse stock control, and FEFO batch/expiry governance.",
    details:
      "- **Core Inventory (Starter — ₦7,500/mo):** Centralized SKU catalog (up to 500 SKUs, 1 warehouse, 5 users), stock-in/stock-out tracking, adjustments, and low-stock reorder alerts.\n- **Multi-Warehouse & FEFO (Growth — ₦9,500/mo):** Up to **5 warehouses**, **5,000 SKUs**, **25 users**, inter-warehouse stock transfers, and **FEFO Batch & Expiry Control** (lot tracking, expiry alerts, FEFO dispatch).\n- **High-Scale Distribution (Enterprise — ₦11,000/mo):** Up to **50 warehouses**, **100,000 SKUs**, **250 users**, plus API access and manufacturing.\n- **Standalone Option:** Core Inventory/POS (**₦7,500/mo**) + Multi-Warehouse, FEFO & Analytics Add-On (**₦3,500/mo**) — eligible for **20% bundle savings** in the Custom Plan Builder.",
    actions: [
      { label: "Business Suite Inventory", href: "/products/business-suite#module-inventory" },
      { label: "Compare Plans", href: "/pricing" },
      { label: "Customize Plan", href: "/pricing#stack-builder" },
    ],
  },
  {
    id: "business-suite-invoicing-pos",
    entity: "business-suite",
    topic: "Invoicing, Sales & Point of Sale (POS)",
    keywords: [
      "invoice",
      "invoicing",
      "pos",
      "point of sale",
      "sales",
      "receipt",
      "receipts",
      "cash register",
      "receivables",
      "vat",
      "tax",
      "payment",
      "templates",
    ],
    phrases: [
      "inventory and invoicing",
      "point of sale",
      "cash registers",
      "custom document templates",
      "track payments",
    ],
    summary:
      "Zakeem Business Suite connects **Point of Sale (POS)** counter checkout directly with professional **NGN-first Invoicing** and customer receivables tracking.",
    details:
      "- **Retail POS & Cash Registers:** Fast counter checkout, shift management, and branded retail receipts (included from Starter at **₦7,500/mo**).\n- **Professional Invoicing:** Numbered invoices with line items, discounts, configurable tax/VAT fields, and **Custom Document Templates**.\n- **Receivables & Payments:** Track paid, partially paid, unpaid, and overdue balances per customer.\n- **Monthly Invoice Limits:** 300 invoices/mo (Starter), 2,500/mo (Growth), and 50,000/mo (Enterprise).",
    actions: [
      { label: "Invoicing & POS Details", href: "/products/business-suite#module-invoicing-pos" },
      { label: "View Pricing", href: "/pricing" },
      { label: "Request a Demo", href: "/request-demo?product=business-suite" },
    ],
  },
  {
    id: "business-suite-manufacturing",
    entity: "manufacturing",
    topic: "Manufacturing & Production Management",
    keywords: [
      "manufacturing",
      "production",
      "bom",
      "bill of materials",
      "bills of materials",
      "work centre",
      "work center",
      "qc",
      "quality control",
      "scrap",
      "costing",
      "batch genealogy",
      "factory",
    ],
    phrases: [
      "manufacturing module",
      "bills of materials",
      "production orders",
      "quality control",
      "production costing",
      "manufacturing company",
    ],
    summary:
      "The **Manufacturing & Production** module in Zakeem Business Suite connects raw material inventory with production runs, quality control, and finished-goods stock.",
    details:
      "### Verified Capabilities\n- **BOM Versioning:** Manage structured bills of materials for raw materials and components.\n- **Work Centres & Production Orders:** Plan and track production batches from raw inputs to finished goods.\n- **Quality Control (QC), Scrap & Costing:** Track inspection outcomes, material scrap, production costing, and batch genealogy.\n\n### Availability & Pricing\n- Included in **Zakeem Business Suite Enterprise** (**₦11,000 / mo** or **₦132,000 / yr**).\n- Also available as a **Standalone Module** at **₦4,500 / mo** (**₦54,000 / yr**) via the Custom Plan Builder.\n- For bespoke factory ERP integrations beyond standard modules, our **Custom Software Engineering** team can scope tailored extensions.",
    actions: [
      { label: "Manufacturing Module", href: "/products/business-suite#module-manufacturing" },
      { label: "Enterprise & Standalone Pricing", href: "/pricing" },
      { label: "Request Manufacturing Demo", href: "/request-demo?product=business-suite&tier=enterprise" },
    ],
  },
  {
    id: "business-suite-restaurant",
    entity: "restaurant",
    topic: "Restaurant Management",
    keywords: [
      "restaurant",
      "restaurants",
      "food",
      "kitchen",
      "menu",
      "cafe",
      "bakery",
      "dine-in",
      "takeaway",
      "hospitality",
      "orders",
    ],
    phrases: [
      "restaurant management",
      "restaurant inventory",
      "restaurant sales",
      "restaurants manage orders",
      "food service",
    ],
    summary:
      "Zakeem Business Suite includes a dedicated **Restaurant Management** module designed for restaurants, cafes, bakeries, and quick-service food operators.",
    details:
      "### Capabilities\n- **Menu Catalog:** Organize menu categories, pricing, modifiers, and item availability.\n- **Order & Counter Operations:** Capture dine-in, takeaway, and counter orders with fast receipt generation.\n- **Kitchen & Ingredient Stock Awareness:** Connect food-service sales with underlying ingredient/supply inventory.\n- **Shift Sales Summaries:** Track daily shift totals and top-selling menu items.\n\n### Pricing Options\n- Available inside **Zakeem Business Suite** plans (Starter from **₦7,500/mo**, Growth **₦9,500/mo**, Enterprise **₦11,000/mo**), or as a **Standalone Restaurant Module** at **₦4,000 / mo** (**₦48,000 / yr**) in the Custom Plan Builder.",
    actions: [
      { label: "Restaurant Module", href: "/products/business-suite#module-restaurant" },
      { label: "View Pricing", href: "/pricing" },
      { label: "Request a Demo", href: "/request-demo?product=business-suite" },
    ],
  },
  {
    id: "business-suite-fashion",
    entity: "fashion",
    topic: "Fashion Design & Tailoring Operations",
    keywords: [
      "fashion",
      "tailor",
      "tailoring",
      "fashion design",
      "atelier",
      "measurement",
      "measurements",
      "fabric",
      "fabric photo",
      "style",
      "collection date",
      "delivery date",
      "fitting",
      "boutique",
      "clothing",
      "apparel",
      "garment",
    ],
    phrases: [
      "fashion business",
      "fashion design",
      "tailoring business",
      "take measurement",
      "client measurements",
      "upload fabric photo",
      "collection date",
      "tentative delivery date",
    ],
    summary:
      "Zakeem Business Suite includes a dedicated **Fashion Design & Tailoring** module built for bespoke tailors, fashion houses, and design ateliers.",
    details:
      "### Capabilities\n- **Client Measurement Profiles:** Store full body measurements and fit notes per customer for fast repeat orders and alterations.\n- **Style Selection & Design Options:** Record garment style, cut, neckline, sleeve, embroidery, lining, and finishing preferences.\n- **Fabric & Reference Photo Uploads:** Attach fabric swatches and style inspiration photos directly to each tailoring job card.\n- **Collection, Fitting & Delivery Scheduling:** Track drop-off/collection dates, fitting checkpoints, tentative delivery dates, and deposit/balance invoices.\n\n### Recommended Plan\n- Single-studio tailors can start on **Starter (₦7,500/mo)** or add the **Standalone Fashion Design & Tailoring Module (₦4,000/mo)**; multi-branch fashion houses benefit from **Growth (₦9,500/mo, up to 5 locations)**.",
    actions: [
      { label: "Fashion & Tailoring Module", href: "/products/business-suite#module-fashion" },
      { label: "Compare NGN Plans", href: "/pricing" },
      { label: "Request Fashion Demo", href: "/request-demo?product=business-suite" },
    ],
  },
  {
    id: "business-suite-reporting-org",
    entity: "business-suite",
    topic: "Reporting, Analytics & Organization / RBAC",
    keywords: [
      "reporting",
      "analytics",
      "reports",
      "csv",
      "export",
      "rbac",
      "role-based",
      "roles",
      "permissions",
      "multi-user",
      "branch",
      "branches",
      "organization",
      "organisation",
      "team management",
    ],
    phrases: [
      "role-based access",
      "branch management",
      "advanced analytics",
      "multi-user",
      "team management",
    ],
    summary:
      "Zakeem Business Suite combines **Operational Reporting & Analytics** with **Organization, Branch, Multi-User, and Role-Based Access Control (RBAC)**.",
    details:
      "- **Business Reporting & Analytics:** Sales summaries by period/branch/category, inventory valuation, outstanding receivables, low-stock alerts, and **Advanced Analytics & CSV Exports** (included in Growth & Enterprise).\n- **Multi-User & Branch Hierarchy:** Organize head offices, warehouses, and outlets with role boundaries for owners, managers, cashiers, and storekeepers.\n- **User Limits:** 5 users / 1 warehouse (Starter), 25 users / 5 warehouses (Growth), 250 users / 50 warehouses (Enterprise).",
    actions: [
      { label: "Reporting & RBAC Modules", href: "/products/business-suite#module-reporting" },
      { label: "View Plan Limits", href: "/pricing" },
    ],
  },
  {
    id: "business-suite-zakkyai",
    entity: "ai-automation",
    topic: "ZakkyAI inside Business Suite",
    keywords: [
      "zakkyai",
      "zakky ai",
      "assistant",
      "business intelligence",
      "natural language",
      "forecasting",
    ],
    phrases: [
      "zakkyai in business suite",
      "zakkyai work inside business suite",
      "zakkyai business intelligence",
    ],
    summary:
      "Inside Zakeem Business Suite, **ZakkyAI Assistant** provides **read-only natural language inventory and commercial analytics** scoped strictly to your organisation's permissions.",
    details:
      "- **Current Scope (Growth & Enterprise plans, or ₦3,000/mo standalone add-on with API):** Ask natural-language questions about your inventory and commercial performance without manually building spreadsheets.\n- **Planned Roadmap:** Deeper demand forecasting, automated reorder intelligence, and anomaly detection are clearly marked as forthcoming roadmap capabilities.\n- **Note:** The public website ZakkyAI assistant you are speaking with right now is separate from Business Suite's private tenant-scoped ZakkyAI.",
    actions: [
      { label: "ZakkyAI Module Details", href: "/products/business-suite#module-zakkyai" },
      { label: "View Growth & Enterprise Plans", href: "/pricing" },
    ],
  },
  {
    id: "business-suite-pricing",
    entity: "business-suite-pricing",
    topic: "Zakeem Business Suite Pricing & Plans",
    keywords: [
      "price",
      "pricing",
      "cost",
      "how much",
      "plans",
      "subscription",
      "starter",
      "growth",
      "enterprise",
      "monthly",
      "annual",
      "billing",
      "ngn",
      "naira",
    ],
    phrases: [
      "business suite subscription plans",
      "included in the growth plan",
      "included in starter",
      "included in enterprise",
      "monthly and annual billing",
      "how much does business suite cost",
    ],
    summary:
      "Zakeem Business Suite has three published NGN subscription tiers (**Starter**, **Growth**, and **Enterprise**) with transparent Monthly and Annual billing:",
    details:
      `${buildBusinessSuitePricingTable()}\n\n### Monthly vs. Annual Billing\n- **Business Suite Plans:** Annual billing equals 12× the published monthly rate (₦90,000 / ₦114,000 / ₦132,000 per year) for predictable annual budgeting.\n- **Custom Stack Builder & Realty ERP:** Combining 2+ priced standalone modules in **Build Your Custom Stack** unlocks a **20% bundle discount**, plus **20% annual pre-payment savings** on annual billing.`,
    actions: [
      { label: "Compare Plans on /pricing", href: "/pricing" },
      { label: "Customize Your Plan", href: "/pricing#stack-builder" },
      { label: "Request a Demo", href: "/request-demo?product=business-suite" },
    ],
  },
  {
    id: "standalone-custom-pricing",
    entity: "business-suite-pricing",
    topic: "Standalone Module Pricing & Custom Plan Builder",
    keywords: [
      "standalone",
      "customise",
      "customize",
      "custom plan",
      "stack builder",
      "add-on",
      "addon",
      "individual module",
      "bundle discount",
    ],
    phrases: [
      "customise my business platform",
      "customize my business platform",
      "standalone modules",
      "standalone prices",
      "build your stack",
    ],
    summary:
      "You can activate individual **Zakeem Business Suite standalone modules** or mix-and-match them in the **Custom Plan Builder** (`#stack-builder`) on `/pricing`.",
    details:
      `### Published Standalone Module Prices\n${buildStandaloneModulesList()}\n\n### Automatic Stack Savings\n- Select **2 or more priced modules** in the Custom Plan Builder to unlock a **20% multi-module bundle discount**.\n- Switch to **Annual Billing** in the Stack Builder for an additional **20% annual pre-payment discount**.\n- For businesses needing 3+ modules, the **Growth (₦9,500/mo)** or **Enterprise (₦11,000/mo)** all-in-one plans typically deliver the highest value.`,
    actions: [
      { label: "Open Custom Plan Builder", href: "/pricing#stack-builder" },
      { label: "View Full Pricing Page", href: "/pricing" },
      { label: "Request Custom Quote", href: "/contact?type=custom-stack" },
    ],
  },
  {
    id: "realty-erp",
    entity: "realty-erp",
    topic: "Zakeem Realty ERP",
    keywords: [
      "realty",
      "realty erp",
      "real estate",
      "property",
      "tenant",
      "land",
      "plot",
      "subdivision",
      "lease",
      "gis",
    ],
    phrases: [
      "what is zakeem realty erp",
      "realty erp cost",
      "real estate platform",
    ],
    summary:
      "**Zakeem Realty ERP (v2.4 Enterprise)** is our specialized multi-tenant platform engineered for real estate developers, property managers, and land aggregators.",
    details:
      "### Core Capabilities\n- Property Sales & Direct Payment Workflows\n- Dynamic GIS Land Subdivision & Plot Allocation\n- Enterprise Tenant & Lease Accounting\n- Integrated Zakky AI Predictive Valuation Engine\n- Vendor Procurement & Construction Milestone Tracking\n\n### Published NGN Subscription Tiers\n- **Growth Enterprise (Starter):** From **₦150,000 / mo** (up to 10 users; 20% discount on annual billing)\n- **Business Scale:** From **₦350,000 / mo** (up to 25 users, multi-entity & GIS)\n- **Enterprise Sovereign:** Custom annual agreement (unlimited users, private VPC / air-gapped hosting)",
    actions: [
      { label: "Explore Realty ERP", href: "/products/zakeem-realty-erp" },
      { label: "View Realty ERP Pricing", href: "/pricing" },
      { label: "Request Realty ERP Demo", href: "/request-demo?product=zakeem-realty-erp" },
    ],
  },
  {
    id: "it-training-overview",
    entity: "it-training",
    topic: "Zakeem IT Training Academy",
    keywords: [
      "training",
      "it training",
      "courses",
      "course",
      "programmes",
      "programs",
      "academy",
      "online",
      "onsite",
      "certificate",
      "certification",
      "digital literacy",
      "futurereadyai",
    ],
    phrases: [
      "which training programmes are available",
      "offer online training",
      "offer onsite training",
      "online and onsite",
      "training courses",
    ],
    summary:
      "**Zakeem IT Training Academy** offers structured, certificate-awarding technology and AI programmes available in both **Online** and **Onsite** delivery modes.",
    details:
      `### Available Training Programmes (${AUTHORITATIVE_TRAINING_COURSES.length} Authoritative Tracks)\n${buildTrainingCoursesList()}\n\n### Delivery Modes & Format\n- **Delivery Options:** Choose **Online** (live instructor-led cohorts) or **Onsite** during registration. (Onsite cohort venue/schedule arrangements are confirmed by the Admissions Desk upon review — we do not fabricate unscheduled dates.)\n- **Fees:** Specific cohort fees are shared by the Admissions Desk upon application review or enquiry; please contact admissions if you need a corporate/individual fee schedule.`,
    actions: [
      { label: "Explore IT Training Courses", href: "/it-training" },
      { label: "Apply for Training", href: "/training" },
      { label: "Check Application Status", href: "/training/status" },
    ],
  },
  {
    id: "course-wordpress-ai",
    entity: "it-training",
    topic: "Web Development Using WordPress and AI",
    keywords: [
      "wordpress",
      "wordpress and ai",
      "cms",
      "woocommerce",
      "elementor",
      "build websites",
    ],
    phrases: [
      "web development using wordpress and ai",
      "wordpress training",
      "wordpress course",
    ],
    summary:
      "**Web Development Using WordPress and AI** is an official Zakeem IT Training Academy programme focused on building modern business websites, e-commerce stores, and client portals rapidly with WordPress and AI tooling.",
    details:
      "### What You Learn\n- WordPress architecture, theme customization, and responsive page-building workflows\n- AI-assisted copywriting, visual asset creation, SEO optimization, and workflow automation\n- Security hardening, performance tuning, backups, and live production deployment\n- Available in **Online** and **Onsite** modes with Certificate of Completion upon finishing programme requirements.",
    actions: [
      { label: "View Full Course Curriculum", href: "/it-training" },
      { label: "Apply for WordPress & AI", href: "/training" },
    ],
  },
  {
    id: "course-data-analysis",
    entity: "it-training",
    topic: "Data Analysis Training Programme",
    keywords: [
      "data analysis",
      "data analytics",
      "excel",
      "sql",
      "power bi",
      "python data",
      "dashboards",
    ],
    phrases: [
      "data analysis training",
      "data analysis programme",
      "register for data analysis",
      "data analysis course",
    ],
    summary:
      "**Data Analysis** is an official Zakeem IT Training Academy programme teaching practical business data cleaning, analysis, visualization, and executive decision reporting.",
    details:
      "### What You Learn\n- Data cleaning, spreadsheet modeling, and structured analytical workflows\n- Business intelligence dashboards, KPI reporting, and actionable insight communication\n- AI-assisted data exploration and productivity techniques\n\n### How to Register\nApply online at `/training` (available in **Online** and **Onsite** modes). You will provide your contact details, **Mobile Number**, preferred **Training Mode**, course selection (**Data Analysis**), and a **Passport Photograph** (JPEG, PNG, or WebP).",
    actions: [
      { label: "Apply for Data Analysis", href: "/training" },
      { label: "View All Training Courses", href: "/it-training" },
      { label: "Check Application Status", href: "/training/status" },
    ],
  },
  {
    id: "training-admissions-student-id",
    entity: "it-training",
    topic: "Training Registration, Admissions & Student ID",
    keywords: [
      "apply",
      "register",
      "registration",
      "admission",
      "admissions",
      "status",
      "student id",
      "passport",
      "id card",
      "mobile number",
      "fully admitted",
      "application status",
    ],
    phrases: [
      "how do i apply",
      "check my application status",
      "student id",
      "what do i need to register",
      "admission status",
    ],
    summary:
      "You can apply for Zakeem IT Training online at `/training` (or print/download the official PDF application form) and track your progress anytime at `/training/status`.",
    details:
      "### Registration Requirements\n- Applicant type (**Individual** or **Organization** cohort)\n- Full name, email address, and **Mobile Number** (Nigeria `+234` default + international numbers supported)\n- Selected course and preferred **Training Mode** (**Online** or **Onsite**)\n- **Passport Photograph** upload (JPEG, PNG, or WebP — stored privately for authorized admissions review only)\n\n### Admissions Lifecycle & Student ID\n1. **Submitted → In Review → Confirmed → Fully Admitted**\n2. Submitting an application does **not** automatically mean you are admitted; applications are reviewed by the Zakeem Admissions Desk.\n3. **Student ID (`ZIT-YYYY-00001`):** Generated by authorized administrators **only** once an applicant reaches the **Fully Admitted** stage. Student ID cards are valid for **1 calendar year** from the issue date.\n4. **Status Lookup:** Use your Application Reference (`ZIT-...`) and registered email at `/training/status`.",
    actions: [
      { label: "Open Training Application", href: "/training" },
      { label: "Check Application Status", href: "/training/status" },
      { label: "Explore Courses", href: "/it-training" },
    ],
  },
  {
    id: "software-development",
    entity: "software-dev",
    topic: "Custom Software, Web Development & Process Automation",
    keywords: [
      "software development",
      "custom software",
      "custom application",
      "custom erp",
      "website",
      "web development",
      "build a website",
      "automate",
      "process automation",
      "engineering services",
      "cloud",
      "cybersecurity",
      "consulting",
      "devops",
    ],
    phrases: [
      "build a custom",
      "develop a website",
      "automate an existing business process",
      "engineering services",
      "custom business application",
    ],
    summary:
      "Yes — Zakeem Solutions delivers end-to-end **Custom Software Engineering**, **Web Development**, **Business Process Automation**, **Cloud Infrastructure**, **Cybersecurity**, and **Technology Consulting**.",
    details:
      `### Published Engineering & Advisory Services\n${buildServicesList()}\n\n### Engagement Models\n- **Architectural Forensic Audit:** Starting from **₦2,000,000**\n- **Dedicated Engineering Pod:** Starting from **₦3,000,000 / month**\n- **Turnkey Enterprise Modernization & Custom Builds:** Scoped to your exact requirements.\n\n*Need both a corporate website and an inventory/invoicing platform? We can pair **Zakeem Business Suite** with a bespoke web application engineered by our software team.*`,
    actions: [
      { label: "Software Engineering", href: "/services/software-development" },
      { label: "All Services", href: "/services" },
      { label: "Discuss Your Project", href: "/contact" },
    ],
  },
  {
    id: "ai-automation",
    entity: "ai-automation",
    topic: "AI & Automation Solutions",
    keywords: [
      "ai",
      "artificial intelligence",
      "automation",
      "cortex",
      "cortex ai",
      "rag",
      "llm",
      "machine learning",
      "agent",
      "agents",
      "document intelligence",
    ],
    phrases: [
      "ai solutions",
      "improve business operations",
      "customised ai solution",
      "customized ai solution",
      "ai and automation",
    ],
    summary:
      "Zakeem Solutions builds practical **Enterprise AI & Automation** systems — from **Zakeem Cortex AI** (Private Beta) to bespoke RAG pipelines, workflow agents, and process automation.",
    details:
      "### AI Capabilities\n- **AI & Automation Services:** Fine-tuned enterprise models, retrieval-augmented generation (RAG) over internal documents, and workflow automation.\n- **Zakeem Cortex AI (Private Beta):** Document cognition, multi-modal OCR, and exception triage for high-volume institutional workflows.\n- **ZakkyAI in Business Suite:** Read-only natural-language inventory and commercial analytics included in Growth & Enterprise plans.\n\nWe scope custom AI systems with strict data privacy and role-based access boundaries.",
    actions: [
      { label: "AI & Automation Services", href: "/services/ai-automation" },
      { label: "Request AI Consultation", href: "/request-demo?product=cortex-ai" },
      { label: "Contact Engineering", href: "/contact" },
    ],
  },
  {
    id: "enterprise-solutions",
    entity: "solutions",
    topic: "Enterprise & Industry Solutions",
    keywords: [
      "solutions",
      "industries",
      "industry",
      "sectors",
      "government",
      "public sector",
      "e-legal",
      "legal",
      "justice",
      "banking",
      "finance",
      "healthcare",
      "energy",
      "agriculture",
    ],
    phrases: [
      "what industries does zakeem",
      "e-legal",
      "public sector",
      "enterprise solutions",
    ],
    summary:
      "Zakeem Solutions delivers tailored digital transformation frameworks across **11 core industry sectors**, including Enterprise Systems, Real Estate, Public Sector/Government, e-Legal & Justice, Finance, Healthcare, Energy, and Agriculture.",
    details:
      `### Key Industry Solutions\n${buildSolutionsList()}\n\nAll enterprise deployments support strict security governance, Nigerian Naira (NGN) commercial structures, and cloud, private VPC, or sovereign on-premise hosting.`,
    actions: [
      { label: "Explore All Solutions", href: "/solutions" },
      { label: "View Industries", href: "/industries" },
      { label: "e-Legal & Justice", href: "/solutions/e-legal" },
    ],
  },
  {
    id: "request-demo",
    entity: "demo",
    topic: "Request a Demo & Technical Walkthrough",
    keywords: [
      "demo",
      "walkthrough",
      "book",
      "schedule",
      "appointment",
      "consultation",
      "live demonstration",
    ],
    phrases: [
      "request a demo",
      "schedule a walkthrough",
      "book a demo",
      "what happens during a technical walkthrough",
    ],
    summary:
      "You can book a confidential **Technical Walkthrough / Product Demo** directly at `/request-demo` with real-time West Africa Time (WAT) slot availability.",
    details:
      "### What to Expect\n- Select your primary interest (**Zakeem Business Suite**, **Zakeem Realty ERP**, **Cortex AI**, or custom engineering).\n- Pick an available date and time slot (double-booking protected).\n- Meet with a Lead Solutions Architect for a tailored demonstration, architecture/security review, and deployment scoping.\n\n*Note: I cannot submit the booking form on your behalf — please use the button below to choose your preferred slot.*",
    actions: [
      { label: "Schedule Business Suite Demo", href: "/request-demo?product=business-suite" },
      { label: "Open Demo Scheduler", href: "/request-demo" },
    ],
  },
  {
    id: "contact-feedback-careers",
    entity: "contact",
    topic: "Contact, Support, Feedback & Careers",
    keywords: [
      "contact",
      "email",
      "phone",
      "call",
      "office",
      "offices",
      "lagos",
      "abuja",
      "address",
      "support",
      "feedback",
      "careers",
      "jobs",
      "hiring",
      "openings",
      "fellowship",
    ],
    phrases: [
      "how can i contact",
      "submit website feedback",
      "open career roles",
      "offices located",
      "phone number",
    ],
    summary:
      "You can reach Zakeem Solutions via our online Contact desk (`/contact`), the floating **Feedback** widget on the right edge of the website, email, or phone.",
    details:
      "### Direct Contact Channels\n- **Email:** `info@zakeemsolutions.com` (General & Feedback) • `sales@zakeemsolutions.com` (Commercial) • `support@zakeemsolutions.com` (Support) • `admissions@zakeemsolutions.com` (IT Training)\n- **Phone:** `+234 806 3291 667`\n- **Offices:** Lagos (Victoria Island) and Abuja (Central Business District), Nigeria.\n- **Website Feedback:** Click the **Feedback** tab on the right edge of any page to send categorised feedback directly to `info@zakeemsolutions.com` with an automatic acknowledgement.\n- **Careers:** Explore current engineering, architecture, and fellowship openings on `/careers`.",
    actions: [
      { label: "Contact Zakeem Solutions", href: "/contact" },
      { label: "Support Center", href: "/support" },
      { label: "Browse Careers", href: "/careers" },
    ],
  },
];
