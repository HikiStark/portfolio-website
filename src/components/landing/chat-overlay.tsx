"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { HikiFace, type Mood } from "@/components/pixel/hiki-face";
import { Glyph } from "@/components/pixel/sprite";
import { profile } from "@/content/cv";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const FAILED = `I can't answer right now. Email me instead: ${profile.email}`;
const SUGGESTIONS = ["What are you building now?", "What did you do for InvestAZ?", "Are you open to new roles?"];

export function ChatOverlay() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  async function handleSend(question = input) {
    const text = question.trim();
    if (!text || isLoading) return;

    const userMessage: Message = { role: "user", content: text };
    const history = [...messages, userMessage].filter((m) => m.content && m.content !== FAILED);
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (!res.ok) throw new Error("Failed");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let content = "";
      let finished = !reader;
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
      const show = (text: string) =>
        setMessages((prev) => [...prev.slice(0, -1), { role: "assistant", content: text }]);

      // The answer appears at the pace of quick speech, so the face has time to say it.
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const speak = async () => {
        let shown = 0;
        while (!finished || shown < content.length) {
          await new Promise((next) => setTimeout(next, 30));
          if (shown === content.length) continue;
          shown = still ? content.length : Math.min(content.length, shown + 2 + Math.floor((content.length - shown) / 150));
          show(content.slice(0, shown));
        }
      };
      const read = async () => {
        try {
          while (reader) {
            const { done, value } = await reader.read();
            if (done) break;
            content += decoder.decode(value, { stream: true });
          }
        } finally {
          finished = true;
        }
      };
      await Promise.all([read(), speak()]);
      // The stream ends without text when the model provider fails.
      if (!content.trim()) throw new Error("Empty answer");
    } catch {
      setMessages((prev) => [
        ...prev.filter((m) => m.role === "user" || m.content.trim()),
        { role: "assistant", content: FAILED },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function open() {
    setIsOpen(true);
    // On touch screens this would throw the keyboard over the page.
    if (window.matchMedia("(pointer: fine)").matches) requestAnimationFrame(() => inputRef.current?.focus());
  }

  function close() {
    setIsOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus({ preventScroll: true }));
  }

  const onEscape = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === "Escape") close();
  });
  useEffect(() => {
    if (!isOpen) return;
    const listener = (e: KeyboardEvent) => onEscape(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [isOpen]);

  const last = messages[messages.length - 1];
  const answering = isLoading && last?.role === "assistant" && last.content !== "";
  const mood: Mood = answering ? "talking" : isLoading ? "thinking" : input ? "reading" : "idle";
  const status = isLoading ? (answering ? "Answering" : "Thinking") : "Ask about my work";

  if (!isOpen) {
    return (
      <div className="pixel-corners fixed right-3 bottom-3 z-40 bg-white p-[3px] sm:right-6 sm:bottom-6">
        <button
          ref={launcherRef}
          type="button"
          onClick={open}
          data-cursor="none"
          className="pixel-corners group flex h-14 items-stretch bg-ink text-[15px] font-medium whitespace-nowrap text-white transition-colors hover:bg-brand focus-visible:bg-brand focus-visible:outline-none"
        >
          <span className="flex w-14 items-end justify-center bg-brand transition-colors group-hover:bg-ink">
            <HikiFace mood="idle" className="h-[51px] w-[48px]" />
          </span>
          <span className="flex items-center pr-5 pl-4">Ask Hiki</span>
        </button>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Ask Hiki"
      data-cursor="none"
      className="pixel-corners fixed right-3 bottom-3 left-3 z-40 bg-white p-[3px] animate-in duration-200 ease-[steps(5)] slide-in-from-bottom-16 sm:right-6 sm:bottom-6 sm:left-auto sm:w-[400px]"
    >
      <div className="pixel-corners bg-ink p-[3px]">
        <div className="pixel-corners flex max-h-[min(620px,calc(100dvh-40px))] flex-col bg-white">
          <div className="flex h-[76px] shrink-0 items-stretch bg-brand text-white">
            <HikiFace mood={mood} progress={input.length / 44} className="ml-3 h-[68px] w-[64px] cursor-pointer self-end" />
            <div className="flex min-w-0 flex-1 flex-col justify-center pl-3">
              <p className="text-[19px] leading-tight tracking-[-0.02em]">Ask Hiki</p>
              <p className="mt-0.5 text-[13.5px] text-white/85" aria-live="polite">
                {status}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close chat"
              className="flex w-16 items-center justify-center transition-colors hover:bg-ink focus-visible:bg-ink focus-visible:outline-none"
            >
              <Glyph name="close" className="size-[18px]" />
            </button>
          </div>

          <div ref={scrollAreaRef} className="pixel-paper min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
            {messages.length === 0 ? (
              <ul className="flex flex-col items-start gap-2">
                {SUGGESTIONS.map((question) => (
                  <li key={question}>
                    <button
                      type="button"
                      onClick={() => handleSend(question)}
                      className="pixel-corners bg-hover px-4 py-3 text-left text-[15px] leading-tight text-ink transition-colors hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white focus-visible:outline-none"
                    >
                      {question}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div role="log" className="flex flex-col gap-2.5">
                {messages.map((msg, i) => (
                  <p
                    key={i}
                    className={cn(
                      "pixel-corners max-w-[88%] px-4 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap",
                      msg.role === "assistant" ? "self-start bg-hover text-ink" : "self-end bg-brand text-white",
                    )}
                  >
                    {msg.content || <Dots />}
                  </p>
                ))}
                {isLoading && last?.role === "user" && (
                  <p className="pixel-corners self-start bg-hover px-4 py-2.5 text-[15px] leading-relaxed text-ink">
                    <Dots />
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Every letter adds a pixel to the strip. */}
          <div aria-hidden className="h-[7px] shrink-0 border-t-[3px] border-ink bg-ink">
            <div
              className="pixel-bar h-[7px] bg-hot transition-[width] duration-100 ease-[steps(2)]"
              style={{ width: `${Math.min(input.length * 7, 394)}px` }}
            />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex h-[58px] shrink-0 items-stretch pt-[3px]"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a question"
              aria-label="Message Hiki"
              className="min-w-0 flex-1 bg-transparent pl-4 text-[16px] text-ink caret-signal placeholder:text-subtle focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={isLoading || !input.trim()}
              className="flex w-[60px] items-center justify-center bg-brand text-white transition-colors hover:bg-ink focus-visible:bg-ink focus-visible:outline-none disabled:bg-hover disabled:text-subtle"
            >
              <Glyph name="send" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Dots() {
  return (
    <span role="img" aria-label="Writing" className="inline-flex gap-1.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-2 animate-bounce bg-current motion-reduce:animate-none"
          style={{ animationDelay: `${i * 120}ms`, animationTimingFunction: "steps(3)" }}
        />
      ))}
    </span>
  );
}
