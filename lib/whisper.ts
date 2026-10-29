import fs from "node:fs";
import path from "node:path";
import type { Segment } from "./keepsake";

const WHISPER_URL = process.env.WHISPER_URL ?? "http://127.0.0.1:8765";

export interface Transcription {
  language: string;
  segments: Segment[];
}

export async function transcribe(filePath: string): Promise<Transcription> {
  const form = new FormData();
  const bytes = fs.readFileSync(filePath);
  form.append("file", new Blob([bytes]), path.basename(filePath));
  const res = await fetch(`${WHISPER_URL}/transcribe`, { method: "POST", body: form });
  if (!res.ok) throw new Error(`Speech sidecar returned ${res.status}`);
  return (await res.json()) as Transcription;
}
