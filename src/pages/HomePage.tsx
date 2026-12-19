import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  ArrowRight, ShieldCheck, Cpu, Code2, Bot, Layers, 
  CheckCircle2, Boxes, Building2, BarChart2, Globe, Server, Terminal, Lock, GraduationCap,
  Laptop, Award
} from "lucide-react";
import { SEO } from "@/components/seo/SEO";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MetricCard } from "@/components/ui/MetricCard";
import { ProductCard } from "@/components/ui/ProductCard";
import { SolutionCard } from "@/components/ui/SolutionCard";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { ZakeemBusinessSuiteHighlight } from "@/components/ui/ZakeemBusinessSuiteHighlight";
import { TheZakeemStandard } from "@/components/ui/TheZakeemStandard";
import { HomeValueSummary } from "@/components/ui/HomeValueSummary";
import { CTASection } from "@/components/ui/CTASection";
import { ShinyText } from "@/components/ui/ShinyText";
import { HeroFloatingIcons } from "@/components/ui/HeroFloatingIcons";
import { HeroSocialTimelineRail, HeroSocialMobileRow } from "@/components/ui/HeroSocialTimelineRail";
import { ZAKEEM_APPLICATIONS } from "@/data/ecosystem";
import { SOLUTIONS } from "@/data/solutions";
import { SERVICES } from "@/data/services";

const HOMEPAGE_PRODUCTS = ZAKEEM_APPLICATIONS.filter(
  (app) => app.id === "zakeem-business-suite" || app.id === "zakeem-realty-erp"
);

const HOMEPAGE_SOLUTIONS = [
  "real-estate",
  "enterprise",
  "government",
]
  .map((id) => SOLUTIONS.find((sol) => sol.id === id))
  .filter((sol): sol is (typeof SOLUTIONS)[number] => Boolean(sol));

const TRUST_COMPANIES = [
  "Powerlynx Integrated",
  "Quantum Construct",
  "Horizon Energy",
  "BMO Events Ltd",
  "Dantata Homes",
  "Craftwave Solutions",
  "Wasl Gesher",
  "Tayyib Homes",
  "Tekaya",
  "Alveena Events",
  "Afrisoil Ltd",
] as const;

// Transition delay: 3s (3,000 ms)
const MARQUEE_INTERVAL_MS = 3_000;

