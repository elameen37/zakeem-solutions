/**
 * Zakeem Solutions — ZakkyAI Cognitive Engine
 *
 * Provides multi-turn conversation context, pronoun/follow-up resolution,
 * composite intent handling, prompt-injection & abuse protection, rate limiting,
 * and grounded answers strictly from verified website knowledge.
 */

import {
  ZAKKY_KNOWLEDGE_BASE,
  KnowledgeFact,
  KnowledgeEntity,
} from "./knowledgeBase";
import {
  evaluateQuerySafety,
  sanitizeUserInput,
} from "./systemPrompt";
import { ZakkyMessage, ZakkyResponse, ZakkyActionLink } from "./types";

const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;
const requestTimestamps: number[] = [];

export function resetZakkyRateLimiterForTests(): void {
  requestTimestamps.length = 0;
}

function checkRateLimit(): boolean {
  const now = Date.now();
  while (requestTimestamps.length > 0 && now - requestTimestamps[0] > RATE_WINDOW_MS) {
    requestTimestamps.shift();
  }
  if (requestTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }
  requestTimestamps.push(now);
  return true;
}

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "to", "of", "in", "on",
  "for", "with", "and", "or", "do", "does", "did", "can", "could", "would",
  "should", "i", "we", "you", "my", "our", "your", "me", "us", "please", "tell",
  "about", "what", "how", "which", "where", "when", "does", "have", "has",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+\-\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

export class CognitiveEngine {
  /**
   * Evaluates user prompt and conversation history to construct
   * a grounded, context-aware, safe response.
   */
  public async processQuery(
    rawQuery: string,
    history: ZakkyMessage[],
    onChunk?: (partial: string) => void
  ): Promise<ZakkyResponse> {
    // 1. Safety & input validation gate (prompt injection, XSS, admin probe, length)
    const safety = evaluateQuerySafety(rawQuery);
    if (!safety.allowed) {
      const reply = safety.safeReply || "Please enter a valid question for ZakkyAI.";
      await this.streamIfRequested(reply, onChunk);
      return {
        reply,
        actions:
          safety.reason === "admin_probe" || safety.reason === "prompt_injection"
            ? [{ label: "Contact Zakeem Solutions", href: "/contact" }]
            : undefined,
      };
    }

    // 2. Abuse / rate limiting protection
    if (!checkRateLimit()) {
      const reply =
        "You have sent several questions in a short period. Please pause for a few seconds before sending another message.";
      await this.streamIfRequested(reply, onChunk);
      return { reply };
    }

    const query = sanitizeUserInput(rawQuery);
    const cleanQuery = query.toLowerCase();
    const isFollowUpTurn = history.filter((m) => m.role === "user").length > 1;

    // 3. Infer active conversation entity from recent history for pronoun/follow-up resolution
    const activeEntity = this.inferActiveEntity(history);

    // 4. Handle high-value composite / natural-language custom scenarios first
    const composite = this.resolveCompositeScenario(cleanQuery, activeEntity);
    if (composite) {
      await this.streamIfRequested(composite.reply, onChunk);
      return composite;
    }

    // 5. Handle follow-up pronoun questions (e.g. "How much does that cost?", "Does it support manufacturing?")
    const followUp = this.resolveFollowUp(cleanQuery, activeEntity);
    if (followUp) {
      await this.streamIfRequested(followUp.reply, onChunk);
      return followUp;
    }

    // 6. Score knowledge base entries using phrase + keyword + token overlap
    const matchedFact = this.findBestMatch(cleanQuery, activeEntity);

    let replyText = "";
    let actions: ZakkyActionLink[] = [];

    if (matchedFact) {
      replyText = `${matchedFact.summary}\n\n${matchedFact.details}`;
      actions = matchedFact.actions;
    } else if (/^(hi|hello|hey|good\s+(morning|afternoon|evening)|greetings)\b/i.test(cleanQuery)) {
      replyText = isFollowUpTurn
        ? "Hello! How else can I help you with Zakeem Solutions, Zakeem Business Suite, pricing, IT Training, or our engineering services?"
        : "Hello! I am **ZakkyAI — Your Zakeem Solutions Digital Assistant**. I can help you explore:\n- **Zakeem Business Suite** (Inventory, Invoicing, POS, Manufacturing, Restaurants, Fashion, Reporting & ZakkyAI)\n- **Published NGN Pricing** (Starter ₦7,500/mo, Growth ₦9,500/mo, Enterprise ₦11,000/mo & Standalone Modules)\n- **Zakeem Realty ERP** & Industry Solutions\n- **IT Training Academy** (Online & Onsite courses, registration & status lookup)\n- **Custom Software, Web & AI Development**\n\nYou can type any custom question below or open **Topics** to browse guided prompts.";
      actions = [
        { label: "Zakeem Business Suite", href: "/products/business-suite" },
        { label: "View NGN Pricing", href: "/pricing" },
        { label: "IT Training", href: "/it-training" },
      ];
    } else {
      replyText =
        "I don't have verified information on that specific topic within the Zakeem Solutions website knowledge base.\n\nI can reliably assist with **Zakeem Business Suite** (and its modules & NGN pricing), **Zakeem Realty ERP**, **IT Training programmes & admissions**, **custom software/web/AI services**, **industry solutions**, and **booking a demo**. For bespoke enquiries outside these topics, please reach our team directly.";
      actions = [
        { label: "Contact Zakeem Solutions", href: "/contact" },
        { label: "Request a Demo", href: "/request-demo" },
        { label: "Explore Products", href: "/products" },
      ];
    }

    await this.streamIfRequested(replyText, onChunk);
    return { reply: replyText, actions };
  }

