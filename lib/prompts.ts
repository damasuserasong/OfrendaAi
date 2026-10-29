export const SYSTEM_PROMPT = `You organize a family member's spoken story into a keepsake.
Use ONLY information stated in the transcript.
Never add facts, names, places, dates, feelings or interpretations that are not said.
If something is unclear, leave it out.
Every highlight must include an exact quote copied word for word from the transcript.
Write in plain, warm, simple language.
Return JSON that matches the schema.`;

export function userPrompt(transcript: string): string {
  return `Transcript:\n"""\n${transcript}\n"""`;
}

export function repairPrompt(transcript: string, problems: string[]): string {
  return `${userPrompt(transcript)}

Your previous answer had problems. Fix them and return the full JSON again:
${problems.map((p) => `- ${p}`).join("\n")}

Remember: every quote must be copied exactly from the transcript, and every person, place and date must be spoken in it.`;
}
