"use client";

import { Bot, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { FAQ_SUGGESTIONS } from "@/lib/constants";
import { cn, extractErrorMessage } from "@/lib/utils";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  provider?: string;
}

const WELCOME_MESSAGE =
  "Hi, I'm the PulseLink guide. Ask me about who can donate, how to prepare, what happens during donation, or how to care for yourself afterwards. I share general information only — for personal medical advice, please speak with a doctor or the blood bank team.";

const DISCLAIMER_FOOTER = "General information only · Not a substitute for a doctor. Emergency? Call 999.";

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, role: "assistant", content: WELCOME_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [unread, setUnread] = useState(true);
  const idRef = useRef(2);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setUnread(false);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 180);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, open]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;

    const userMessage: ChatMessage = { id: idRef.current++, role: "user", content: text };
    const history = messages
      .filter((message) => message.id !== 1)
      .slice(-6)
      .map((message) => ({ role: message.role, content: message.content }));

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setSending(true);

    try {
      const data = await api.post<{ reply: string; provider: string; disclaimer: string }>(
        "/chat",
        { message: text, history },
        { auth: false },
      );
      setMessages((current) => [
        ...current,
        { id: idRef.current++, role: "assistant", content: data.reply, provider: data.provider },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: idRef.current++,
          role: "assistant",
          content: `${extractErrorMessage(error, "I couldn't answer that just now.")} Please try again in a moment, or ask a doctor or the blood bank team for personal advice.`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {open ? (
        <section
          aria-label="PulseLink blood donation guide"
          className="fixed bottom-24 right-4 z-[95] flex h-[min(620px,calc(100vh-8rem))] w-[calc(100vw-2rem)] animate-pop flex-col overflow-hidden rounded-[1.75rem] border border-line bg-cream shadow-lift sm:right-6 sm:w-[400px]"
        >
          <header className="relative overflow-hidden bg-oxblood px-5 py-4 text-cream">
            <div className="surface-dots pointer-events-none absolute inset-0 opacity-60" aria-hidden />
            <div className="relative flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-coral text-oxblood-deep">
                <Bot className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 font-display text-xl leading-tight text-cream">
                  Pulse Guide
                  <Sparkles className="size-3.5 text-gold" aria-hidden />
                </p>
                <p className="text-[11px] font-semibold text-rose/70">
                  Blood donation questions, answered simply
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex size-9 items-center justify-center rounded-full bg-white/10 text-cream transition hover:bg-white/20"
                aria-label="Close chat"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          </header>

          <div
            ref={scrollRef}
            className="flex-1 space-y-3.5 overflow-y-auto bg-[#fbf7f0] px-4 py-4"
            aria-live="polite"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[86%] whitespace-pre-line text-[13px] leading-6",
                    message.role === "user"
                      ? "rounded-2xl rounded-br-md bg-oxblood px-4 py-2.5 font-medium text-cream"
                      : "rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3 text-ink/85 shadow-sm",
                  )}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {sending ? (
              <div className="flex justify-start">
                <div
                  className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3.5 shadow-sm"
                  aria-label="Pulse Guide is typing"
                >
                  <span className="size-1.5 animate-bounce rounded-full bg-crimson [animation-delay:-0.25s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-crimson [animation-delay:-0.1s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-crimson" />
                </div>
              </div>
            ) : null}
          </div>

          {messages.length <= 1 ? (
            <div className="flex flex-wrap gap-1.5 border-t border-line/70 bg-cream px-4 py-3">
              {FAQ_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void sendMessage(suggestion)}
                  className="rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-oxblood transition hover:border-crimson/40 hover:bg-rose"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          ) : null}

          <form onSubmit={onSubmit} className="border-t border-line bg-cream px-4 pb-3 pt-3">
            <div className="flex items-center gap-2">
              <label htmlFor="chatbot-input" className="sr-only">
                Ask about blood donation
              </label>
              <input
                id="chatbot-input"
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about eligibility, preparation…"
                maxLength={600}
                disabled={sending}
                className="input h-11 rounded-full px-4 py-2 text-[13px]"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-crimson text-white shadow-[0_10px_20px_-10px_rgba(201,32,60,0.8)] transition hover:bg-[#b01a34] disabled:cursor-not-allowed disabled:opacity-45"
                aria-label="Send message"
              >
                <Send className="size-4" aria-hidden />
              </button>
            </div>
            <p className="mt-2 text-center text-[10px] font-semibold leading-4 text-muted">
              {DISCLAIMER_FOOTER}
            </p>
          </form>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close blood donation guide" : "Open blood donation guide"}
        aria-expanded={open}
        className="fixed bottom-5 right-4 z-[96] flex items-center gap-2.5 rounded-full bg-oxblood py-2 pl-2 pr-4 text-cream shadow-lift transition hover:-translate-y-0.5 hover:bg-oxblood-deep sm:bottom-6 sm:right-6"
      >
        <span className="relative flex size-10 items-center justify-center rounded-full bg-coral text-oxblood-deep">
          {!open && unread ? (
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-coral/70" aria-hidden />
          ) : null}
          {open ? (
            <X className="relative size-5" aria-hidden />
          ) : (
            <MessageCircle className="relative size-5" aria-hidden />
          )}
        </span>
        <span className="text-sm font-extrabold">{open ? "Close guide" : "Ask Pulse Guide"}</span>
      </button>
    </>
  );
}
