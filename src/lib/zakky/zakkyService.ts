import { CognitiveEngine } from "./cognitiveEngine";
import { ZAKKY_SYSTEM_PROMPT } from "./systemPrompt";
import { ZakkyAIProvider, ZakkyMessage, ZakkyResponse } from "./types";

const SESSION_STORAGE_KEY = "zakeem_zakkyai_session_v2";
const MAX_PERSISTED_MESSAGES = 30;

export class LocalCognitiveProvider implements ZakkyAIProvider {
  public name = "Zakeem Website Intelligence Engine";
  public isOnline = true;
  private engine = new CognitiveEngine();

  public async sendMessage(
    query: string,
    history: ZakkyMessage[],
    onChunk?: (partial: string) => void
  ): Promise<ZakkyResponse> {
    return this.engine.processQuery(query, history, onChunk);
  }
}

// Future Production Backend API Provider template (server-side proxy only, never browser API keys)
export class BackendApiProvider implements ZakkyAIProvider {
  public name = "Zakeem Cloud Gateway";
  public isOnline = false;
  private endpoint: string;

  constructor(endpoint = "/api/zakky/chat") {
    this.endpoint = endpoint;
  }

  public async sendMessage(
    query: string,
    history: ZakkyMessage[],
    onChunk?: (partial: string) => void
  ): Promise<ZakkyResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          query,
          history: history.slice(-12).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        throw new Error(`Gateway returned ${response.status}`);
      }

      return (await response.json()) as ZakkyResponse;
    } catch {
      // Safe fallback to local website intelligence engine if cloud gateway is unreachable
      const fallback = new LocalCognitiveProvider();
      return fallback.sendMessage(query, history, onChunk);
    } finally {
      clearTimeout(timeoutId);
    }
  }
}

class ZakkyService {
  private activeProvider: ZakkyAIProvider = new LocalCognitiveProvider();

  public setProvider(provider: ZakkyAIProvider): void {
    this.activeProvider = provider;
  }

  public getProviderName(): string {
    return this.activeProvider.name;
  }

  public getSystemPrompt(): string {
    return ZAKKY_SYSTEM_PROMPT;
  }

  public getInitialGreeting(): ZakkyMessage {
    return {
      id: "initial-greeting",
      role: "assistant",
      content:
        "Hello! I am **ZakkyAI**, your Zakeem Solutions Digital Assistant. Ask me any custom question or browse guided topics covering **Zakeem Business Suite** (Inventory, POS, Manufacturing, Restaurants & Fashion), **NGN pricing plans**, **Zakeem Realty ERP**, **IT Training**, and **custom software/AI services**.",
      timestamp: new Date(),
      actions: [
        { label: "Explore Business Suite", href: "/products/business-suite" },
        { label: "View NGN Pricing", href: "/pricing" },
        { label: "IT Training", href: "/it-training" },
      ],
    };
  }

  public loadPersistedMessages(): ZakkyMessage[] {
    if (typeof window === "undefined") return [this.getInitialGreeting()];
    try {
      const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return [this.getInitialGreeting()];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return [this.getInitialGreeting()];
      }
      return parsed.slice(-MAX_PERSISTED_MESSAGES).map((m: any) => ({
        id: String(m.id || `msg-${Date.now()}`),
        role: m.role === "user" ? "user" : "assistant",
        content: String(m.content || ""),
        timestamp: m.timestamp ? new Date(m.timestamp) : new Date(),
        actions: Array.isArray(m.actions) ? m.actions : undefined,
      }));
    } catch {
      return [this.getInitialGreeting()];
    }
  }

  public savePersistedMessages(messages: ZakkyMessage[]): void {
    if (typeof window === "undefined") return;
    try {
      const trimmed = messages.slice(-MAX_PERSISTED_MESSAGES);
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  public clearPersistedMessages(): void {
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
  }

  public async sendUserMessage(
    content: string,
    history: ZakkyMessage[],
    onChunk?: (partial: string) => void
  ): Promise<ZakkyResponse> {
    return this.activeProvider.sendMessage(content, history, onChunk);
  }
}

export const zakkyService = new ZakkyService();
