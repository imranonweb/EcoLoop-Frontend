"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Bot,
  Loader2,
  Lock,
  LogIn,
  MessageSquareText,
  Minus,
  RotateCcw,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ChatMarkdown } from "@/components/chatbot/ChatMarkdown";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "Hi! I'm EcoBot, your Smart Waste & Recycling Assistant. Ask me which category fits an item, how materials are recycled, or how EcoLoop pickups work!",
};

const QUICK_PROMPTS = [
  "Which category fits plastic bottles & cans?",
  "How does EcoLoop's pickup process work?",
  "How are plastic, glass & metal recycled?",
  "Give me 5 household waste reduction tips",
];

const GUEST_QUICK_FAQS = [
  {
    q: "How much?",
    a: "Rates are per kilogram and vary by waste category. Visit Waste Categories or try the Estimator on the home page for live prices — final fees are always based on verified on-site weight.",
  },
  {
    q: "How it works?",
    a: "Book online → Admin assigns an Operator → Operator weighs at your door → Pay securely via Stripe → View your exact recyclable vs. non-recyclable sorting report.",
  },
  {
    q: "What's accepted?",
    a: "We collect multiple active streams including Plastic, Paper & Cardboard, Glass, Metals, E-Waste, and Organic waste. Check the Categories page for current accepted items.",
  },
  {
    q: "Cancel policy?",
    a: "You can cancel for free directly from your dashboard anytime while your request is Requested, Approved, or Scheduled — before collection starts.",
  },
];