  private inferActiveEntity(history: ZakkyMessage[]): KnowledgeEntity | null {
    // Inspect recent messages (excluding the latest user message if already appended)
    const priorMessages = history.slice(0, -1).slice(-6).reverse();
    for (const msg of priorMessages) {
      const text = msg.content.toLowerCase();
      if (text.includes("realty erp") || text.includes("real estate") || text.includes("land subdivision")) {
        return "realty-erp";
      }
      if (text.includes("manufacturing") || text.includes("bill of materials") || text.includes("bom")) {
        return "manufacturing";
      }
      if (text.includes("restaurant") || text.includes("menu catalog") || text.includes("kitchen")) {
        return "restaurant";
      }
      if (text.includes("fashion") || text.includes("boutique") || text.includes("clothing")) {
        return "fashion";
      }
      if (
        text.includes("it training") ||
        text.includes("data analysis") ||
        text.includes("wordpress and ai") ||
        text.includes("student id") ||
        text.includes("fully admitted")
      ) {
        return "it-training";
      }
      if (text.includes("business suite") || text.includes("₦7,500") || text.includes("₦9,500") || text.includes("₦11,000")) {
        return "business-suite";
      }
      if (text.includes("custom software") || text.includes("engineering pod")) {
        return "software-dev";
      }
    }
    return null;
  }

