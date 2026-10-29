import { NextResponse } from "next/server";
import { getDb, removeFile, type MemoryRow } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

function load(id: string): MemoryRow | undefined {
  return getDb().prepare("SELECT * FROM memories WHERE id = ?").get(id) as MemoryRow | undefined;
}

export async function GET(_req: Request, { params }: Ctx) {
  const memory = load((await params).id);
  if (!memory) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({
    id: memory.id,
    personId: memory.person_id,
    status: memory.status,
    error: memory.error,
    language: memory.language,
    audioUrl: `/api/audio/${memory.id}`,
    transcript: memory.transcript_json ? JSON.parse(memory.transcript_json) : null,
    keepsake: memory.keepsake_json ? JSON.parse(memory.keepsake_json) : null,
  });
}

export async function PATCH(request: Request, { params }: Ctx) {
  const { id } = await params;
  if (!load(id)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const body = (await request.json()) as { transcript?: unknown };
  if (!Array.isArray(body.transcript)) {
    return NextResponse.json({ error: "transcript must be an array of segments." }, { status: 400 });
  }
  getDb()
    .prepare("UPDATE memories SET transcript_json = ?, status = 'transcribed', keepsake_json = NULL WHERE id = ?")
    .run(JSON.stringify(body.transcript), id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const memory = load(id);
  if (!memory) return NextResponse.json({ error: "Not found." }, { status: 404 });
  removeFile(memory.audio_path);
  getDb().prepare("DELETE FROM memories WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
