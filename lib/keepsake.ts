import { z } from "zod";

export const Keepsake = z.object({
  title: z.string().max(80),
  summary: z.string().max(500),
  highlights: z
    .array(
      z.object({
        label: z.string().max(60),
        quote: z.string().min(8),
      }),
    )
    .min(1)
    .max(5),
  people: z.array(z.string()),
  places: z.array(z.string()),
  dates: z.array(z.string()),
});

export type Keepsake = z.infer<typeof Keepsake>;

export interface Segment {
  start: number;
  end: number;
  text: string;
}

export interface LinkedHighlight {
  label: string;
  quote: string;
  segmentIndex: number;
  start: number;
}

export type StoredKeepsake = Omit<Keepsake, "highlights"> & {
  highlights: LinkedHighlight[];
};

export const keepsakeJsonSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    summary: { type: "string" },
    highlights: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          quote: { type: "string" },
        },
        required: ["label", "quote"],
      },
    },
    people: { type: "array", items: { type: "string" } },
    places: { type: "array", items: { type: "string" } },
    dates: { type: "array", items: { type: "string" } },
  },
  required: ["title", "summary", "highlights", "people", "places", "dates"],
} as const;
