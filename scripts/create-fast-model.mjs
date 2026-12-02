import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const base = process.argv[2] ?? "gemma4:e2b";
const name = process.argv[3] ?? "gemma:fast";

const modelfile = execFileSync("ollama", ["show", "--modelfile", base], { encoding: "utf8" });
const weights = modelfile.split(/\r?\n/).find((line) => line.startsWith("FROM ") && !line.startsWith("FROM #"));
if (!weights) {
  console.error(`Could not find the weights for ${base}. Run: ollama pull ${base}`);
  process.exit(1);
}

const text = [
  weights,
  'TEMPLATE "{{ .Prompt }}"',
  "PARAMETER temperature 0.2",
  "PARAMETER top_k 40",
  "PARAMETER top_p 0.9",
  "PARAMETER num_ctx 2048",
  "PARAMETER use_mmap true",
  "",
].join("\n");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ofrenda-model-"));
const file = path.join(dir, "Modelfile");
fs.writeFileSync(file, text);
try {
  execFileSync("ollama", ["create", name, "-f", file], { stdio: "inherit" });
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log(`Created ${name} from the text weights of ${base} (no vision or audio projector).`);
