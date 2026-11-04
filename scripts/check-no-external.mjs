import fs from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), ".next");
const allowed = new Set(["localhost", "127.0.0.1", "0.0.0.0"]);
const ignoredHosts = new Set([
  "www.w3.org",
  "w3.org",
  "nextjs.org",
  "react.dev",
  "reactjs.org",
  "github.com",
  "developer.mozilla.org",
  "example.com",
  "schema.org",
]);
const pattern = /https?:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)/gi;
const textExt = new Set([".js", ".css", ".html", ".json", ".txt", ".map", ".rsc"]);
const scanned = [path.join(root, "static"), path.join(root, "server", "app")];

const found = new Map();

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (textExt.has(path.extname(entry.name))) {
      const text = fs.readFileSync(full, "utf8");
      for (const match of text.matchAll(pattern)) {
        const host = match[1].toLowerCase();
        if (allowed.has(host) || ignoredHosts.has(host)) continue;
        if (!found.has(host)) found.set(host, path.relative(process.cwd(), full));
      }
    }
  }
}

if (!fs.existsSync(root)) {
  console.error("No build output found. Run `npm run build` first.");
  process.exit(1);
}

scanned.forEach(walk);

if (found.size > 0) {
  console.error("External hosts found in the build output:");
  for (const [host, file] of found) console.error(`  ${host}  (${file})`);
  process.exit(1);
}

console.log("No external hosts found in the build output.");
