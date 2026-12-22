export interface NavItem {
  label: string;
  href: string;
  description?: string;
  badge?: string;
  rel?: string;
  children?: {
    label: string;
    href: string;
    description: string;
    icon?: string;
    badge?: string;
    rel?: string;
  }[];
}

export const MAIN_NAVIGATION: NavItem[] = [
  {
    label: "Solutions",
    href: "/solutions",
    description: "Industry-tailored digital transformation and enterprise systems.",
    children: [
      {
        label: "Enterprise Systems",
        href: "/solutions/enterprise",
        description: "Core modernization, microservices, and unified governance.",
        icon: "Building"
      },
      {
        label: "Public Sector & Government",
        href: "/solutions/government",
        description: "Citizen portals, digital registry, and sovereign data infrastructure.",
        icon: "Landmark"
      },
      {
        label: "e-Legal & Justice Systems",
        href: "/solutions/e-legal",
        description: "Case management, court e-filing, and practice automation for law firms & ministries.",
        icon: "Scale"
      },
      {
        label: "Real Estate & Infrastructure",
        href: "/solutions/real-estate",
        description: "Property sales, land parcel subdivision, and asset automation.",
        icon: "Home",
        badge: "Available"
      },
      {
        label: "Banking & Financial Services",
        href: "/solutions/finance",
        description: "High-throughput settlement, AI fraud detection, and open banking.",
        icon: "Coins"
      },
      {
        label: "Healthcare & Life Sciences",
        href: "/solutions/healthcare",
        description: "Interoperable clinical records, telemedicine, and pharma tracking.",
        icon: "Activity"
      },
      {
        label: "Energy & Utilities",
        href: "/solutions/energy",
        description: "Smart grid analytics, automated power vending, and IoT monitoring.",
        icon: "Zap"
      }
    ]
  },
  {
    label: "Products",
    href: "/products",
    description: "Proprietary enterprise platforms and SaaS tools built by Zakeem.",
    children: [
      {
        label: "Zakeem Business Suite",
        href: "/products/business-suite",
        description: "All-in-one business platform for inventory, invoicing, POS, manufacturing, restaurants, fashion, pharmacy, rentals, salon & beauty, and ZakkyAI.",
        icon: "Boxes",
        badge: "Flagship"
      },
      {
        label: "Zakeem Realty ERP",
        href: "/products/zakeem-realty-erp",
        description: "End-to-end real estate sales, land allocation, CRM, and accounting.",
        icon: "Building2",
        badge: "v2.4 Live"
      },
      {
        label: "Zakeem Forecourt",
        href: "/products/forecourt",
        description: "Downstream petroleum retail, nozzle automation, and station POS operations.",
        icon: "Fuel",
        badge: "Available"
      },
      {
        label: "Zakeem Smart Attendance",
        href: "/products/smart-attendance",
        description: "Biometric and geo-fenced employee presence tracking and shift management.",
        icon: "UserCheck",
        badge: "Available"
      },
      {
        label: "Zakeem Events Booking",
        href: "/products/events-booking",
        description: "Enterprise venue reservation, ticketing, and event access control.",
        icon: "CalendarDays",
        badge: "Available"
      },
      {
        label: "All Product Ecosystem",
        href: "/products",
        description: "Explore the complete Zakeem suite of digital products.",
        icon: "Layers"
      }
    ]
  },
  {
    label: "Services",
    href: "/services",
    description: "End-to-end engineering, cloud, AI, and strategic technology consulting.",
    children: [
      {
        label: "Software Engineering",
        href: "/services/software-development",
        description: "Bespoke mission-critical backends, mobile apps, and distributed APIs.",
        icon: "Code2"
      },
      {
        label: "AI & Automation",
        href: "/services/ai-automation",
        description: "Fine-tuned enterprise models, RAG pipelines, and agent systems.",
        icon: "Bot"
      },
      {
        label: "Enterprise Solutions",
        href: "/services/enterprise-solutions",
        description: "Comprehensive ERP deployment, systems integration, and migration.",
        icon: "Layers"
      },
      {
        label: "Cloud & Infrastructure",
        href: "/services/cloud-infrastructure",
        description: "High-availability Kubernetes, multi-cloud IaC, and SRE resilience.",
        icon: "Cloud"
      },
      {
        label: "Cybersecurity & Governance",
        href: "/services/cybersecurity",
        description: "Zero-trust hardening, penetration testing, and compliance readiness.",
        icon: "Shield"
      },
      {
        label: "Technology Consulting",
        href: "/services/consulting",
        description: "Boardroom technology strategy, architecture audits, and CTO advisory.",
        icon: "Compass"
      }
    ]
  },
  {
    label: "Pricing",
    href: "/pricing"
  },
  {
    label: "Company",
    href: "/about"
  },
  {
    label: "More",
    href: "/industries",
    description: "Explore industry verticals, technical insights, and architectural research.",
    children: [
      {
        label: "Industries",
        href: "/industries",
        description: "Specialized digital transformation across 11 core market sectors.",
        icon: "Building"
      },
      {
        label: "Insights",
        href: "/insights",
        description: "Architecture whitepapers, engineering perspectives, and technical briefs.",
        icon: "BookOpen"
      },
      {
        label: "IT Training",
        href: "/it-training",
        description: "Structured, 100% online technology & AI certification programmes.",
        icon: "GraduationCap",
        badge: "Online"
      },
      {
        label: "Careers & Fellowship",
        href: "/careers",
        description: "Join our engineering pods, fellowship cohorts, and research labs.",
        icon: "Briefcase"
      }
    ]
  }
];