  private resolveCompositeScenario(
    q: string,
    _activeEntity: KnowledgeEntity | null
  ): ZakkyResponse | null {
    // Scenario 1: Multi-warehouse cost question (e.g. "What would it cost to manage inventory across three warehouses?")
    if (
      (q.includes("warehouse") || q.includes("branch") || q.includes("store")) &&
      (q.includes("cost") || q.includes("price") || q.includes("how much") || q.includes("plan")) &&
      (q.includes("three") || q.includes("3") || q.includes("multiple") || q.includes("multi") || q.includes("2") || q.includes("two") || q.includes("5") || q.includes("five"))
    ) {
      return {
        reply:
          "To manage inventory across **3 warehouses** (or up to 5 warehouses), the best-fit plan is **Zakeem Business Suite — Growth**:\n\n- **Growth Plan:** **₦9,500 / month** (or **₦114,000 / year**)\n  - Includes up to **5 warehouses**, **25 users**, **5,000 SKUs**, and **2,500 invoices/month**\n  - Includes **Multi-Warehouse & Transfers**, **FEFO Batch & Expiry Control**, **Retail POS**, **Custom Document Templates**, **ZakkyAI Assistant**, and **Advanced Analytics & Exports**.\n\n**Alternative (Custom Standalone Stack):**\n- Core Inventory, Invoicing & POS (**₦7,500/mo**) + Multi-Warehouse, FEFO & Analytics Add-On (**₦3,500/mo**) = **₦11,000/mo** list price, or **₦8,800/mo** with the automatic **20% multi-module bundle discount** in the Custom Plan Builder.",
        actions: [
          { label: "Choose Growth Plan", href: "/request-demo?product=business-suite&tier=growth" },
          { label: "Open Custom Plan Builder", href: "/pricing#stack-builder" },
          { label: "Compare All Plans", href: "/pricing" },
        ],
      };
    }

    // Scenario 2: Website + Inventory/Business system combined request
    if (
      (q.includes("website") || q.includes("web app")) &&
      (q.includes("inventory") || q.includes("invoic") || q.includes("business suite") || q.includes("pos"))
    ) {
      return {
        reply:
          "Yes — Zakeem Solutions can help you with **both** a business website and an inventory/invoicing platform:\n\n1. **Inventory, Invoicing & POS Operations:** Deploy **Zakeem Business Suite** (Starter from **₦7,500/mo**, Growth **₦9,500/mo**, Enterprise **₦11,000/mo**) to manage products, stock, invoices, POS, and reporting.\n2. **Custom Corporate Website & Integration:** Our **Software Engineering** team builds custom responsive business websites and can connect your web storefront or portal to your operational workflows.\n\nBook a walkthrough or contact our engineering desk to scope both together.",
        actions: [
          { label: "Explore Business Suite", href: "/products/business-suite" },
          { label: "Software Engineering", href: "/services/software-development" },
          { label: "Contact Our Team", href: "/contact" },
        ],
      };
    }

    // Scenario 3: Fashion design / tailoring business asking which platform to use
    if (
      (q.includes("fashion") || q.includes("tailor") || q.includes("boutique") || q.includes("clothing")) &&
      (q.includes("which") || q.includes("platform") || q.includes("recommend") || q.includes("use") || q.includes("small"))
    ) {
      return {
        reply:
          "For a fashion design house or tailoring business, we recommend **Zakeem Business Suite**.\n\n### Why Zakeem Business Suite Fits Fashion Design & Tailoring\n- **Client Measurements & Style Options:** Save full customer body measurements, chosen garment styles, embroidery/lining notes, and repeat-order profiles.\n- **Fabric Photo Uploads:** Attach fabric and reference style photos directly to every client order.\n- **Scheduling & Billing:** Track collection dates, fitting milestones, tentative delivery dates, deposits, and balance invoices.\n\n### Published NGN Pricing\n- **Starter Plan (₦7,500 / mo):** Great for a single studio (5 users, 1 location, invoicing & POS).\n- **Growth Plan (₦9,500 / mo):** Ideal for multi-branch fashion houses (up to 5 locations, transfers & ZakkyAI analytics).\n- **Standalone Fashion Design & Tailoring Module:** **₦4,000 / mo** in the Custom Plan Builder.",
        actions: [
          { label: "Fashion & Tailoring Module", href: "/products/business-suite#module-fashion" },
          { label: "View NGN Plans", href: "/pricing" },
          { label: "Request a Demo", href: "/request-demo?product=business-suite" },
        ],
      };
    }

    // Scenario 4: Data Analysis registration / requirements
    if (
      q.includes("data analysis") &&
      (q.includes("register") || q.includes("apply") || q.includes("need") || q.includes("enroll") || q.includes("join"))
    ) {
      return {
        reply:
          "To apply for the **Data Analysis** training programme at Zakeem IT Training Academy:\n\n### What You Need to Submit\n1. Go to the online application form at `/training` (or print/download the official PDF form).\n2. Select **Data Analysis** as your course and choose **Online** or **Onsite** training mode.\n3. Provide your full name, email address, and **Mobile Number** (`+234` Nigeria default or international).\n4. Upload a **Passport Photograph** (JPEG, PNG, or WebP).\n\n### Important Admissions Note\nSubmitting your application enters it into review (**Submitted → In Review → Confirmed → Fully Admitted**). Application submission does not automatically confirm admission; you can track your status anytime at `/training/status` using your reference ID.",
        actions: [
          { label: "Apply for Data Analysis", href: "/training" },
          { label: "Check Application Status", href: "/training/status" },
          { label: "View Course Details", href: "/it-training" },
        ],
      };
    }

    return null;
  }

