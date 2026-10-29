import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { DATA_DIR, getDb, type MemoryRow } from "@/lib/db";

const TYPES: Record<string, string> = {
  ".webm": "audio/webm",
  ".m4a": "audio/mp4",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
};

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const memory = getDb().prepare("SELECT audio_path FROM memories WHERE id = ?").get(id) as
    | Pick<MemoryRow, "audio_path">
    | undefined;
  if (!memory) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const full = path.join(DATA_DIR, memory.audio_path);
  const size = fs.statSync(full).size;
  const type = TYPES[path.extname(full).toLowerCase()] ?? "application/octet-stream";
  const range = request.headers.get("range")?.match(/bytes=(\d*)-(\d*)/);

  if (range) {
    const start = range[1] ? Number(range[1]) : 0;
    const end = range[2] ? Number(range[2]) : size - 1;
    const stream = fs.createReadStream(full, { start, end });
    return new Response(stream as unknown as ReadableStream, {
      status: 206,
      headers: {
        "Content-Type": type,
        "Accept-Ranges": "bytes",
        "Content-Range": `bytes ${start}-${end}/${size}`,
        "Content-Length": String(end - start + 1),
      },
    });
  }

  return new Response(fs.readFileSync(full), {
    headers: { "Content-Type": type, "Accept-Ranges": "bytes", "Content-Length": String(size) },
  });
}
