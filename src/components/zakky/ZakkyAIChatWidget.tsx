import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { 
  X, Send, RotateCcw, ArrowRight, Minimize2, 
  MessageSquare, ExternalLink, Bot, ShieldCheck,
  Mic, Volume2, VolumeX, Compass, ChevronDown
} from "lucide-react";
import { zakkyService } from "../../lib/zakky/zakkyService";
import { ZakkyMessage } from "../../lib/zakky/types";
import {
  ZAKKY_INTRO_PROMPTS,
  ZAKKY_PROMPT_CATEGORIES,
} from "../../lib/zakky/promptCatalog";
import { MAX_ZAKKY_MESSAGE_LENGTH } from "../../lib/zakky/systemPrompt";
import { useZakkyVoice } from "../../lib/zakky/useZakkyVoice";
import { cn } from "../../lib/utils";
import { useTheme } from "../../context/ThemeContext";
import { ZakkyMarkdownRenderer } from "./ZakkyMarkdownRenderer";

export const ZakkyAIChatWidget: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ZakkyMessage[]>(() =>
    zakkyService.loadPersistedMessages()
  );
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState<string | null>(null);
  const [showTopicExplorer, setShowTopicExplorer] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    ZAKKY_PROMPT_CATEGORIES[2].id // Default to Zakeem Business Suite
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Persist non-sensitive public conversation in sessionStorage
  useEffect(() => {
    zakkyService.savePersistedMessages(messages);
  }, [messages]);

  // Auto-hide on mobile view when scrolling down
  const [isMobileHidden, setIsMobileHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      // Only apply auto-hide on mobile screens (< 768px) and when chat dialog is closed
      if (typeof window === "undefined" || window.innerWidth >= 768 || isOpen) {
        setIsMobileHidden(false);
        return;
      }

      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY.current;

      // Always visible near the top of the page (< 80px)
      if (currentScrollY < 80) {
        setIsMobileHidden(false);
      } else if (
        window.innerHeight + currentScrollY >=
        document.documentElement.scrollHeight - 80
      ) {
        // Near bottom of page -> show so user can engage
        setIsMobileHidden(false);
      } else if (delta > 8 && currentScrollY > 120) {
        // Scrolling DOWN -> Auto-hide on mobile
        setIsMobileHidden(true);
      } else if (delta < -8) {
        // Scrolling UP -> Reveal on mobile
        setIsMobileHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isOpen]);

  const {
    isListening,
    isSpeaking,
    speakingMessageId,
    hasRecognitionSupport,
    isVoiceOutputEnabled,
    voiceError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    toggleVoiceOutput,
  } = useZakkyVoice({
    onTranscript: (transcript) => {
      setInput(transcript);
    },
    onAutoSend: (finalTranscript) => {
      if (finalTranscript.trim()) {
        handleSend(finalTranscript.trim());
      }
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setIsOpen(false);
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    } else {
      stopListening();
      stopSpeaking();
    }
  }, [isOpen, messages, streamingContent, stopListening, stopSpeaking]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (isLoading) return;

    if (!query) {
      setInputError("Please enter a question before sending.");
      return;
    }

    if (query.length > MAX_ZAKKY_MESSAGE_LENGTH) {
      setInputError(`Messages are limited to ${MAX_ZAKKY_MESSAGE_LENGTH} characters.`);
      return;
    }

    setInputError(null);
    setShowTopicExplorer(false);

    // Stop listening or prior speech if active
    if (isListening) stopListening();
    if (isSpeaking) stopSpeaking();

    const userMessage: ZakkyMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: query,
      timestamp: new Date(),
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInput("");
    setIsLoading(true);
    setStreamingContent("");

    try {
      const response = await zakkyService.sendUserMessage(
        query,
        newHistory,
        (partial) => {
          setStreamingContent(partial);
        }
      );

      const assistantMessage: ZakkyMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.reply,
        timestamp: new Date(),
        actions: response.actions,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Speak response if voice output is active
      if (isVoiceOutputEnabled) {
        speak(response.reply, assistantMessage.id);
      }
    } catch {
      const errorMessage: ZakkyMessage = {
        id: `assistant-error-${Date.now()}`,
        role: "assistant",
        content:
          "I encountered an error processing your query. Please contact our enterprise team directly at info@zakeemsolutions.com or try again in a moment.",
        timestamp: new Date(),
        actions: [{ label: "Contact Sales", href: "/contact" }],
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setStreamingContent(null);
    }
  };

  const handleReset = () => {
    stopListening();
    stopSpeaking();
    zakkyService.clearPersistedMessages();
    setMessages([zakkyService.getInitialGreeting()]);
    setStreamingContent(null);
    setInputError(null);
    setShowTopicExplorer(false);
    setIsLoading(false);
  };

  const activeCategory =
    ZAKKY_PROMPT_CATEGORIES.find((c) => c.id === selectedCategoryId) ||
    ZAKKY_PROMPT_CATEGORIES[0];

  return (
    <div
      className={cn(
        "fixed transition-all duration-300",
        isOpen
          ? "bottom-2 sm:bottom-4 md:bottom-8 right-2 sm:right-4 md:right-8 z-50"
          : "bottom-20 right-4 sm:right-6 md:bottom-8 md:right-8 z-40",
        !isOpen && isMobileHidden
          ? "max-md:translate-y-28 max-md:opacity-0 max-md:pointer-events-none"
          : "max-md:translate-y-0 max-md:opacity-100 max-md:pointer-events-auto"
      )}
    >
      {/* 1. FLOATING LAUNCHER BUTTON */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={cn(
            "group relative flex items-center gap-2 md:gap-3 pl-2 pr-3.5 md:pl-3 md:pr-4 py-1.5 md:py-2.5 rounded-full shadow-2xl transition-all duration-300 backdrop-blur-xl hover:scale-[1.03] active:scale-[0.98]",
            isDark
              ? "bg-[#081c38]/90 hover:bg-[#0c2850] text-white border border-[#e57804]/40 hover:border-[#e57804] hover:shadow-[0_0_25px_rgba(229,120,4,0.35)]"
              : "bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 shadow-xl shadow-slate-200/60 hover:border-[#e57804]/60 hover:shadow-slate-300/80"
          )}
          aria-label="Open ZakkyAI Assistant"
        >
          {/* Avatar / Icon Container */}
          <div className="relative w-7 h-7 md:w-8 md:h-8 rounded-full overflow-hidden bg-white border border-[#e57804]/40 flex items-center justify-center shrink-0 p-0.5 shadow-sm">
            <img
              src="/assets/logos/zakky-ai.png"
              alt="ZakkyAI"
              width={32}
              height={32}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain"
              onError={(e) => {
                // Fallback to bot icon if image fails to load
                e.currentTarget.style.display = "none";
                e.currentTarget.parentElement?.querySelector(".fallback-bot")?.classList.remove("hidden");
              }}
            />
            <Bot className="fallback-bot hidden w-4 h-4 text-[#e57804]" />
            {/* Operational status indicator dot */}
            <span className="absolute bottom-0 right-0 w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#081c38]" />
          </div>

          {/* Mobile Label: round button with logo and label "ask zakkyAI" */}
          <div className="md:hidden flex items-center">
            <span
              className={cn(
                "text-xs font-semibold tracking-tight group-hover:text-[#e57804] transition-colors whitespace-nowrap",
                isDark ? "text-white" : "text-slate-900"
              )}
            >
              ask zakkyAI
            </span>
          </div>

          {/* Desktop Label: Full title & subtitle */}
          <div className="hidden md:block text-left">
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "text-xs font-extrabold tracking-tight group-hover:text-[#e57804] transition-colors",
                  isDark ? "text-white" : "text-slate-900"
                )}
              >
                ZakkyAI
              </span>
              <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-[#e57804]/20 text-[#e57804] border border-[#e57804]/30">
                AI
              </span>
            </div>
            <p className={cn("text-[10px] font-mono", isDark ? "text-slate-300" : "text-slate-500")}>
              Ask Zakeem Solutions
            </p>
          </div>
        </button>
      )}

      {/* 2. CHAT WINDOW DIALOG */}
      {isOpen && (
        <div
          className={cn(
            "w-[calc(100vw-1rem)] sm:w-[420px] max-w-[440px] h-[560px] max-h-[calc(100vh-2rem)] sm:max-h-[84vh]",
            "backdrop-blur-2xl border rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200",
            isDark
              ? "bg-[#07172e]/95 border-white/15 text-white shadow-black/80"
              : "bg-white/95 border-slate-200 text-slate-900 shadow-slate-300/60"
          )}
          role="dialog"
          aria-label="ZakkyAI Chat Window"
        >
          {/* Header */}
          <div
            className={cn(
              "px-5 py-4 border-b flex items-center justify-between shrink-0",
              isDark ? "border-white/10 bg-[#0a2040]/80 text-white" : "border-slate-200 bg-slate-50 text-slate-900"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9 rounded-full overflow-hidden bg-white border border-[#e57804]/50 flex items-center justify-center shrink-0 p-0.5 shadow-sm">
                <img
                  src="/assets/logos/zakky-ai.png"
                  alt="ZakkyAI"
                  width={36}
                  height={36}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <Bot className="w-4 h-4 text-[#e57804]" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#0a2040]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className={cn("text-sm font-extrabold", isDark ? "text-white" : "text-slate-900")}>ZakkyAI</span>
                  <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                    Online
                  </span>
                </div>
                <p className={cn("text-[11px] font-mono", isDark ? "text-slate-300" : "text-slate-500")}>
                  Zakeem Solutions Digital Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowTopicExplorer((prev) => !prev)}
                title="Browse 14 Guided Topic Categories"
                aria-expanded={showTopicExplorer}
                className={cn(
                  "px-2 py-1.5 rounded-lg text-[11px] font-mono font-semibold flex items-center gap-1 transition-colors cursor-pointer",
                  showTopicExplorer
                    ? "bg-[#e57804] text-white"
                    : isDark
                    ? "text-amber-300 bg-white/5 hover:bg-white/10"
                    : "text-[#cf6a02] bg-[#e57804]/10 hover:bg-[#e57804]/20"
                )}
                aria-label="Browse guided prompt topics"
              >
                <Compass className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Topics</span>
              </button>
              <button
                type="button"
                onClick={toggleVoiceOutput}
                title={isVoiceOutputEnabled ? "Voice Output Active (Click to Mute)" : "Voice Output Muted (Click to Enable)"}
                className={cn(
                  "p-1.5 rounded-lg transition-colors cursor-pointer",
                  isVoiceOutputEnabled
                    ? "text-[#e57804] bg-[#e57804]/15 hover:bg-[#e57804]/25"
                    : isDark
                    ? "text-slate-400 hover:text-white hover:bg-white/10"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-200"
                )}
                aria-label={isVoiceOutputEnabled ? "Mute Voice Output" : "Enable Voice Output"}
              >
                {isVoiceOutputEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Reset Conversation"
                className={cn(
                  "p-1.5 rounded-lg transition-colors",
                  isDark ? "text-slate-400 hover:text-white hover:bg-white/10" : "text-slate-500 hover:text-slate-900 hover:bg-slate-200"
                )}
                aria-label="Reset Conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Minimize Window"
                className={cn(
                  "p-1.5 rounded-lg transition-colors",
                  isDark ? "text-slate-400 hover:text-white hover:bg-white/10" : "text-slate-500 hover:text-slate-900 hover:bg-slate-200"
                )}
                aria-label="Minimize"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close"
                className={cn(
                  "p-1.5 rounded-lg transition-colors",
                  isDark ? "text-slate-400 hover:text-white hover:bg-white/10" : "text-slate-500 hover:text-slate-900 hover:bg-slate-200"
                )}
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Thread */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={cn("flex flex-col", isUser ? "items-end" : "items-start")}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed",
                      isUser
                        ? "bg-[#e57804] text-white font-medium rounded-tr-none shadow-md shadow-[#e57804]/20 btn-keep-white whitespace-pre-line"
                        : isDark
                        ? "bg-[#091f3e] text-slate-200 border border-white/10 rounded-tl-none shadow-lg"
                        : "bg-slate-100 text-slate-800 border border-slate-200 rounded-tl-none shadow-xs"
                    )}
                  >
                    {isUser ? (
                      msg.content
                    ) : (
                      <ZakkyMarkdownRenderer
                        content={msg.content}
                        isDark={isDark}
                        onNavigate={() => setIsOpen(false)}
                      />
                    )}
                  </div>

                  {/* Actions / CTA Links */}
                  {!isUser && msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {msg.actions.map((act, i) => {
                        const isExt = act.href.startsWith("http");
                        if (isExt) {
                          return (
                            <a
                              key={i}
                              href={act.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={cn(
                                "inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded-lg border transition-colors",
                                isDark
                                  ? "bg-white/5 hover:bg-white/10 border-white/15 text-white"
                                  : "bg-white hover:bg-slate-100 border-slate-300 text-slate-800 shadow-2xs"
                              )}
                            >
                              <span>{act.label}</span>
                              <ExternalLink className="w-3 h-3 text-[#e57804]" />
                            </a>
                          );
                        }
                        return (
                          <Link
                            key={i}
                            to={act.href}
                            onClick={() => setIsOpen(false)}
                            className={cn(
                              "inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded-lg border transition-colors",
                              isDark
                                ? "bg-[#e57804]/15 hover:bg-[#e57804]/25 border-[#e57804]/40 text-[#e57804] hover:text-white"
                                : "bg-[#e57804]/10 hover:bg-[#e57804]/20 border-[#e57804]/30 text-[#e57804] hover:text-[#cf6a02]"
                            )}
                          >
                            <span>{act.label}</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center gap-2 mt-1 px-1">
                    <span className="text-[10px] font-mono text-slate-500">
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {!isUser && (
                      <button
                        type="button"
                        onClick={() => {
                          if (isSpeaking && speakingMessageId === msg.id) {
                            stopSpeaking();
                          } else {
                            speak(msg.content, msg.id);
                          }
                        }}
                        title={isSpeaking && speakingMessageId === msg.id ? "Stop reading aloud" : "Listen to answer"}
                        className={cn(
                          "inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded transition-colors cursor-pointer",
                          isSpeaking && speakingMessageId === msg.id
                            ? "text-[#e57804] bg-[#e57804]/10 font-semibold"
                            : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                        )}
                        aria-label={isSpeaking && speakingMessageId === msg.id ? "Stop voice playback" : "Play voice response"}
                      >
                        {isSpeaking && speakingMessageId === msg.id ? (
                          <>
                            <VolumeX className="w-3 h-3 text-[#e57804] animate-pulse" />
                            <span>Stop</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3 h-3 text-slate-400 hover:text-[#e57804]" />
                            <span>Listen</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Live Streaming Response Bubble */}
            {streamingContent !== null && (
              <div className="flex flex-col items-start">
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl rounded-tl-none px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-lg border",
                    isDark
                      ? "bg-[#091f3e] text-slate-200 border-[#e57804]/30"
                      : "bg-slate-100 text-slate-800 border-[#e57804]/40"
                  )}
                >
                  {streamingContent ? (
                    <>
                      <ZakkyMarkdownRenderer
                        content={streamingContent}
                        isDark={isDark}
                        onNavigate={() => setIsOpen(false)}
                      />
                      <span className="inline-block w-1.5 h-4 ml-1 bg-[#e57804] animate-pulse align-middle" />
                    </>
                  ) : (
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#e57804] animate-pulse" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#e57804] animate-pulse delay-150" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#e57804] animate-pulse delay-300" />
                      <span className="ml-1 text-xs">Synthesizing verified response...</span>
                    </span>
                  )}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Guided Prompt Explorer (14 Organised Categories — accessible anytime without losing conversation) */}
          {showTopicExplorer && !isLoading && (
            <div
              data-testid="zakky-topic-explorer"
              className={cn(
                "px-3.5 py-3 border-t max-h-[215px] flex flex-col gap-2.5 shrink-0",
                isDark ? "border-white/10 bg-[#051325]/95" : "border-slate-200 bg-slate-50"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#e57804] font-semibold flex items-center gap-1.5">
                  <Compass className="w-3 h-3" />
                  <span>Guided Topics ({ZAKKY_PROMPT_CATEGORIES.length})</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowTopicExplorer(false)}
                  aria-label="Collapse guided topics"
                  className={cn(
                    "text-[10px] font-mono flex items-center gap-0.5 cursor-pointer",
                    isDark ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-slate-900"
                  )}
                >
                  <span>Hide</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>

              {/* Category Pills */}
              <div
                role="tablist"
                aria-label="ZakkyAI prompt categories"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
              >
                {ZAKKY_PROMPT_CATEGORIES.map((cat) => {
                  const selected = cat.id === activeCategory.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className={cn(
                        "text-[11px] font-mono px-2.5 py-1 rounded-full border whitespace-nowrap transition-colors cursor-pointer shrink-0",
                        selected
                          ? "bg-[#e57804] text-white border-[#e57804]"
                          : isDark
                          ? "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                      )}
                    >
                      {cat.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Selected Category Prompts */}
              <div className="overflow-y-auto space-y-1.5 pr-1">
                <p className={cn("text-[10px]", isDark ? "text-slate-400" : "text-slate-500")}>
                  {activeCategory.description}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeCategory.prompts.map((promptText) => (
                    <button
                      key={promptText}
                      type="button"
                      onClick={() => handleSend(promptText)}
                      className={cn(
                        "text-left text-[11px] px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer",
                        isDark
                          ? "bg-white/5 hover:bg-[#e57804]/20 text-slate-200 hover:text-white border-white/10 hover:border-[#e57804]/40"
                          : "bg-white hover:bg-[#e57804]/10 text-slate-700 hover:text-slate-950 border-slate-200 hover:border-[#e57804]/40"
                      )}
                    >
                      {promptText}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Introductory Quick-Start Prompts (shown on fresh chat when explorer is collapsed) */}
          {!showTopicExplorer && messages.length <= 1 && !streamingContent && (
            <div
              className={cn(
                "px-3.5 py-2 border-t overflow-x-auto no-scrollbar flex items-center gap-1.5 shrink-0",
                isDark ? "border-white/5 bg-[#051325]/60" : "border-slate-200 bg-slate-50"
              )}
            >
              <button
                type="button"
                onClick={() => setShowTopicExplorer(true)}
                className="text-[10px] font-mono uppercase tracking-wider shrink-0 flex items-center gap-1 px-2 py-1 rounded-full bg-[#e57804]/15 text-[#e57804] border border-[#e57804]/30 hover:bg-[#e57804]/25 cursor-pointer"
              >
                <MessageSquare className="w-3 h-3" />
                <span>14 Topics</span>
              </button>
              {ZAKKY_INTRO_PROMPTS.map((sug, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSend(sug)}
                  className={cn(
                    "text-[11px] px-2.5 py-1 rounded-full border whitespace-nowrap transition-colors cursor-pointer",
                    isDark
                      ? "bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border-white/10"
                      : "bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-950 border-slate-200 shadow-2xs"
                  )}
                >
                  {sug}
                </button>
              ))}
            </div>
          )}

          {/* Custom Natural-Language Composer Bar */}
          <div
            className={cn(
              "p-3 border-t shrink-0",
              isDark ? "border-white/10 bg-[#06172f]" : "border-slate-200 bg-slate-50"
            )}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-end gap-2"
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={MAX_ZAKKY_MESSAGE_LENGTH + 40}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (inputError) setInputError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  isListening
                    ? "Listening... Speak now into microphone..."
                    : "Ask any custom question (Enter to send, Shift+Enter new line)..."
                }
                disabled={isLoading}
                aria-label="Ask ZakkyAI a custom question"
                className={cn(
                  "flex-1 resize-none max-h-24 min-h-[44px] border rounded-xl px-3.5 py-2.5 text-xs sm:text-sm transition-colors disabled:opacity-50 focus:outline-none focus:border-[#e57804]",
                  isListening && "border-[#e57804] ring-2 ring-[#e57804]/40 animate-pulse",
                  isDark
                    ? "bg-black/40 border-white/10 text-white placeholder-slate-400"
                    : "bg-white border-slate-200 text-slate-900 placeholder-slate-400"
                )}
              />

              {/* Voice Input Microphone Button */}
              {hasRecognitionSupport && (
                <button
                  type="button"
                  onClick={() => {
                    if (isListening) {
                      stopListening();
                    } else {
                      startListening();
                    }
                  }}
                  disabled={isLoading}
                  title={isListening ? "Listening... Click to stop" : "Speak to ZakkyAI (Microphone)"}
                  className={cn(
                    "min-w-[44px] min-h-[44px] p-2.5 flex items-center justify-center rounded-xl transition-all shrink-0 cursor-pointer border",
                    isListening
                      ? "bg-[#e57804] text-white border-[#e57804] shadow-lg shadow-[#e57804]/40 animate-pulse ring-2 ring-[#e57804]/60"
                      : isDark
                      ? "bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white"
                      : "bg-white hover:bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-950 shadow-2xs"
                  )}
                  aria-label={isListening ? "Stop voice listening" : "Start voice listening"}
                >
                  {isListening ? (
                    <Mic className="w-4 h-4 text-white" />
                  ) : (
                    <Mic className="w-4 h-4 text-[#e57804]" />
                  )}
                </button>
              )}

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="min-w-[44px] min-h-[44px] p-2.5 flex items-center justify-center rounded-xl bg-[#e57804] hover:bg-[#ff890a] disabled:opacity-40 disabled:hover:bg-[#e57804] text-white transition-colors shrink-0 shadow-lg shadow-[#e57804]/20 btn-keep-white cursor-pointer"
                aria-label="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            {(inputError || input.length > MAX_ZAKKY_MESSAGE_LENGTH - 150) && (
              <div className="flex items-center justify-between text-[10px] font-mono mt-1.5 px-1">
                <span className="text-rose-400">{inputError || ""}</span>
                <span
                  className={cn(
                    input.length > MAX_ZAKKY_MESSAGE_LENGTH ? "text-rose-400 font-bold" : "text-slate-400"
                  )}
                >
                  {input.length}/{MAX_ZAKKY_MESSAGE_LENGTH}
                </span>
              </div>
            )}

            {voiceError && (
              <p className="text-[10px] font-mono text-amber-400 mt-1.5 px-1">
                {voiceError}
              </p>
            )}

            <div
              className={cn(
                "flex items-center justify-between text-[10px] font-mono mt-2 px-1",
                isDark ? "text-slate-400" : "text-slate-500"
              )}
            >
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                <span>Grounded in Verified Website Data</span>
              </span>
              <span>NGN (₦) • Press Enter</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
