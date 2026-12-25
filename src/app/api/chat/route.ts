import Anthropic from "@anthropic-ai/sdk";
import { HIKI_SYSTEM_PROMPT } from "@/lib/system-prompt";
import { isSameOrigin } from "@/lib/same-origin";

const MAX_MESSAGES = 20;
const MAX_CHARS = 2000;

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const raw: unknown[] = Array.isArray(body?.messages) ? body.messages : [];

  // Only plain user/assistant turns; the system prompt stays server-side.
  const messages: Anthropic.MessageParam[] = raw
    .filter(
      (m): m is { role: "user" | "assistant"; content: string } =>
        typeof m === "object" &&
        m !== null &&
        ((m as { role?: unknown }).role === "user" || (m as { role?: unknown }).role === "assistant") &&
        typeof (m as { content?: unknown }).content === "string" &&
        (m as { content: string }).content.trim() !== "",
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  // The API needs a conversation that starts and ends with the visitor.
  while (messages[0]?.role === "assistant") messages.shift();
  if (messages.at(-1)?.role !== "user") {
    return Response.json({ error: "No messages" }, { status: 400 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("Chat error: ANTHROPIC_API_KEY not configured");
    return Response.json({ error: "Chat unavailable" }, { status: 503 });
  }

  const stream = new Anthropic().messages.stream(
    {
      model: process.env.ANTHROPIC_CHAT_MODEL ?? "claude-haiku-5-5",
      // Includes the model's thinking, so it is far above the short answers.
      max_tokens: 2048,
      output_config: { effort: "low" },
      system: [{ type: "text", text: HIKI_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages,
    },
    { signal: req.signal },
  );

  const encoder = new TextEncoder();
  const text = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const { stop_reason } = await stream.finalMessage();
        if (stop_reason !== "end_turn") console.warn("Chat stopped early:", stop_reason);
      } catch (error) {
        if (!req.signal.aborted) console.error("Chat stream error:", error);
      }
      // An empty answer makes the chat show the email address instead.
      try {
        controller.close();
      } catch {
        // The visitor already left.
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