export function EcoBot() {
  const { data: session, isPending } = useSession();
  const isAuthenticated = Boolean(session?.user);

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [guestFaqIdx, setGuestFaqIdx] = useState<number | null>(null);
  const [isMinimizedCue, setIsMinimizedCue] = useState(false);
  const [pillOffset, setPillOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isDraggingPill, setIsDraggingPill] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pillRef = useRef<HTMLButtonElement | null>(null);
  const pillOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragStateRef = useRef<{
    pointerId: number | null;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    baseLeft: number;
    baseTop: number;
    width: number;
    height: number;
    moved: boolean;
  }>({
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    originX: 0,
    originY: 0,
    baseLeft: 0,
    baseTop: 0,
    width: 0,
    height: 0,
    moved: false,
  });
  const suppressClickRef = useRef(false);

  const clampWithBounds = useCallback(
    (
      nextX: number,
      nextY: number,
      baseLeft: number,
      baseTop: number,
      width: number,
      height: number
    ) => {
      if (typeof window === "undefined") return { x: nextX, y: nextY };
      const pad = 12;
      const minX = pad - baseLeft;
      const maxX = window.innerWidth - pad - width - baseLeft;
      const minY = pad - baseTop;
      const maxY = window.innerHeight - pad - height - baseTop;

      return {
        x: Math.min(Math.max(nextX, minX), Math.max(minX, maxX)),
        y: Math.min(Math.max(nextY, minY), Math.max(minY, maxY)),
      };
    },
    []
  );

  // Keep dragged pill inside viewport when rotating mobile or resizing window
  useEffect(() => {
    const handleResize = () => {
      if (!pillRef.current) return;
      const rect = pillRef.current.getBoundingClientRect();
      const cur = pillOffsetRef.current;
      const clamped = clampWithBounds(
        cur.x,
        cur.y,
        rect.left - cur.x,
        rect.top - cur.y,
        rect.width,
        rect.height
      );
      pillOffsetRef.current = clamped;
      setPillOffset(clamped);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [clampWithBounds]);

  const handlePillPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    // Only primary mouse button or touch/pen contact
    if (e.pointerType === "mouse" && e.button !== 0) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const cur = pillOffsetRef.current;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: cur.x,
      originY: cur.y,
      baseLeft: rect.left - cur.x,
      baseTop: rect.top - cur.y,
      width: rect.width,
      height: rect.height,
      moved: false,
    };
  };

  const handlePillPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = dragStateRef.current;
    if (st.pointerId !== e.pointerId) return;

    const dx = e.clientX - st.startClientX;
    const dy = e.clientY - st.startClientY;

    if (!st.moved && Math.hypot(dx, dy) > 6) {
      st.moved = true;
      suppressClickRef.current = true;
      setIsDraggingPill(true);
    }

    if (st.moved) {
      const clamped = clampWithBounds(
        st.originX + dx,
        st.originY + dy,
        st.baseLeft,
        st.baseTop,
        st.width,
        st.height
      );
      pillOffsetRef.current = clamped;
      setPillOffset(clamped);
    }
  };

  const finishPillPointer = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = dragStateRef.current;
    if (st.pointerId !== e.pointerId) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const wasDragged = st.moved;
    dragStateRef.current.pointerId = null;
    dragStateRef.current.moved = false;
    setIsDraggingPill(false);

    if (wasDragged) {
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 80);
    }
  };

  const IDLE_MINIMIZE_MS = 45_000;

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const resetIdleTimer = useCallback(() => {
    clearIdleTimer();
    if (!isOpen || isLoading) return;
    idleTimerRef.current = setTimeout(() => {
      setIsOpen(false);
      setIsMinimizedCue(true);
    }, IDLE_MINIMIZE_MS);
  }, [clearIdleTimer, isLoading, isOpen]);

  // Auto-minimize EcoBot after 45s of inactivity when open
  useEffect(() => {
    if (isOpen && !isLoading) {
      resetIdleTimer();
    } else {
      clearIdleTimer();
    }
    return clearIdleTimer;
  }, [isOpen, isLoading, input, messages.length, guestFaqIdx, resetIdleTimer, clearIdleTimer]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, error]);

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      setIsMinimizedCue(false);
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, isAuthenticated]);

  const buildApiMessages = (list: ChatMessage[]) => {
    // Strip the initial local greeting so conversation turns start with user
    const withoutGreeting =
      list[0]?.content === INITIAL_MESSAGE.content ? list.slice(1) : list;
    return withoutGreeting.slice(-12);
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isLoading || !isAuthenticated) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: text },
    ];

    setMessages(nextMessages);
    setInput("");
    setError(null);
    setIsLoading(true);

    try {
      const data = await apiFetch<{
        success?: boolean;
        reply?: string;
        message?: string;
      }>("/api/ai/chat", {
        method: "POST",
        body: {
          messages: buildApiMessages(nextMessages),
        },
        timeoutMs: 30000,
      });

      if (!data.reply) {
        throw new Error(
          data.message || "Unable to get a response from EcoBot right now."
        );
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply as string },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error while contacting EcoBot. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleRetryLast = async () => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser || isLoading || !isAuthenticated) return;
    setError(null);
    setIsLoading(true);

    try {
      const data = await apiFetch<{
        reply?: string;
        message?: string;
      }>("/api/ai/chat", {
        method: "POST",
        body: { messages: buildApiMessages(messages) },
        timeoutMs: 30000,
      });

      if (!data.reply) {
        throw new Error(data.message || "Retry failed");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply as string },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Retry failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setError(null);
    setInput("");
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.section
            key="ecobot-raindrop-panel"
            initial={{
              clipPath: "circle(22px at calc(100% - 48px) calc(100% - 26px))",
              opacity: 0.75,
            }}
            animate={{
              clipPath: "circle(155% at calc(100% - 48px) calc(100% - 26px))",
              opacity: 1,
            }}
            exit={{
              clipPath: "circle(22px at calc(100% - 48px) calc(100% - 26px))",
              opacity: 0,
            }}
            transition={{
              duration: 0.46,
              ease: [0.22, 1, 0.36, 1],
            }}
            onPointerDown={resetIdleTimer}
            onKeyDown={resetIdleTimer}
            onTouchStart={resetIdleTimer}
            onFocusCapture={resetIdleTimer}
            aria-label="EcoBot Recycling Assistant"
            className="fixed bottom-5 sm:bottom-6 right-4 sm:right-6 z-50 flex h-[min(560px,76vh)] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-[#E2EAE5] bg-white/96 backdrop-blur-xl shadow-[0_28px_72px_-12px_rgba(11,38,30,0.32)] ring-1 ring-black/5"
          >
            {/* Expanding emerald water-ripple burst inside the chatbox on open */}
            <motion.span
              aria-hidden="true"
              initial={{ scale: 0.15, opacity: 0.7 }}
              animate={{ scale: 3.4, opacity: 0 }}
              exit={{ scale: 0.15, opacity: 0 }}
              transition={{ duration: 0.72, ease: "easeOut" }}
              className="pointer-events-none absolute -bottom-10 -right-10 z-30 h-40 w-40 rounded-full border-2 border-[#34D399]/70"
            />
            {/* Standard Header */}
            <div className="flex items-center justify-between bg-[#0B261E] px-4 py-3.5 text-white border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#10B981]/20 text-[#86EFAC] border border-[#34D399]/30">
                  <Bot className="h-5 w-5" />
                </span>
                <div className="leading-tight min-w-0">
                  <h3 className="font-heading text-base font-medium flex items-center gap-1.5">
                    EcoBot
                    <span className="h-2 w-2 rounded-full bg-[#34D399] animate-pulse" />
                  </h3>
                  <p className="text-[10.5px] text-white/65 truncate">
                    AI Recycling Assistant
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {isAuthenticated && messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleResetChat}
                    title="Clear conversation"
                    aria-label="Clear conversation"
                    className="rounded-full p-1.5 text-white/75 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setIsMinimizedCue(true);
                  }}
                  title="Minimize EcoBot"
                  aria-label="Minimize EcoBot"
                  className="rounded-full p-1.5 text-white/75 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
                >
                  <Minus className="h-4.5 w-4.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setIsMinimizedCue(false);
                  }}
                  title="Close EcoBot"
                  aria-label="Close EcoBot"
                  className="rounded-full p-1.5 text-white/75 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {isPending ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 bg-[#F6F8F7] p-6">
                <Loader2 className="h-6 w-6 animate-spin text-[#15803D]" />
                <p className="text-xs text-[#4B6358]">
                  Checking your session...
                </p>
              </div>
            ) : !isAuthenticated ? (
              <div className="flex-1 flex flex-col justify-between p-5 gap-4 bg-[#F6F8F7] overflow-y-auto">
                <div className="space-y-3.5">
                  <div className="flex items-center gap-3 rounded-2xl border border-[#E2EAE5] bg-white p-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#15803D]">
                      <Lock className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B261E]">
                        Quick Answers
                      </p>
                      <p className="text-xs text-[#4B6358]">
                        Sign in for live AI chat · Instant FAQs below
                      </p>
                    </div>
                  </div>

                  {/* Instant zero-API guest FAQ chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {GUEST_QUICK_FAQS.map((item, idx) => (
                      <button
                        key={item.q}
                        type="button"
                        onClick={() => setGuestFaqIdx(idx)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                          guestFaqIdx === idx
                            ? "border-[#15803D] bg-[#15803D] text-white"
                            : "border-[#BBF7D0] bg-white text-[#0B261E] hover:bg-[#ECFDF5]"
                        )}
                      >
                        {item.q}
                      </button>
                    ))}
                  </div>

                  {guestFaqIdx !== null && (
                    <div className="space-y-2.5 pt-1">
                      <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-[#0B261E] px-3.5 py-2 text-xs text-white">
                        {GUEST_QUICK_FAQS[guestFaqIdx].q}
                      </div>
                      <div className="mr-auto max-w-[92%] rounded-2xl rounded-bl-md border border-[#E2EAE5] bg-white px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#0B261E] shadow-2xs">
                        {GUEST_QUICK_FAQS[guestFaqIdx].a}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-3 border-t border-[#E2EAE5]">
                  <p className="text-[11px] text-center text-[#4B6358]">
                    Want custom sorting tips &amp; live rates?
                  </p>
                  <Button
                    asChild
                    variant="default"
                    className="w-full rounded-full"
                    onClick={() => setIsOpen(false)}
                  >
                    <Link href="/login">
                      <LogIn className="h-4 w-4" />
                      Sign In to Ask AI
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="w-full rounded-full"
                    onClick={() => setIsOpen(false)}
                  >
                    <Link href="/register">Create Customer Account</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F6F8F7]">
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-2xs",
                        msg.role === "user"
                          ? "ml-auto bg-[#0B261E] text-white rounded-br-md whitespace-pre-wrap"
                          : "mr-auto bg-white text-[#0B261E] border border-[#E2EAE5] rounded-bl-md"
                      )}
                    >
                      {msg.role === "assistant" ? (
                        <ChatMarkdown content={msg.content} />
                      ) : (
                        msg.content
                      )}
                    </div>
                  ))}

                  {messages.length === 1 && !isLoading && (
                    <div className="pt-1 space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4B6358] px-1">
                        Suggested questions
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => sendMessage(prompt)}
                            className="text-left rounded-full border border-[#BBF7D0] bg-white px-3 py-1.5 text-xs font-medium text-[#0B261E] hover:bg-[#ECFDF5] transition-colors cursor-pointer"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isLoading && (
                    <div className="mr-auto inline-flex items-center gap-2 rounded-2xl rounded-bl-md border border-[#E2EAE5] bg-white px-3.5 py-2.5 text-xs text-[#4B6358] shadow-2xs">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#15803D]" />
                      <span>EcoBot is thinking...</span>
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 space-y-2"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRetryLast}
                        className="inline-flex items-center gap-1 font-semibold text-red-800 hover:underline cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Retry message
                      </button>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Composer */}
                <form
                  onSubmit={handleSubmit}
                  className="border-t border-[#E2EAE5] bg-white p-3 flex items-center gap-2"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    maxLength={2000}
                    placeholder="Ask about recycling or pickup..."
                    disabled={isLoading}
                    className="min-w-0 flex-1 rounded-full border border-[#D2DFD8] bg-[#F6F8F7] px-4 py-2.5 text-sm text-[#0B261E] placeholder:text-[#4B6358]/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D] disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    aria-label="Send message"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#15803D] text-white shadow-sm hover:bg-[#166534] disabled:opacity-45 transition-colors cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Movable Floating Pill Button (works smoothly on both PC mouse & Mobile touch) */}
      {!isOpen && (
        <button
          ref={pillRef}
          type="button"
          onPointerDown={handlePillPointerDown}
          onPointerMove={handlePillPointerMove}
          onPointerUp={finishPillPointer}
          onPointerCancel={finishPillPointer}
          onClick={() => {
            if (suppressClickRef.current) return;
            setIsOpen(true);
            setIsMinimizedCue(false);
          }}
          style={{
            transform: `translate3d(${pillOffset.x}px, ${pillOffset.y}px, 0)`,
          }}
          aria-label="Open EcoBot assistant"
          className={cn(
            "fixed bottom-5 right-4 sm:right-6 z-50 inline-flex items-center gap-2 rounded-full bg-[#0B261E] px-4 sm:px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_36px_rgba(11,38,30,0.36)] border border-[#34D399]/35 hover:bg-[#12382c] transition-colors touch-none select-none",
            isDraggingPill ? "cursor-grabbing ring-2 ring-[#34D399]/70" : "cursor-grab",
            isMinimizedCue && "ring-2 ring-[#34D399]/60"
          )}
        >
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34D399] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#34D399]" />
          </span>
          <MessageSquareText className="h-4.5 w-4.5 shrink-0 text-[#86EFAC]" />
          <span className="whitespace-nowrap">Ask EcoBot</span>
        </button>
      )}
    </>
  );
}
