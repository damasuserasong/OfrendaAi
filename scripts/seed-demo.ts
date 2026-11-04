import fs from "node:fs";
import path from "node:path";
import { getDb } from "../lib/db";

interface DemoData {
  people: Array<{
    id: string;
    name: string;
    relation: string | null;
    years: string | null;
    offerings: string[];
  }>;
  memories: Array<{
    id: string;
    person_id: string;
    title: string;
    status: string;
    language: string;
    audio_path: string;
    transcript: unknown;
    keepsake: unknown;
  }>;
}

export function seedDemo(): void {
  const db = getDb();
  const demoFile = path.join(process.cwd(), "demo", "altar.json");
  if (!fs.existsSync(demoFile)) {
    console.error("Demo file not found at demo/altar.json");
    return;
  }

  const data = JSON.parse(fs.readFileSync(demoFile, "utf8")) as DemoData;

  const insertPerson = db.prepare(
    "INSERT OR REPLACE INTO people (id, name, relation, years) VALUES (?, ?, ?, ?)",
  );
  const insertOffering = db.prepare(
    "INSERT OR REPLACE INTO offerings (id, person_id, label) VALUES (?, ?, ?)",
  );
  const insertMemory = db.prepare(
    `INSERT OR REPLACE INTO memories 
      (id, person_id, title, audio_path, language, transcript_json, keepsake_json, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  const tx = db.transaction(() => {
    for (const p of data.people) {
      insertPerson.run(p.id, p.name, p.relation, p.years);
      for (const off of p.offerings) {
        insertOffering.run(`${p.id}-${off}`, p.id, off);
      }
    }
    for (const m of data.memories) {
      insertMemory.run(
        m.id,
        m.person_id,
        m.title,
        m.audio_path,
        m.language,
        JSON.stringify(m.transcript),
        JSON.stringify(m.keepsake),
        m.status,
      );
    }
  });

  tx();
  console.log(`Successfully seeded demo altar with ${data.people.length} people and ${data.memories.length} memories.`);
}

if (process.argv[1]?.endsWith("seed-demo.ts")) {
  seedDemo();
}
