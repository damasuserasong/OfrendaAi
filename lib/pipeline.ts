import { Keepsake, type Segment, type StoredKeepsake } from "./keepsake";
import { generateKeepsakeJson } from "./ollama";
import { repairPrompt, userPrompt } from "./prompts";
import {
  describeProblems,
  dropInvalid,
  findProblems,
  hasProblems,
  linkHighlights,
  transcriptText,
} from "./validate";

export type PipelineResult =
  | { ok: true; keepsake: StoredKeepsake }
  | { ok: false; reason: string };

async function attempt(prompt: string): Promise<Keepsake | string> {
  try {
    const parsed = Keepsake.safeParse(await generateKeepsakeJson(prompt));
    if (parsed.success) return parsed.data;
    return parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
  } catch (err) {
    return err instanceof Error ? err.message : "Generation failed";
  }
}

export async function buildKeepsake(segments: Segment[]): Promise<PipelineResult> {
  const transcript = transcriptText(segments);
  if (!transcript.trim()) return { ok: false, reason: "The recording had no speech to transcribe." };

  let result = await attempt(userPrompt(transcript));
  let problems: string[] = [];

  if (typeof result === "string") {
    problems = [`The JSON did not match the schema: ${result}`];
  } else if (hasProblems(findProblems(result, transcript))) {
    problems = describeProblems(findProblems(result, transcript));
  }

  if (problems.length > 0) {
    result = await attempt(repairPrompt(transcript, problems));
  }

  if (typeof result === "string") return { ok: false, reason: result };

  const cleaned = dropInvalid(result, findProblems(result, transcript));
  if (cleaned.highlights.length === 0) {
    return { ok: false, reason: "No highlight could be verified against the transcript." };
  }

  return {
    ok: true,
    keepsake: { ...cleaned, highlights: linkHighlights(cleaned, segments) },
  };
}
