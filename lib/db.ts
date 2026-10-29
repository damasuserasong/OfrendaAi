import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

export const DATA_DIR = path.join(process.cwd(), "data");
export const AUDIO_DIR = path.join(DATA_DIR, "audio");
export const PHOTO_DIR = path.join(DATA_DIR, "photos");

export type MemoryStatus = "uploaded" | "transcribed" | "ready" | "failed";

export interface PersonRow {
  id: string;
  name: string;
  relation: string | null;
  years: string | null;
  photo_path: string | null;
  created_at: string;
}

export interface MemoryRow {
  id: string;
  person_id: string;
  title: string | null;
  audio_path: string;
  language: string | null;
  transcript_json: string | null;
  keepsake_json: string | null;
  status: MemoryStatus;
  error: string | null;
  created_at: string;
}

export interface OfferingRow {
  id: string;
  person_id: string;
  label: string;
  icon: string | null;
}

const globalForDb = globalThis as unknown as { ofrendaDb?: Database.Database };

function open(): Database.Database {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  fs.mkdirSync(PHOTO_DIR, { recursive: true });
  const db = new Database(path.join(DATA_DIR, "ofrenda.db"));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS people (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      relation TEXT,
      years TEXT,
      photo_path TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS memories (
      id TEXT PRIMARY KEY,
      person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
      title TEXT,
      audio_path TEXT NOT NULL,
      language TEXT,
      transcript_json TEXT,
      keepsake_json TEXT,
      status TEXT NOT NULL DEFAULT 'uploaded',
      error TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS offerings (
      id TEXT PRIMARY KEY,
      person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      icon TEXT
    );
  `);
  return db;
}

export function getDb(): Database.Database {
  if (!globalForDb.ofrendaDb) globalForDb.ofrendaDb = open();
  return globalForDb.ofrendaDb;
}

export function removeFile(relativePath: string | null): void {
  if (!relativePath) return;
  const full = path.join(DATA_DIR, relativePath);
  if (full.startsWith(DATA_DIR)) fs.rmSync(full, { force: true });
}
