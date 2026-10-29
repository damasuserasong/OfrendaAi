import type { Keepsake, LinkedHighlight, Segment } from "./keepsake";

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function transcriptText(segments: Segment[]): string {
  return segments.map((s) => s.text.trim()).join(" ");
}

export interface Problems {
  quotes: string[];
  people: string[];
  places: string[];
  dates: string[];
}

export function findProblems(keepsake: Keepsake, transcript: string): Problems {
  const haystack = normalize(transcript);
  const missing = (items: string[]) =>
    items.filter((item) => !haystack.includes(normalize(item)));
  return {
    quotes: missing(keepsake.highlights.map((h) => h.quote)),
    people: missing(keepsake.people),
    places: missing(keepsake.places),
    dates: missing(keepsake.dates),
  };
}

export function hasProblems(p: Problems): boolean {
  return (
    p.quotes.length + p.people.length + p.places.length + p.dates.length > 0
  );
}

export function describeProblems(p: Problems): string[] {
  return [
    ...p.quotes.map((q) => `Quote not found verbatim in the transcript: "${q}"`),
    ...p.people.map((x) => `Person not spoken in the transcript: "${x}"`),
    ...p.places.map((x) => `Place not spoken in the transcript: "${x}"`),
    ...p.dates.map((x) => `Date not spoken in the transcript: "${x}"`),
  ];
}

export function dropInvalid(keepsake: Keepsake, p: Problems): Keepsake {
  const bad = new Set(p.quotes);
  const keep = (items: string[], drop: string[]) =>
    items.filter((i) => !drop.includes(i));
  return {
    ...keepsake,
    highlights: keepsake.highlights.filter((h) => !bad.has(h.quote)),
    people: keep(keepsake.people, p.people),
    places: keep(keepsake.places, p.places),
    dates: keep(keepsake.dates, p.dates),
  };
}

export function linkHighlights(
  keepsake: Keepsake,
  segments: Segment[],
): LinkedHighlight[] {
  const normalized = segments.map((s) => normalize(s.text));
  const offsets: number[] = [];
  let joined = "";
  normalized.forEach((text, i) => {
    if (i > 0) joined += " ";
    offsets[i] = joined.length;
    joined += text;
  });

  return keepsake.highlights.map((h) => {
    const at = joined.indexOf(normalize(h.quote));
    let index = 0;
    for (let i = 0; i < offsets.length; i++) {
      if (offsets[i] <= at) index = i;
    }
    return {
      label: h.label,
      quote: h.quote,
      segmentIndex: index,
      start: segments[index]?.start ?? 0,
    };
  });
}
