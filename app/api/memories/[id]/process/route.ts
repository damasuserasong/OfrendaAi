import path from "node:path";
import { NextResponse } from "next/server";
import { DATA_DIR, getDb, type MemoryRow } from "@/lib/db";
import type { Segment } from "@/lib/keepsake";
import { buildKeepsake } from "@/lib/pipeline";
import { transcribe } from "@/lib/whisper";

const running = new Set<string>();

async function run(id: string): Promise<void> {
  const db = getDb();
  const fail = (message: string) =>
    db.prepare("UPDATE memories SET status = 'failed', error = ? WHERE id = ?").run(message, id);

  try {
    const memory = db.prepare("SELECT * FROM memories WHERE id = ?").get(id) as MemoryRow;
    let segments: Segment[];

    if (memory.transcript_json) {
      segments = JSON.parse(memory.transcript_json) as Segment[];
    } else {
      const result = await transcribe(path.join(DATA_DIR, memory.audio_path));
      segments = result.segments;
      db.prepare(
        "UPDATE memories SET language = ?, transcript_json = ?, status = 'transcribed', error = NULL WHERE id = ?",
      ).run(result.language, JSON.stringify(segments), id);
    }

    const built = await buildKeepsake(segments);
    if (!built.ok) return void fail(built.reason);

    db.prepare(
      "UPDATE memories SET title = ?, keepsake_json = ?, status = 'ready', error = NULL WHERE id = ?",
    ).run(built.keepsake.title, JSON.stringify(built.keepsake), id);
  } catch (err) {
    fail(err instanceof Error ? err.message : "Processing failed.");
  } finally {
    running.delete(id);
  }
}

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const memory = db.prepare("SELECT status FROM memories WHERE id = ?").get(id) as
    | { status: string }
    | undefined;
  if (!memory) return NextResponse.json({ error: "Not found." }, { status: 404 });

  if (!running.has(id)) {
    running.add(id);
    void run(id);
  }
  return NextResponse.json({ id, status: memory.status }, { status: 202 });
}
