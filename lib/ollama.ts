import http from "node:http";
import { keepsakeJsonSchema } from "./keepsake";
import { SYSTEM_PROMPT } from "./prompts";

const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434";
const REQUEST_TIMEOUT_MS = 30 * 60 * 1000;

export function ollamaModel(): string {
  return process.env.OLLAMA_MODEL ?? "gemma:fast";
}

// Node's built-in fetch gives up after 5 minutes without response headers,
// which is shorter than a cold model load on a CPU-only machine.
// node:http has no such limit, so the wait is bounded only by REQUEST_TIMEOUT_MS.
function postJson(url: string, payload: unknown): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const data = JSON.stringify(payload);
    const req = http.request(
      {
        hostname: target.hostname,
        port: target.port,
        path: target.pathname,
        method: "POST",
        headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data) },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () =>
          resolve({ status: res.statusCode ?? 0, body: Buffer.concat(chunks).toString("utf8") }),
        );
        res.on("error", reject);
      },
    );
    req.setTimeout(REQUEST_TIMEOUT_MS, () => req.destroy(new Error("Ollama request timed out")));
    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

export async function generateKeepsakeJson(userMessage: string): Promise<unknown> {
  const res = await postJson(`${OLLAMA_URL}/api/chat`, {
    model: ollamaModel(),
    stream: false,
    think: false,
    format: keepsakeJsonSchema,
    options: { temperature: 0.2, num_ctx: 2048, num_predict: 512, use_mmap: true },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ],
  });
  if (res.status < 200 || res.status >= 300) {
    let detail = "";
    try {
      detail = (JSON.parse(res.body) as { error?: string }).error ?? "";
    } catch {}
    throw new Error(detail ? `Ollama returned ${res.status}: ${detail}` : `Ollama returned ${res.status}`);
  }
  const body = JSON.parse(res.body) as { message?: { content?: string } };
  return JSON.parse(body.message?.content ?? "{}");
}
