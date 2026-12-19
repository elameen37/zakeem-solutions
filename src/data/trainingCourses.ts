/**
 * Zakeem Solutions — Authoritative IT Training Course Catalogue
 *
 * Single source of truth consumed by:
 * - Public IT Training page (src/pages/ITTrainingPage.tsx)
 * - Public Training Application Form (src/pages/TrainingPage.tsx)
 * - Printable / Downloadable PDF Application Form (src/pages/TrainingPage.tsx)
 * - Admin Training Admissions Desk (src/pages/admin/AdminTrainingPage.tsx)
 * - Validation & Type Definitions (src/types/training.ts, src/lib/trainingValidation.ts)
 * - Global Search Registry (src/lib/searchRegistry.ts)
 */

export type TrainingCourseCategory = "foundation" | "ai" | "web" | "data" | "dual" | "custom";
export type TrainingCourseLevel = "Beginner" | "Intermediate" | "Advanced" | "Executive";
export type TrainingCourseIconName =
  | "Laptop"
  | "Bot"
  | "Code2"
  | "Globe"
  | "BarChart3"
  | "Layers"
  | "Sparkles"
  | "Building2";

export interface AuthoritativeTrainingCourse {
  id: string;
  title: string;
  shortTag: string;
  badge: string;
  category: TrainingCourseCategory;
  level: TrainingCourseLevel;
  iconName: TrainingCourseIconName;
  summary: string;
  description: string;
  targetAudience: string;
  modules: string[];
  outcomes: string[];
}

