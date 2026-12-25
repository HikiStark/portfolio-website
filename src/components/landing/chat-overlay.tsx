"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { HikiFace, type Mood } from "@/components/pixel/hiki-face";
import { Glyph } from "@/components/pixel/sprite";
import { profile } from "@/content/cv";
import { cn } from "@/lib/utils";

interface Message {
  id?: string;
  role: "user" | "assistant";
  content: string;
  pending?: boolean;
}

type VoiceStatus = "idle" | "connecting" | "listening" | "speaking";

type VoiceSession = {
  pc: RTCPeerConnection;
  dc: RTCDataChannel;
  mic: MediaStream;
  audio: HTMLAudioElement;
  timer: number;
};

// Subset of OpenAI Realtime server events the bar reacts to.
type ServerEvent = {
  type: string;
  item_id?: string;
  delta?: string;
  transcript?: string;
  error?: { message?: string };
};

const VOICE_LIMIT_MS = 5 * 60 * 1000;
const FAILED = `I can't answer right now. Email me instead: ${profile.email}`;
const SUGGESTIONS = ["What are you building now?", "What did you do for InvestAZ?", "Are you open to new roles?"];
const GREETING = "Greet the visitor in one short sentence as Hiki and ask what they would like to know.";

export function ChatOverlay() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>("idle");
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<VoiceSession | null>(null);
  // Bumped on every start/stop so a slow connect can tell it was cancelled.
  const attemptRef = useRef(0);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  async function handleSend(question = input) {
    const text = question.trim();
    if (!text || isLoading) return;

    const userMessage: Message = { role: "user", content: text };
    const history = [...messages, userMessage]
      .filter((m) => !m.pending && m.content)
      .map(({ role, content }) => ({ role, content }));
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
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          content += decoder.decode(value, { stream: true });
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: "assistant", content };
            return updated;
          });
        }
      }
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

  function handleServerEvent(ev: ServerEvent) {
    switch (ev.type) {
      // Placeholder keeps the user's turn above the reply while it transcribes.
      case "input_audio_buffer.committed":
        setMessages((prev) => [...prev, { id: ev.item_id, role: "user", content: "", pending: true }]);
        break;
      case "conversation.item.input_audio_transcription.completed":
        setMessages((prev) =>
          prev.map((m) => (m.id === ev.item_id ? { ...m, content: ev.transcript?.trim() || "…", pending: false } : m)),
        );
        break;
      case "conversation.item.input_audio_transcription.failed":
        setMessages((prev) => prev.filter((m) => m.id !== ev.item_id));
        break;
      case "response.output_audio_transcript.delta":
        setMessages((prev) => {
          const i = prev.findIndex((m) => m.id === ev.item_id);
          if (i === -1) return [...prev, { id: ev.item_id, role: "assistant", content: ev.delta ?? "" }];
          const next = [...prev];
          next[i] = { ...next[i], content: next[i].content + (ev.delta ?? "") };
          return next;
        });
        break;
      case "response.output_audio_transcript.done":
        setMessages((prev) => prev.map((m) => (m.id === ev.item_id ? { ...m, content: ev.transcript ?? m.content } : m)));
        break;
      case "output_audio_buffer.started":
        setVoiceStatus("speaking");
        break;
      case "output_audio_buffer.stopped":
      case "output_audio_buffer.cleared":
        setVoiceStatus("listening");
        break;
      case "error":
        console.warn("Realtime error:", ev.error?.message);
        break;
    }
  }

  function stopConversation() {
    attemptRef.current++;
    const session = sessionRef.current;
    sessionRef.current = null;
    if (session) {
      window.clearTimeout(session.timer);
      session.dc.close();
      session.mic.getTracks().forEach((t) => t.stop());
      session.pc.close();
      session.audio.srcObject = null;
    }
    setVoiceStatus("idle");
  }

  async function startConversation() {
    if (sessionRef.current || voiceStatus !== "idle") return;
    const attempt = ++attemptRef.current;
    setVoiceStatus("connecting");

    let mic: MediaStream | null = null;
    let pc: RTCPeerConnection | null = null;
    const cancelled = () => attempt !== attemptRef.current;

    try {
      // Ask for the mic first so a denied prompt doesn't mint a session.
      mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (cancelled()) throw new Error("cancelled");

      const tokenRes = await fetch("/api/voice", { method: "POST" });
      if (!tokenRes.ok) throw new Error("Failed to create voice session");
      const { value } = (await tokenRes.json()) as { value: string };
      if (cancelled()) throw new Error("cancelled");

      pc = new RTCPeerConnection();
      const audio = document.createElement("audio");
      audio.autoplay = true;
      pc.ontrack = (e) => {
        audio.srcObject = e.streams[0];
      };
      for (const track of mic.getTracks()) pc.addTrack(track, mic);

      const dc = pc.createDataChannel("oai-events");
      dc.addEventListener("open", () => {
        if (cancelled()) return;
        setVoiceStatus("listening");
        dc.send(JSON.stringify({ type: "response.create", response: { instructions: GREETING } }));
      });
      dc.addEventListener("message", (e) => {
        if (!cancelled()) handleServerEvent(JSON.parse(e.data) as ServerEvent);
      });
      pc.addEventListener("connectionstatechange", () => {
        if (pc?.connectionState === "failed" || pc?.connectionState === "closed") stopConversation();
      });

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      const sdpRes = await fetch("https://api.openai.com/v1/realtime/calls", {
        method: "POST",
        body: offer.sdp,
        headers: { Authorization: `Bearer ${value}`, "Content-Type": "application/sdp" },
      });
      if (!sdpRes.ok) throw new Error("Failed to connect voice session");
      await pc.setRemoteDescription({ type: "answer", sdp: await sdpRes.text() });
      if (cancelled()) throw new Error("cancelled");

      const timer = window.setTimeout(stopConversation, VOICE_LIMIT_MS);
      sessionRef.current = { pc, dc, mic, audio, timer };
    } catch (err) {
      mic?.getTracks().forEach((t) => t.stop());
      pc?.close();
      if (cancelled()) return;
      console.warn("Voice error:", err);
      setVoiceStatus("idle");
      setMessages((prev) => [...prev, { role: "assistant", content: "Voice unavailable. Use text chat instead." }]);
    }
  }

  function handleVoiceToggle() {
    if (voiceStatus !== "idle") stopConversation();
    else startConversation();
  }

  function open() {
    setIsOpen(true);
    // On touch screens this would throw the keyboard over the page.
    if (window.matchMedia("(pointer: fine)").matches) requestAnimationFrame(() => inputRef.current?.focus());
  }

  /** Closing always ends a call, so the microphone is never on behind a closed panel. */
  function close() {
    stopConversation();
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

  // Release the mic and close the WebRTC session if the bar unmounts mid-call.
  const onUnmount = useEffectEvent(() => {
    if (sessionRef.current) stopConversation();
  });
  useEffect(() => () => onUnmount(), []);

  const inCall = voiceStatus !== "idle";
  const last = messages[messages.length - 1];
  const answering = isLoading && last?.role === "assistant" && last.content !== "";
  const mood: Mood =
    voiceStatus === "speaking" || answering
      ? "talking"
      : isLoading || voiceStatus === "connecting"
        ? "thinking"
        : input
          ? "reading"
          : "idle";
  const status = {
    idle: isLoading ? (answering ? "Answering" : "Thinking") : "Answers by text or voice",
    connecting: "Connecting",
    listening: "Listening, speak now",
    speaking: "Speaking",
  }[voiceStatus];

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
              <p className="mt-0.5 flex items-center gap-2 text-[13.5px] text-white/85" aria-live="polite">
                {inCall && <span className="size-2 shrink-0 animate-pulse bg-hot" />}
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
                      disabled={inCall}
                      className="pixel-corners bg-hover px-4 py-3 text-left text-[15px] leading-tight text-ink transition-colors hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white focus-visible:outline-none disabled:opacity-50"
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
                    key={msg.id ?? i}
                    className={cn(
                      "pixel-corners max-w-[88%] px-4 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap",
                      msg.role === "assistant" ? "self-start bg-hover text-ink" : "self-end bg-brand text-white",
                    )}
                  >
                    {msg.pending || !msg.content ? <Dots /> : msg.content}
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
              placeholder={inCall ? "On a call" : "Type a question"}
              aria-label="Message Hiki"
              disabled={inCall}
              className="min-w-0 flex-1 bg-transparent pl-4 text-[16px] text-ink caret-signal placeholder:text-subtle focus:outline-none disabled:opacity-50"
            />
            <button
              type="button"
              onClick={handleVoiceToggle}
              disabled={isLoading}
              aria-label={inCall ? "End voice conversation" : "Start voice conversation"}
              className={cn(
                "flex w-[56px] items-center justify-center transition-colors focus-visible:outline-none disabled:opacity-40",
                inCall
                  ? "bg-signal text-ink hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white"
                  : "text-ink hover:bg-hover focus-visible:bg-hover",
              )}
            >
              <Glyph name={inCall ? "stop" : "mic"} />
            </button>
            <button
              type="submit"
              aria-label="Send"
              disabled={isLoading || !input.trim() || inCall}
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