  private resolveFollowUp(
    q: string,
    activeEntity: KnowledgeEntity | null
  ): ZakkyResponse | null {
    if (!activeEntity) return null;

    const asksPrice =
      /\b(how much|cost|price|pricing|plan|plans|fee|fees)\b/.test(q) &&
      !q.includes("realty") &&
      !q.includes("business suite");

    const hasPronoun = /\b(it|that|this|they|its|them)\b/.test(q);

    // Follow-up: "How much does that cost?" / "What is the pricing?"
    if (asksPrice) {
      if (activeEntity === "realty-erp") {
        const fact = ZAKKY_KNOWLEDGE_BASE.find((f) => f.id === "realty-erp")!;
        return { reply: `${fact.summary}\n\n${fact.details}`, actions: fact.actions };
      }
      if (activeEntity === "manufacturing") {
        return {
          reply:
            "**Manufacturing & Production** in Zakeem Business Suite is available in two ways:\n\n- **All-in-One Enterprise Plan:** **₦11,000 / mo** (**₦132,000 / yr**) — includes Manufacturing & Production alongside up to 250 users, 50 warehouses, 100,000 SKUs, POS, FEFO, ZakkyAI, Advanced Analytics, and Enterprise API.\n- **Standalone Manufacturing Module:** **₦4,500 / mo** (**₦54,000 / yr**) in the Custom Plan Builder (combine 2+ priced modules for 20% bundle savings).",
          actions: [
            { label: "View Enterprise Plan", href: "/pricing" },
            { label: "Customize Plan", href: "/pricing#stack-builder" },
            { label: "Request Demo", href: "/request-demo?product=business-suite&tier=enterprise" },
          ],
        };
      }
      if (activeEntity === "restaurant") {
        return {
          reply:
            "**Restaurant Management** is available through **Zakeem Business Suite** (**Starter ₦7,500/mo**, **Growth ₦9,500/mo**, **Enterprise ₦11,000/mo**) or as a **Standalone Restaurant Module** at **₦4,000 / mo** (**₦48,000 / yr**) in the Custom Plan Builder.",
          actions: [
            { label: "View Business Suite Pricing", href: "/pricing" },
            { label: "Customize Plan", href: "/pricing#stack-builder" },
          ],
        };
      }
      if (activeEntity === "fashion") {
        return {
          reply:
            "**Fashion & Boutique Operations** is available through **Zakeem Business Suite** (**Starter ₦7,500/mo**, **Growth ₦9,500/mo**, **Enterprise ₦11,000/mo**) or as a **Standalone Fashion Module** at **₦4,000 / mo** (**₦48,000 / yr**) in the Custom Plan Builder.",
          actions: [
            { label: "View Business Suite Pricing", href: "/pricing" },
            { label: "Customize Plan", href: "/pricing#stack-builder" },
          ],
        };
      }
      if (activeEntity === "business-suite" || activeEntity === "business-suite-pricing") {
        const fact = ZAKKY_KNOWLEDGE_BASE.find((f) => f.id === "business-suite-pricing")!;
        return { reply: `${fact.summary}\n\n${fact.details}`, actions: fact.actions };
      }
      if (activeEntity === "it-training") {
        return {
          reply:
            "Cohort tuition fees for **Zakeem IT Training Academy** are provided directly by our Admissions Desk based on individual or corporate cohort selection. Please submit an application at `/training` or contact `admissions@zakeemsolutions.com` for the current cohort fee schedule.",
          actions: [
            { label: "Apply for IT Training", href: "/training" },
            { label: "Contact Admissions", href: "/contact" },
          ],
        };
      }
    }

    // Follow-up: "Does it support manufacturing?" / "Does it support restaurants?" / "Does it support fashion?"
    if (hasPronoun && (activeEntity === "business-suite" || activeEntity === "business-suite-pricing")) {
      if (q.includes("manufactur") || q.includes("bom") || q.includes("production")) {
        const fact = ZAKKY_KNOWLEDGE_BASE.find((f) => f.id === "business-suite-manufacturing")!;
        return { reply: `Yes — ${fact.summary}\n\n${fact.details}`, actions: fact.actions };
      }
      if (q.includes("restaurant") || q.includes("food") || q.includes("kitchen")) {
        const fact = ZAKKY_KNOWLEDGE_BASE.find((f) => f.id === "business-suite-restaurant")!;
        return { reply: `Yes — ${fact.summary}\n\n${fact.details}`, actions: fact.actions };
      }
      if (q.includes("fashion") || q.includes("boutique") || q.includes("clothing") || q.includes("variant")) {
        const fact = ZAKKY_KNOWLEDGE_BASE.find((f) => f.id === "business-suite-fashion")!;
        return { reply: `Yes — ${fact.summary}\n\n${fact.details}`, actions: fact.actions };
      }
      if (q.includes("warehouse") || q.includes("inventory") || q.includes("stock") || q.includes("fefo")) {
        const fact = ZAKKY_KNOWLEDGE_BASE.find((f) => f.id === "business-suite-inventory")!;
        return { reply: `Yes — ${fact.summary}\n\n${fact.details}`, actions: fact.actions };
      }
      if (q.includes("pos") || q.includes("invoic") || q.includes("receipt")) {
        const fact = ZAKKY_KNOWLEDGE_BASE.find((f) => f.id === "business-suite-invoicing-pos")!;
        return { reply: `Yes — ${fact.summary}\n\n${fact.details}`, actions: fact.actions };
      }
      if (q.includes("ai") || q.includes("zakky")) {
        const fact = ZAKKY_KNOWLEDGE_BASE.find((f) => f.id === "business-suite-zakkyai")!;
        return { reply: `Yes — ${fact.summary}\n\n${fact.details}`, actions: fact.actions };
      }
    }

    // Follow-up on IT training: "How do I apply?" / "Is it online?"
    if (activeEntity === "it-training" && (q.includes("apply") || q.includes("register") || q.includes("status") || q.includes("student id"))) {
      const fact = ZAKKY_KNOWLEDGE_BASE.find((f) => f.id === "training-admissions-student-id")!;
      return { reply: `${fact.summary}\n\n${fact.details}`, actions: fact.actions };
    }

    return null;
  }

