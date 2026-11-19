import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const isWin = process.platform === "win32";
const pythonBin = isWin
  ? path.join(process.cwd(), "sidecar", ".venv", "Scripts", "python.exe")
  : path.join(process.cwd(), "sidecar", ".venv", "bin", "python");

if (!fs.existsSync(pythonBin)) {
  console.error("Sidecar virtualenv python not found at:", pythonBin);
  console.error("Please run: python -m venv sidecar/.venv && pip install -r sidecar/requirements.txt");
  process.exit(1);
}

console.log("[sidecar] Starting Whisper Speech Sidecar on 127.0.0.1:8765...");
const child = spawn(
  pythonBin,
  ["-m", "uvicorn", "sidecar.main:app", "--host", "127.0.0.1", "--port", "8765"],
  { stdio: "inherit" }
);

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
