import assert from "node:assert/strict";
import type { Keepsake, Segment } from "../lib/keepsake";
import { dropInvalid, findProblems, hasProblems, linkHighlights } from "../lib/validate";

const segments: Segment[] = [
  { start: 0, end: 4, text: "My grandmother Rosa grew up in Oaxaca." },
  { start: 4, end: 9, text: "Every Sunday she made tamales for the whole street." },
  { start: 9, end: 14, text: "She said the year of the flood was the hardest." },
];
const transcript = segments.map((s) => s.text).join(" ");

const keepsake: Keepsake = {
  title: "Rosa and the tamales",
  summary: "Rosa grew up in Oaxaca and made tamales.",
  highlights: [
    { label: "Sundays", quote: "Every Sunday she made tamales for the whole street." },
    { label: "Invented", quote: "She was the kindest woman in the village." },
  ],
  people: ["Rosa", "Carlos"],
  places: ["Oaxaca"],
  dates: ["the year of the flood"],
};

const problems = findProblems(keepsake, transcript);
assert.deepEqual(problems.quotes, ["She was the kindest woman in the village."]);
assert.deepEqual(problems.people, ["Carlos"]);
assert.equal(problems.places.length, 0);
assert.equal(problems.dates.length, 0);
assert.ok(hasProblems(problems));

const cleaned = dropInvalid(keepsake, problems);
assert.equal(cleaned.highlights.length, 1);
assert.deepEqual(cleaned.people, ["Rosa"]);
assert.equal(hasProblems(findProblems(cleaned, transcript)), false);

const linked = linkHighlights(cleaned, segments);
assert.equal(linked[0].segmentIndex, 1);
assert.equal(linked[0].start, 4);

const shouted = findProblems(
  { ...keepsake, highlights: [{ label: "x", quote: "EVERY  sunday   she made TAMALES" }] },
  transcript,
);
assert.equal(shouted.quotes.length, 0);

console.log("validation checks passed");