  private findBestMatch(
    query: string,
    activeEntity: KnowledgeEntity | null
  ): KnowledgeFact | null {
    const tokens = tokenize(query);
    let bestFact: KnowledgeFact | null = null;
    let highestScore = 0;

    for (const fact of ZAKKY_KNOWLEDGE_BASE) {
      let score = 0;

      // Strong boost for exact phrase matches
      for (const phrase of fact.phrases) {
        if (query.includes(phrase)) {
          score += 35;
        }
      }

      // Keyword matches (weighted by specificity)
      for (const kw of fact.keywords) {
        if (query.includes(kw)) {
          score += kw.includes(" ") ? 18 : 11;
        }
      }

      // Topic title match
      if (query.includes(fact.topic.toLowerCase())) {
        score += 25;
      }

      // Token overlap against topic + keywords
      const factVocab = `${fact.topic} ${fact.keywords.join(" ")}`.toLowerCase();
      for (const tok of tokens) {
        if (tok.length >= 3 && factVocab.includes(tok)) {
          score += 4;
        }
      }

      // Mild continuity boost for active conversation entity
      if (activeEntity && fact.entity === activeEntity && score > 0) {
        score += 6;
      }

      if (score > highestScore && score >= 11) {
        highestScore = score;
        bestFact = fact;
      }
    }

    return bestFact;
  }

  private async streamIfRequested(
    replyText: string,
    onChunk?: (partial: string) => void
  ): Promise<void> {
    if (!onChunk) return;
    const words = replyText.split(" ");
    let accumulated = "";
    // Stream in 2-word chunks for crisp, responsive rendering even on detailed tables
    for (let i = 0; i < words.length; i += 2) {
      const piece = words.slice(i, i + 2).join(" ");
      accumulated += (i === 0 ? "" : " ") + piece;
      onChunk(accumulated);
      await new Promise((resolve) => setTimeout(resolve, 12));
    }
  }
}
