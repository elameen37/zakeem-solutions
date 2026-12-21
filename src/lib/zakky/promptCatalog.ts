/**
 * Zakeem Solutions — ZakkyAI Structured Guided Prompt Catalogue
 *
 * 14 organised topic categories with verified natural-language starter questions
 * covering the full Zakeem Solutions website.
 */

export interface ZakkyPromptCategory {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  prompts: string[];
}

export const ZAKKY_INTRO_PROMPTS: string[] = [
  "What is Zakeem Business Suite?",
  "What are the Business Suite subscription plans?",
  "Which IT Training programmes are available?",
  "Can Zakeem Solutions build a custom application?",
];

export const ZAKKY_PROMPT_CATEGORIES: ZakkyPromptCategory[] = [
  {
    id: "about-zakeem",
    label: "About Zakeem",
    shortLabel: "About",
    description: "Company overview, mission, offices, and partnerships.",
    prompts: [
      "What does Zakeem Solutions do?",
      "What industries does Zakeem Solutions serve?",
      "Where are Zakeem Solutions offices located?",
      "How can I work with Zakeem Solutions?",
    ],
  },
  {
    id: "products-platforms",
    label: "Products & Platforms",
    shortLabel: "Products",
    description: "Overview of Zakeem's software ecosystem and choosing a platform.",
    prompts: [
      "What products does Zakeem Solutions offer?",
      "Which platform is suitable for my business?",
      "What is the difference between Business Suite and Realty ERP?",
    ],
  },
  {
    id: "business-suite",
    label: "Zakeem Business Suite",
    shortLabel: "Business Suite",
    description: "Flagship all-in-one platform for inventory, invoicing, POS & multi-branch ops.",
    prompts: [
      "What is Zakeem Business Suite?",
      "What business operations can it manage?",
      "Does it support inventory and invoicing?",
      "Can it manage multiple warehouses?",
      "Is it suitable for growing businesses?",
    ],
  },
  {
    id: "pricing-plans",
    label: "Pricing & Plans",
    shortLabel: "Pricing",
    description: "Published NGN tiers, monthly/annual billing, standalone modules & custom stacks.",
    prompts: [
      "What are the Business Suite subscription plans?",
      "What is included in the Growth plan?",
      "What is the difference between monthly and annual billing?",
      "Can I customise my business platform with standalone modules?",
      "What does Zakeem Realty ERP cost?",
    ],
  },
  {
    id: "manufacturing",
    label: "Manufacturing",
    shortLabel: "Manufacturing",
    description: "BOM versioning, work centres, production orders, QC, scrap & costing.",
    prompts: [
      "How does the manufacturing module work?",
      "Can I manage bills of materials and production orders?",
      "Does it support quality control and production costing?",
    ],
  },
  {
    id: "restaurant-management",
    label: "Restaurant Management",
    shortLabel: "Restaurants",
    description: "Menu catalogs, dine-in/takeaway orders, kitchen stock & shift sales.",
    prompts: [
      "How can restaurants manage orders and operations?",
      "Does the platform support restaurant inventory?",
      "Can it help manage restaurant sales?",
    ],
  },
  {
    id: "fashion-boutique",
    label: "Fashion & Boutique",
    shortLabel: "Fashion",
    description: "Client measurements, style & design options, fabric photo uploads, fittings & delivery dates.",
    prompts: [
      "How does the fashion design and tailoring module work?",
      "Can clients record measurements and upload fabric photos?",
      "Can I track collection dates, fittings, and tentative delivery dates?",
    ],
  },
  {
    id: "software-development",
    label: "Software Development",
    shortLabel: "Software Dev",
    description: "Custom web/enterprise apps, cloud infrastructure, and process automation.",
    prompts: [
      "Can Zakeem Solutions build a custom business application?",
      "Can you develop a website for my business?",
      "Can you automate an existing business process?",
    ],
  },
  {
    id: "it-training",
    label: "IT Training",
    shortLabel: "IT Training",
    description: "Zakeem IT Training Academy courses, delivery modes, and schedules.",
    prompts: [
      "Which training programmes are available?",
      "Tell me about Web Development Using WordPress and AI.",
      "Tell me about the Data Analysis training programme.",
      "Do you offer online and onsite training?",
    ],
  },
  {
    id: "courses-admissions",
    label: "Courses & Admissions",
    shortLabel: "Admissions",
    description: "Registration fields, admissions lifecycle, Student IDs & status lookup.",
    prompts: [
      "How do I apply for IT training?",
      "How can I check my training application status?",
      "How does Student ID generation work for admitted students?",
    ],
  },
  {
    id: "ai-automation",
    label: "AI & Automation",
    shortLabel: "AI & Auto",
    description: "ZakkyAI, Cortex AI document cognition, RAG pipelines & enterprise agents.",
    prompts: [
      "What AI solutions does Zakeem Solutions provide?",
      "How does ZakkyAI work inside Business Suite?",
      "Can you build a customised AI solution?",
    ],
  },
  {
    id: "enterprise-solutions",
    label: "Enterprise Solutions",
    shortLabel: "Solutions",
    description: "Sector frameworks including Real Estate, Government, e-Legal & Finance.",
    prompts: [
      "What is Zakeem Realty ERP?",
      "Tell me about e-Legal and Justice Systems.",
      "What public sector and enterprise solutions do you deliver?",
    ],
  },
  {
    id: "request-demo",
    label: "Request a Demo",
    shortLabel: "Demo",
    description: "Executive walkthrough scheduling and platform demonstrations.",
    prompts: [
      "How do I request a product demo?",
      "Can I schedule a walkthrough for Zakeem Business Suite?",
      "What happens during a technical walkthrough?",
    ],
  },
  {
    id: "contact-support",
    label: "Contact & Support",
    shortLabel: "Contact",
    description: "Direct contact channels, feedback, careers, and client support.",
    prompts: [
      "How can I contact Zakeem Solutions?",
      "How do I submit website feedback?",
      "Are there open career roles at Zakeem Solutions?",
    ],
  },
];
