import { keepsakeJsonSchema } from "./keepsake";
import { SYSTEM_PROMPT } from "./prompts";

const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434";

export function ollamaModel(): string {
  const model = process.env.OLLAMA_MODEL;
  if (!model) {
    throw new Error("OLLAMA_MODEL is not set. Pull a Gemma tag and set it in .env.local.");
  }
  return model;
}

export async function generateKeepsakeJson(userMessage: string): Promise<unknown> {
  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: ollamaModel(),
      stream: false,
      format: keepsakeJsonSchema,
      options: { temperature: 0.2, num_ctx: 8192 },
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
