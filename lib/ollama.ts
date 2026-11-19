import { keepsakeJsonSchema } from "./keepsake";
import { SYSTEM_PROMPT } from "./prompts";

const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434";

export function ollamaModel(): string {
  return process.env.OLLAMA_MODEL ?? "gemma:fast";
}

export async function generateKeepsakeJson(userMessage: string): Promise<unknown> {
  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(900000),
    body: JSON.stringify({
      model: ollamaModel(),
      stream: false,
      format: keepsakeJsonSchema,
      options: { temperature: 0.2, num_ctx: 2048, num_predict: 512 },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Ollama returned ${res.status}`);
  const body = (await res.json()) as { message?: { content?: string } };
  return JSON.parse(body.message?.content ?? "{}");
}
