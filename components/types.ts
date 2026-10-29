import type { Segment, StoredKeepsake } from "@/lib/keepsake";

export interface PersonView {
  id: string;
  name: string;
  relation: string | null;
  years: string | null;
}

export interface OfferingView {
  id: string;
  person_id: string;
  label: string;
}

export interface MemorySummary {
  id: string;
  person_id: string;
  title: string | null;
  status: "uploaded" | "transcribed" | "ready" | "failed";
}

export interface MemoryDetail {
  id: string;
  personId: string;
  status: MemorySummary["status"];
  error: string | null;
  language: string | null;
  audioUrl: string;
  transcript: Segment[] | null;
  keepsake: StoredKeepsake | null;
}