export const AUTHORITATIVE_TRAINING_COURSES: readonly AuthoritativeTrainingCourse[] = [
  {
    id: "digital-literacy",
    title: "Digital Literacy + AI",
    shortTag: "Foundational + AI",
    badge: "Foundational",
    category: "foundation",
    level: "Beginner",
    iconName: "Laptop",
    summary:
      "Essential computer fluency, cloud collaboration, cybersecurity hygiene, and everyday AI productivity tools for modern digital workplaces.",
    description:
      "Designed for individuals, corporate administrative teams, and career starters looking to build solid digital workplace mastery enhanced with practical AI skills. Learn computer operating systems, enterprise cloud suites, secure internet navigation, professional communication, and everyday AI assistants.",
    targetAudience:
      "Working professionals, career changers, administrative personnel, and students transitioning to modern AI-enabled digital roles.",
    modules: [
      "Computer Architecture & Operating Systems (Windows / macOS / Linux)",
      "Cloud Productivity Suites (Google Workspace, Microsoft 365, Cloud Drives)",
      "Enterprise Communication & Collaboration (Slack, Teams, Professional Email Etiquette)",
      "Internet Security Hygiene, Phishing Defense & Data Privacy Principles",
      "Spreadsheet Fundamentals, Data Organization & Digital Filing Structures",
      "Practical AI for Everyday Work: Safe Prompting, Document Drafting & AI Research Assistants",
    ],
    outcomes: [
      "Confident day-to-day computer operations in modern corporate environments",
      "Seamless mastery of cloud document collaboration and file sharing",
      "Practical use of AI assistants to draft documents, summarize information, and work faster",
      "Strong foundational defense against phishing, online security risks, and unsafe AI usage",
      "Eligibility for professional administrative and entry tech positions",
    ],
  },
  {
    id: "futureready-ai",
    title: "FutureReadyAI",
    shortTag: "Prompting & Automation",
    badge: "Most Popular",
    category: "ai",
    level: "Intermediate",
    iconName: "Bot",
    summary:
      "Master generative AI, advanced prompt engineering, and intelligent workplace workflow automation.",
    description:
      "An intensive, practical deep-dive into state-of-the-art generative artificial intelligence. Learn how to leverage cutting-edge foundation models to accelerate research, writing, data analysis, and business operations.",
    targetAudience:
      "Knowledge workers, executives, managers, engineers, marketers, and researchers who want to master practical AI tooling.",
    modules: [
      "Foundations of Large Language Models (LLMs) & Generative AI Systems",
      "Advanced Prompt Engineering Methodologies (CoT, ReAct, Role-Based, Few-Shot)",
      "Frontline AI Tooling: ChatGPT, Claude, Gemini, Perplexity & Visual Generators",
      "AI for Business Operations, Report Generation & Executive Decision Support",
      "Building Automated Workflows with AI Integrations & No-Code Connectors",
      "Ethical AI Governance, Data Security & Corporate Compliance",
    ],
    outcomes: [
      "Ability to engineer high-precision prompts for complex analytical tasks",
      "Automate repetitive daily workflows using integrated AI tools",
      "Significant productivity gains in research, content, and strategy",
      "Practical understanding of AI data governance and enterprise safety",
    ],
  },
  {
    id: "web-dev-ai",
    title: "Web Development using AI",
    shortTag: "Full-Stack",
    badge: "High Impact",
    category: "web",
    level: "Intermediate",
    iconName: "Code2",
    summary:
      "Build, debug, and deploy modern full-stack web applications accelerated by cutting-edge AI coding agents.",
    description:
      "Learn modern full-stack web development through an AI-augmented lens. You will build modern web apps using HTML5, modern JavaScript/TypeScript, React, Tailwind CSS, and RESTful APIs, while mastering AI coding companions to write cleaner code faster.",
    targetAudience:
      "Aspiring developers, technical product managers, designers, and builders who want to launch web applications.",
    modules: [
      "Modern Web Foundations: Semantic HTML5, Responsive CSS3 & Modern JavaScript (ES6+)",
      "Component-Driven UI Architecture with React & Tailwind CSS",
      "TypeScript Essentials for Scalable Enterprise Applications",
      "Backend Integration: Consuming RESTful APIs, JSON Data & Async State",
      "AI-Assisted Development: Prompt-Driven Coding, Copilot, Cursor & Code Refactoring",
      "Deployment Pipelines: Git, GitHub, Vercel & Production Cloud Hosting",
    ],
    outcomes: [
      "Build responsive, interactive single-page web applications from scratch",
      "Leverage AI coding companions to accelerate development velocity",
      "Deploy live production web applications with custom domains and cloud CI/CD",
      "Portfolio of functional projects to showcase to employers or clients",
    ],
  },
  {
    id: "web-dev-wordpress-ai",
    title: "Web Development Using WordPress and AI",
    shortTag: "WordPress & AI",
    badge: "New Track",
    category: "web",
    level: "Beginner",
    iconName: "Globe",
    summary:
      "Design, build, secure, and launch professional business websites and e-commerce stores using WordPress accelerated with AI tools.",
    description:
      "A practical, project-driven programme covering end-to-end WordPress website engineering enhanced with modern AI workflows. Learn site architecture, responsive theme customization, WooCommerce, SEO, security hardening, and AI-assisted content and layout generation.",
    targetAudience:
      "Entrepreneurs, web designers, digital marketers, SME owners, freelancers, and corporate communications teams.",
    modules: [
      "WordPress Architecture, Domain Management, Hosting & Local-to-Live Workflows",
      "Modern Block Editor (Gutenberg), Elementor & Responsive Layout Design",
      "AI-Assisted Copywriting, Visual Asset Creation & Sitemap Generation",
      "Business Websites, Landing Pages & WooCommerce Store Setup",
      "Technical SEO, Core Web Vitals Optimization & Performance Caching",
      "WordPress Security Hardening, Automated Backups & Maintenance Governance",
    ],
    outcomes: [
      "Build and launch complete corporate and e-commerce WordPress sites",
      "Use AI workflows to dramatically accelerate design, content, and SEO setup",
      "Configure security, backups, and performance best practices for client sites",
      "Deliver production-ready websites for employers, agencies, or freelance clients",
    ],
  },
  {
    id: "data-analysis",
    title: "Data Analysis",
    shortTag: "Analytics & BI",
    badge: "New Track",
    category: "data",
    level: "Intermediate",
    iconName: "BarChart3",
    summary:
      "Transform raw business data into executive insights using Excel, SQL, Power BI, and structured analytical frameworks.",
    description:
      "Master the end-to-end data analysis lifecycle used by modern finance, operations, retail, and enterprise intelligence teams. Learn data cleaning, exploratory analysis, relational querying with SQL, interactive executive dashboards, and clear analytical storytelling.",
    targetAudience:
      "Business analysts, finance and operations officers, managers, graduates, and professionals seeking data-driven roles.",
    modules: [
      "Data Thinking, KPI Design & Analytical Problem Framing",
      "Advanced Excel: Power Query, PivotTables, Lookup Functions & Modeling",
      "SQL Fundamentals: Filtering, Joins, Aggregations & Business Queries",
      "Data Cleaning, Transformation & Quality Validation Workflows",
      "Interactive Executive Dashboards & Visual Storytelling (Power BI / Looker)",
      "Capstone Project: End-to-End Business Performance Analysis & Presentation",
    ],
    outcomes: [
      "Clean, model, and analyze real-world business datasets accurately",
      "Write structured SQL queries to extract insights from relational databases",
      "Build executive-ready interactive dashboards for decision-makers",
      "Communicate actionable business recommendations backed by clear metrics",
    ],
  },
  {
    id: "digital-literacy-futureready-ai",
    title: "Digital Literacy and FutureReadyAI",
    shortTag: "Dual Track",
    badge: "Dual Track",
    category: "dual",
    level: "Beginner",
    iconName: "Layers",
    summary:
      "Complete dual-track curriculum combining foundational digital fluency with state-of-the-art AI skills.",
    description:
      "A comprehensive dual-discipline curriculum that takes you from fundamental computer fluency directly into cutting-edge generative AI capability. Perfect for individuals or organizations wanting a unified, complete digital leap.",
    targetAudience:
      "Learners seeking a full-spectrum upgrade from computer basics to advanced generative AI mastery.",
    modules: [
      "Full Digital Literacy Foundations (Operating Systems, Cloud Drives, Security)",
      "Office & Cloud Productivity Mastery (Google Workspace, Microsoft 365)",
      "Introduction to Artificial Intelligence & Modern LLM Tooling",
      "Prompt Engineering Fundamentals & Everyday Workflow Automation",
      "Integrating AI into Workplace Documents, Presentations & Data Spreadsheets",
      "Capstone Project: End-to-end digital transformation of a business workflow",
    ],
    outcomes: [
      "Holistic digital proficiency across both traditional and AI-first software tools",
      "Eliminate manual digital bottlenecks in corporate or personal work",
      "Dual qualification certified on one comprehensive Zakeem credential",
      "Confident competitive advantage in any modern technology-driven role",
    ],
  },
  {
    id: "futureready-ai-web-dev",
    title: "FutureReadyAI and Web Development",
    shortTag: "Mastery Track",
    badge: "Mastery Track",
    category: "dual",
    level: "Advanced",
    iconName: "Sparkles",
    summary:
      "Full technical mastery combining advanced generative AI engineering with modern full-stack web architectures.",
    description:
      "Our flagship technical track designed for aspiring modern software architects and builders. Master both prompt-driven agentic engineering and production full-stack web development with React, TypeScript, API design, and AI integrations.",
    targetAudience:
      "Software developers, tech leads, digital creators, and technical entrepreneurs who want full-stack AI capability.",
    modules: [
      "Advanced Large Language Model Architectures & API Integration",
      "Full-Stack Web Engineering with React, TypeScript & Tailwind CSS",
      "Agentic Coding Workflows: AI-Assisted Architecture, Testing & Code Generation",
      "Integrating AI APIs (OpenAI, Gemini, Anthropic) into Web Applications",
      "State Management, Authentication & Secure Database Persistence",
      "Production Deployment, Security Hardening & Continuous Delivery",
    ],
    outcomes: [
      "Architect and ship full-stack web applications with embedded AI capabilities",
      "Master agentic developer tooling to build software at high velocity",
      "Launch functional SaaS prototypes or enterprise internal tools",
      "Senior-level mastery of AI-augmented modern web engineering",
    ],
  },
  {
    id: "customized-training",
    title: "Customized Training",
    shortTag: "Bespoke Cohort",
    badge: "Corporate & Executive",
    category: "custom",
    level: "Executive",
    iconName: "Building2",
    summary:
      "Tailored curriculum and executive masterclasses curated specifically to your organization's technical mandates.",
    description:
      "Designed exclusively for corporate enterprises, financial institutions, government agencies, and growing teams. We partner with your technical leadership to craft a bespoke curriculum aligned with your technology stack, security policies, and business objectives.",
    targetAudience:
      "Enterprises, SMEs, government ministries, departments, agencies, and technical teams.",
    modules: [
      "Custom syllabus engineered to your organization's specific technical ecosystem",
      "Dedicated, private live cohorts reserved exclusively for your workforce",
      "Targeted modules: Cloud Architecture, Enterprise AI, Data Analytics, Security, or Internal Stack",
      "Cohort progress monitoring, milestone assessments & executive attendance reports",
      "Flexible schedule tailored to your enterprise's operational calendar",
    ],
    outcomes: [
      "Direct workforce capability uplift mapped to organizational OKRs",
      "Cohesive team alignment on modern AI tooling and engineering standards",
      "Custom corporate certification and institutional completion verification",
      "Dedicated Zakeem Lead Instructor and executive onboarding support",
    ],
  },
] as const;

export const AUTHORITATIVE_TRAINING_COURSE_TITLES = [
  "Digital Literacy + AI",
  "FutureReadyAI",
  "Web Development using AI",
  "Web Development Using WordPress and AI",
  "Data Analysis",
  "Digital Literacy and FutureReadyAI",
  "FutureReadyAI and Web Development",
  "Customized Training",
] as const;
