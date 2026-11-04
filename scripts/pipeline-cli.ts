import fs from "node:fs";
import path from "node:path";
import { buildKeepsake } from "../lib/pipeline";
import { transcribe } from "../lib/whisper";
import type { Segment } from "../lib/keepsake";

// Load .env.local if present
try {
  const envPath = path.join(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = (match[2] ?? "").trim().replace(/^['"]|['"]$/g, "");
      }
    }
  }
} catch {}

async function main() {
  const input = process.argv[2];
  if (!input) {
    console.error("Usage: npm run pipeline -- <audio file | transcript.json>");
    process.exit(1);
  }

  let segments: Segment[];
  if (path.extname(input).toLowerCase() === ".json") {
    segments = JSON.parse(fs.readFileSync(input, "utf8")) as Segment[];
  } else {
    const t0 = Date.now();
    const result = await transcribe(input);
    segments = result.segments;
    console.error(`Transcribed in ${((Date.now() - t0) / 1000).toFixed(1)}s (${result.language})`);
  }

  const t1 = Date.now();
  const result = await buildKeepsake(segments);
  console.error(`Keepsake step took ${((Date.now() - t1) / 1000).toFixed(1)}s`);
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.ok ? 0 : 2);
}

void main();