export const FOOTER_NAVIGATION = {
  products: [
    { label: "Zakeem Business Suite", href: "/products/business-suite" },
    { label: "Zakeem Realty ERP", href: "/products/zakeem-realty-erp" },
    { label: "Zakeem Forecourt", href: "/products/forecourt" },
    { label: "Zakeem Smart Attendance", href: "/products/smart-attendance" },
    { label: "Zakeem Events Booking", href: "/products/events-booking" },
    { label: "Zakeem Feedback", href: "/products/feedback" },
    { label: "Zakeem Cortex AI", href: "/products/cortex-ai" },
    { label: "Zakeem Performance", href: "/products/performance" },
    { label: "Zakeem AI Automated HR", href: "/products/ai-automated-hr" },
    { label: "Zakeem Secure Messaging", href: "/products/secure-messaging" },
    { label: "Zakeem Flow", href: "/products/flow-procure" },
    { label: "Zakeem Vault", href: "/products/vault-pay" },
    { label: "Product Roadmap", href: "/products" },
    { label: "Enterprise Pricing", href: "/pricing" }
  ],
  solutions: [
    { label: "Enterprise Systems", href: "/solutions/enterprise" },
    { label: "Public Sector & Government", href: "/solutions/government" },
    { label: "e-Legal & Justice Systems", href: "/solutions/e-legal" },
    { label: "Real Estate & Land", href: "/solutions/real-estate" },
    { label: "Banking & Financial Services", href: "/solutions/finance" },
    { label: "Healthcare & Life Sciences", href: "/solutions/healthcare" },
    { label: "Energy & Utilities", href: "/solutions/energy" },
    { label: "Agriculture & Food Security", href: "/solutions/agriculture" }
  ],
  services: [
    { label: "Software Engineering", href: "/services/software-development" },
    { label: "AI & Automation", href: "/services/ai-automation" },
    { label: "Enterprise Solutions", href: "/services/enterprise-solutions" },
    { label: "Technology Consulting", href: "/services/consulting" },
    { label: "Cloud & Infrastructure", href: "/services/cloud-infrastructure" },
    { label: "Cybersecurity", href: "/services/cybersecurity" },
    { label: "UI/UX & Product Design", href: "/services/ui-ux" },
    { label: "Online IT Training", href: "/it-training" },
    { label: "Application Status Check", href: "/training/status" }
  ],
  company: [
    { label: "About Zakeem", href: "/about" },
    { label: "Leadership & Vision", href: "/about#leadership" },
    { label: "Case Studies", href: "/case-studies" },
    { label: "Careers & Fellowship", href: "/careers" },
    { label: "Pricing & Engagements", href: "/pricing" },
    { label: "Contact Sales", href: "/contact" },
    { label: "Request a Demo", href: "/request-demo" }
  ],
  resources: [
    { label: "Insights & Whitepapers", href: "/insights" },
    { label: "Client Support Portal", href: "/support" },
    { label: "Login", href: "/login", rel: "nofollow" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" }
  ]
};
