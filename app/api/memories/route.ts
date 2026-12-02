import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { AUDIO_DIR, getDb } from "@/lib/db";

const ALLOWED = new Set([".webm", ".m4a", ".mp3", ".wav", ".ogg"]);

export async function POST(request: Request) {
  const form = await request.formData();
  const personId = form.get("personId");
  const file = form.get("file");
  if (typeof personId !== "string" || !(file instanceof File)) {
    return NextResponse.json({ error: "personId and file are required." }, { status: 400 });
  }

  const db = getDb();
  if (!db.prepare("SELECT 1 FROM people WHERE id = ?").get(personId)) {
    return NextResponse.json({ error: "Unknown person." }, { status: 404 });
  }

  const ext = path.extname(file.name).toLowerCase() || ".webm";
  if (!ALLOWED.has(ext)) {
    return NextResponse.json({ error: "Unsupported audio type." }, { status: 415 });
  }

  const id = randomUUID();
  const filename = `${id}${ext}`;
  const relative = path.join("audio", filename);
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  fs.writeFileSync(
    path.join(process.cwd(), "data", "audio", filename),
    Buffer.from(await file.arrayBuffer()),
  );
  db.prepare("INSERT INTO memories (id, person_id, audio_path) VALUES (?, ?, ?)").run(
    id,
    personId,
    relative,
  );
  return NextResponse.json({ id, status: "uploaded" }, { status: 201 });
}