export const HomePage: React.FC = () => {
  const [currentCompanyIndex, setCurrentCompanyIndex] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      setPrefersReducedMotion(mediaQuery.matches);
      const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
      mediaQuery.addEventListener?.("change", listener);
      return () => mediaQuery.removeEventListener?.("change", listener);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentCompanyIndex((prev) => (prev + 1) % TRUST_COMPANIES.length);
    }, MARQUEE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      <SEO
        title="Zakeem Solutions — Technology • Intelligence • Delivery"
        description="Premium African technology and digital transformation company delivering Zakeem Business Suite, enterprise software engineering, AI-powered automation, Zakeem Realty ERP, and mission-critical cloud infrastructure."
        canonical="https://www.zakeemsolutions.com"
      />

      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 lg:pt-24 lg:pb-36 overflow-hidden">
        {/* Architectural Ambient Lighting */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[450px] bg-gradient-to-b from-[#e57804]/20 via-[#e57804]/5 to-transparent rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[300px] h-[300px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

        {/* 20 Core Business Floating Ambient Icons */}
        <HeroFloatingIcons />

        <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10">
          {/* Left Social Timeline Rail */}
          <HeroSocialTimelineRail />

          <div className="max-w-4xl mx-auto text-center">
            {/* Top Brand Pill */}
            <div className="flex justify-center mb-6">
              <Badge variant="neon">
                <ShinyText
                  text="Technology • Intelligence • Delivery"
                  speed={2.5}
                  delay={0}
                  color="#e57804"
                  shineColor="#efb273"
                  spread={120}
                  direction="left"
                  yoyo={false}
                  pauseOnHover={true}
                />
              </Badge>
            </div>

            {/* Hero Main Heading */}
            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-slate-950 dark:text-white tracking-tight leading-[1.1] mb-5 sm:mb-6">
              Technology that moves{" "}
              <span className="bg-gradient-to-r from-slate-950 via-amber-700 to-[#e57804] dark:from-white dark:via-amber-200 dark:to-[#e57804] bg-clip-text text-transparent">
                enterprises forward.
              </span>
            </h1>

            {/* Value Proposition */}
            <p className="text-sm sm:text-lg md:text-xl text-slate-600 dark:text-slate-200 font-normal leading-relaxed max-w-2xl mx-auto mb-8 sm:mb-10">
              Zakeem Solutions builds custom enterprise software, AI automation, and business platforms, including CRM, scheduling, and client portals, that help teams work faster and serve customers better.
            </p>

            {/* Core Action Group */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-6 md:mb-16">
              <Button
                variant="primary"
                size="lg"
                href="/request-demo"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full sm:w-auto"
                data-analytics-id="hero-request-demo-cta"
              >
                Request a Demo
              </Button>
              <Button
                variant="outline"
                size="lg"
                href="/solutions"
                className="w-full sm:w-auto"
                data-analytics-id="hero-explore-solutions-cta"
              >
                Explore Solutions
              </Button>
            </div>

            {/* Mobile App-Style Quick Navigation Hub (Activates ONLY at mobile width < md) */}
            <div className="block md:hidden mb-8 w-full text-left">
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/services"
                  className="p-3 rounded-2xl bg-[#081c38]/90 border border-white/10 hover:border-[#e57804]/50 active:scale-[0.98] transition-all flex items-center gap-2.5 backdrop-blur-md"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#e57804]/15 border border-[#e57804]/30 flex items-center justify-center shrink-0 text-[#e57804]">
                    <Code2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] font-mono text-[#e57804] uppercase font-bold tracking-wider block">
                      Services
                    </span>
                    <span className="text-xs font-bold text-white block truncate">
                      Tech & Delivery
                    </span>
                  </div>
                </Link>

                <Link
                  to="/products/business-suite"
                  className="p-3 rounded-2xl bg-[#081c38]/90 border border-white/10 hover:border-[#e57804]/50 active:scale-[0.98] transition-all flex items-center gap-2.5 backdrop-blur-md"
                >
                  <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0 text-amber-400">
                    <Boxes className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] font-mono text-amber-300 uppercase font-bold tracking-wider block">
                      Flagship
                    </span>
                    <span className="text-xs font-bold text-white block truncate">
                      Business Suite
                    </span>
                  </div>
                </Link>

                <Link
                  to="/it-training"
                  className="p-3 rounded-2xl bg-[#081c38]/90 border border-white/10 hover:border-[#e57804]/50 active:scale-[0.98] transition-all flex items-center gap-2.5 backdrop-blur-md"
                >
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0 text-cyan-400">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] font-mono text-cyan-400 uppercase font-bold tracking-wider block">
                      Academy
                    </span>
                    <span className="text-xs font-bold text-white block truncate">
                      IT Training
                    </span>
                  </div>
                </Link>

                <Link
                  to="/portal"
                  className="p-3 rounded-2xl bg-[#081c38]/90 border border-white/10 hover:border-[#e57804]/50 active:scale-[0.98] transition-all flex items-center gap-2.5 backdrop-blur-md"
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0 text-emerald-400">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] font-mono text-emerald-400 uppercase font-bold tracking-wider block">
                      Portal
                    </span>
                    <span className="text-xs font-bold text-white block truncate">
                      Client Access
                    </span>
                  </div>
                </Link>
              </div>
            </div>

            {/* Four Strategic Pillars Bar */}
            <div data-surface="dark" className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 p-3 rounded-2xl bg-[#081c38]/90 border border-white/10 backdrop-blur-xl max-w-3xl mx-auto text-left">
              <div className="p-3 border-r border-white/10 last:border-0">
                <div className="text-xs font-mono text-[#e57804] font-semibold">01 / SOFTWARE</div>
                <div className="text-sm font-bold text-white mt-0.5">Core Engineering</div>
              </div>
              <div className="p-3 border-r border-white/10 last:border-0">
                <div className="text-xs font-mono text-amber-300 font-semibold">02 / AI</div>
                <div className="text-sm font-bold text-white mt-0.5">Domain Intelligence</div>
              </div>
              <div className="p-3 border-r border-white/10 last:border-0">
                <div className="text-xs font-mono text-white font-semibold">03 / TRANSFORMATION</div>
                <div className="text-sm font-bold text-white mt-0.5">Enterprise Scale</div>
              </div>
              <div className="p-3">
                <div className="text-xs font-mono text-[#e57804] font-semibold">04 / PRODUCTS</div>
                <div className="text-sm font-bold text-white mt-0.5">SaaS Platforms</div>
              </div>
            </div>

            {/* Mobile-Only Hero Social Row (Last Row of Hero Section) */}
            <HeroSocialMobileRow />
          </div>
        </div>
      </section>

      {/* 2. CREDIBILITY & MEASURABLE OUTCOMES BAR */}
      <section data-surface="dark" className="py-12 bg-[#040e1d] border-t border-white/10 relative z-20">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            <MetricCard
              value="99.99%"
              label="Core System SLA"
              subtext="Mission-critical uptime guarantee for tier-1 enterprises"
              trend="Guaranteed"
            />
            <MetricCard
              value="14+"
              label="Enterprise ERP Modules"
              subtext="Turnkey sales, land registry, and financial control"
              trend="v2.4 Live"
            />
            <MetricCard
              value="<250ms"
              label="AI Inference Latency"
              subtext="Locally fine-tuned domain cognitive models"
              trend="Ultra-Fast"
            />
            <MetricCard
              value="10+"
              label="Regulated Sectors"
              subtext="Banking, Real Estate, Government, Energy, & Health"
              trend="Pan-African"
            />
          </div>
        </div>
      </section>

      {/* 2B. TRUSTED ARCHITECTURE MARQUEE */}
      <section
        data-surface="dark"
        className="py-5 bg-[#06152b] border-y border-white/10 relative z-20"
        aria-label="Engineered for Small Businesses and Large Enterprises in Africa"
      >
        <style>{`
          @keyframes slideUpFast {
            0% {
              transform: translateY(100%);
              opacity: 0;
            }
            100% {
              transform: translateY(0);
              opacity: 1;
            }
          }
        `}</style>
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <p className="text-xs font-mono uppercase tracking-widest text-slate-400">
              Engineered for Small Businesses and Large Enterprises in Africa
            </p>
            <div className="h-7 overflow-hidden relative flex items-center justify-center sm:justify-end min-w-[240px]">
              <div
                key={currentCompanyIndex}
                style={{
                  animation: !prefersReducedMotion
                    ? "slideUpFast 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards"
                    : "none",
                }}
                className="text-sm font-bold font-mono tracking-tight text-white flex items-center gap-2 shrink-0"
              >
                <Building2 className="w-4 h-4 text-[#e57804] shrink-0" />
                <span>{TRUST_COMPANIES[currentCompanyIndex]}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DUAL IDENTITY: SERVICES + PLATFORM ECOSYSTEM */}
      <section className="py-20 lg:py-28 relative overflow-hidden">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <SectionHeader
            badge="The Zakeem Architecture"
            title="Two Pillars. One Unified"
            highlightedWord="Technology Force."
            description="Zakeem Solutions operates at the intersection of elite custom engineering and high-leverage digital products. We don't just advise; we architect and deploy."
            align="center"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Pillar 1: Enterprise Technology Services */}
            <div data-surface="dark" className="p-5 sm:p-7 md:p-10 rounded-2xl md:rounded-3xl bg-gradient-to-b from-[#081c38] to-[#040e1d] border border-white/15 relative overflow-hidden group hover:border-[#e57804]/60 transition-all">
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-[#e57804]/15 border border-[#e57804]/30 flex items-center justify-center">
                  <Code2 className="w-6 h-6 text-[#e57804]" />
                </div>
                <Badge variant="blue">Pillar I</Badge>
              </div>

              <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">
                Technology Services & Delivery
              </h3>
              <p className="text-sm md:text-base text-slate-200 leading-relaxed mb-6">
                Dedicated engineering pods, board-level technical advisory, and sovereign cloud infrastructure for institutions undertaking mission-critical digital modernization.
              </p>

              <div className="space-y-3 mb-8">
                <div className="flex items-center gap-3 text-xs md:text-sm text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#e57804]" />
                  <span>Custom High-Concurrency Software Engineering</span>
                </div>
                <div className="flex items-center gap-3 text-xs md:text-sm text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#e57804]" />
                  <span>Private LLM Fine-Tuning & Autonomous Workflows</span>
                </div>
                <div className="flex items-center gap-3 text-xs md:text-sm text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#e57804]" />
                  <span>Zero-Trust Cybersecurity & Regulatory Compliance</span>
                </div>
              </div>

              <Button
                variant="outline"
                size="md"
                href="/services"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full sm:w-auto text-white border-white/20 hover:border-[#e57804] hover:bg-white/10"
                data-analytics-id="home-pillar-services-cta"
              >
                Explore Services Practice
              </Button>
            </div>

            {/* Pillar 2: Proprietary Digital Products */}
            <div data-surface="dark" className="p-5 sm:p-7 md:p-10 rounded-2xl md:rounded-3xl bg-gradient-to-b from-[#081c38] to-[#040e1d] border border-white/15 relative overflow-hidden group hover:border-[#e57804]/60 transition-all">
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-[#e57804]/20 border border-[#e57804]/40 flex items-center justify-center">
                  <Layers className="w-6 h-6 text-[#e57804]" />
                </div>
                <Badge variant="neon">Pillar II</Badge>
              </div>

              <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">
                Proprietary Product Platforms
              </h3>
              <p className="text-sm md:text-base text-slate-200 leading-relaxed mb-6">
                Integrated enterprise platforms engineered to power African and emerging-market businesses. Led by our flagship Zakeem Business Suite.
              </p>

              <div className="space-y-3 mb-8">
                <div className="flex items-center gap-3 text-xs md:text-sm text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#e57804]" />
                  <span>Zakeem Business Suite — All-in-One Business Management Platform</span>
                </div>
                <div className="flex items-center gap-3 text-xs md:text-sm text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#e57804]" />
                  <span>Zakeem Realty ERP — Real Estate & Property Operations</span>
                </div>
                <div className="flex items-center gap-3 text-xs md:text-sm text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#e57804]" />
                  <span>Zakeem Cortex AI — Document Intelligence & Cognition</span>
                </div>
              </div>

              <Button
                variant="primary"
                size="md"
                href="/products"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full sm:w-auto"
                data-analytics-id="home-pillar-products-cta"
              >
                Explore Product Platforms
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FLAGSHIP PRODUCT EXPERIENCE: ZAKEEM BUSINESS SUITE */}
      <ZakeemBusinessSuiteHighlight />

      {/* 5. PRODUCT ECOSYSTEM GRID */}
      <section className="py-20 lg:py-28 relative">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 gap-6">
            <SectionHeader
              badge="Product Ecosystem"
              title="Engineered for Autonomy."
              highlightedWord="Built for Scale."
              description="Our software products are built on a shared enterprise foundation: multi-tenant architecture, bank-grade encryption, and granular permission boundaries."
              className="mb-0"
            />
            <Button
              variant="outline"
              size="md"
              href="/products"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="text-slate-900 dark:text-white border-slate-300 dark:border-white/20 hover:border-[#e57804] hover:bg-white/10 shrink-0 self-start lg:self-auto"
              data-analytics-id="home-products-matrix-cta"
            >
              View All Products & Modules
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {HOMEPAGE_PRODUCTS.map((app) => (
              <ProductCard key={app.id} product={app} featured={app.featured} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. INDUSTRY SOLUTIONS MATRIX */}
      <section data-surface="dark" className="py-20 lg:py-28 bg-[#040e1d] border-y border-white/10 relative">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 gap-6">
            <SectionHeader
              badge="Industry Solutions"
              title="Tailored Transformation Across"
              highlightedWord="11 Core Sectors."
              description="We combine deep industry operational knowledge with modern software engineering to resolve stubborn regulatory, logistics, and data bottlenecks."
              className="mb-0"
              inverted={true}
            />
            <Button
              variant="outline"
              size="md"
              href="/solutions"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="text-white border-white/20 hover:border-[#e57804] hover:bg-white/10"
              data-analytics-id="home-solutions-matrix-cta"
            >
              View All 11 Solutions
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {HOMEPAGE_SOLUTIONS.map((sol) => (
              <SolutionCard key={sol.id} solution={sol} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. SERVICES CAPABILITIES */}
      <section className="py-20 lg:py-28 relative">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <SectionHeader
            badge="Engineering & Advisory"
            title="World-Class Services."
            highlightedWord="Predictable Delivery."
            description="From initial architectural audits to large-scale distributed implementations, our teams operate with rigorous mathematical precision and code transparency."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICES.slice(0, 4).map((svc) => (
              <ServiceCard key={svc.id} service={svc} />
            ))}
          </div>

          <div className="mt-12 text-center">
            <Button
              variant="secondary"
              size="md"
              href="/services"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              data-analytics-id="home-all-services-cta"
            >
              View All Engineering & Advisory Services
            </Button>
          </div>
        </div>
      </section>

      {/* 7B. IT TRAINING SPOTLIGHT — RESPONSIVE PARITY (MOBILE, TABLET & DESKTOP) */}
      <section
        data-surface="dark"
        className="py-10 md:py-16 lg:py-20 bg-[#06152b] border-y border-white/10 relative overflow-hidden"
        aria-label="Zakeem IT Training Academy Spotlight"
      >
        {/* Subtle Ambient Background Glow for Desktop / Tablet */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10">
          <div className="p-6 sm:p-8 md:p-10 lg:p-12 rounded-3xl bg-gradient-to-b from-[#081c38] to-[#040e1d] md:bg-gradient-to-r md:from-[#081c38] md:via-[#092244] md:to-[#040e1d] border border-cyan-500/30 relative overflow-hidden shadow-2xl flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-10">
            {/* Ambient Corner Accent */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none" />

            {/* Content Block */}
            <div className="space-y-3.5 max-w-3xl relative z-10">
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <Badge variant="blue" className="bg-cyan-500/10 text-cyan-300 border-cyan-500/30">
                  Zakeem IT Training Academy
                </Badge>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[11px] font-mono text-cyan-400 font-semibold">
                  100% Fully Online
                </span>
                <span className="hidden sm:inline-flex items-center text-[11px] font-mono text-slate-300">
                  • Live Cohort-Driven
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Technology & AI Skills for the Modern Workplace
              </h3>

              <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed max-w-2xl">
                Hands-on practical training in Digital Literacy + AI, FutureReadyAI, and Web Development using AI for ambitious individuals and forward-thinking corporate teams.
              </p>

              {/* Program Tracks & Highlights */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-200">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-200">
                  <Laptop className="w-3.5 h-3.5 text-cyan-400" /> Digital Literacy + AI
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-200">
                  <Cpu className="w-3.5 h-3.5 text-amber-400" /> FutureReadyAI
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-200">
                  <Code2 className="w-3.5 h-3.5 text-cyan-400" /> Web Development using AI
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-200">
                  <Award className="w-3.5 h-3.5 text-emerald-400" /> Verified Certificate
                </span>
              </div>
            </div>

            {/* Dual CTA Actions Block */}
            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-stretch gap-3 shrink-0 relative z-10 w-full sm:w-auto min-w-[220px]">
              <Button
                variant="primary"
                size="md"
                href="/training"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full sm:w-auto min-h-[48px] justify-center shadow-lg shadow-[#e57804]/20"
                data-analytics-id="home-training-spotlight-apply-cta"
              >
                Apply for Training
              </Button>
              <Button
                variant="outline"
                size="md"
                href="/it-training"
                className="w-full sm:w-auto min-h-[48px] justify-center text-slate-200 border-white/20 hover:border-cyan-400 hover:text-white hover:bg-white/10"
                data-analytics-id="home-training-spotlight-explore-cta"
              >
                Explore IT Training
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. HIGH-CONVERSION ENTERPRISE CTA (Repositioned earlier in conversion flow per CTO Directive) */}
      <CTASection />

      {/* 9. ADVANCED WORKFLOW: THE ZAKEEM STANDARD */}
      <TheZakeemStandard />

      {/* 10. STRATEGIC VALUE & COMPARISON (WHY ZAKEEM) */}
      <HomeValueSummary />
    </>
  );
};