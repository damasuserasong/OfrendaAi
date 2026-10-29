import { randomUUID } from "node:crypto";
import { connection, NextResponse } from "next/server";
import { getDb, type OfferingRow, type PersonRow } from "@/lib/db";

export async function GET() {
  await connection();
  const db = getDb();
  const people = db.prepare("SELECT * FROM people ORDER BY created_at").all() as PersonRow[];
  const offerings = db.prepare("SELECT * FROM offerings").all() as OfferingRow[];
  const memories = db
    .prepare("SELECT id, person_id, title, status, keepsake_json, created_at FROM memories ORDER BY created_at")
    .all();
  return NextResponse.json({ people, offerings, memories });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    relation?: string;
    years?: string;
    offerings?: string[];
  };
  const name = body.name?.trim();
  if (!name) return NextResponse.json({ error: "A name is required." }, { status: 400 });

  const db = getDb();
  const id = randomUUID();
  db.prepare("INSERT INTO people (id, name, relation, years) VALUES (?, ?, ?, ?)").run(
    id,
    name,
    body.relation?.trim() || null,
    body.years?.trim() || null,
  );
  const insertOffering = db.prepare("INSERT INTO offerings (id, person_id, label) VALUES (?, ?, ?)");
  for (const label of body.offerings ?? []) {
    if (label.trim()) insertOffering.run(randomUUID(), id, label.trim());
  }
  return NextResponse.json({ id }, { status: 201 });
}
