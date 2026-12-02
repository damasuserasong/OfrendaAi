"use client";

import { useRef, useState } from "react";
import type { MemoryDetail } from "./types";

const STAGES: Record<string, string> = {
  uploaded: "Listening to the recording…",
  transcribed: "Writing the keepsake…",
  ready: "Placing the candle…",
};

export function Recorder({
  personId,
  personName,
  onDone,
  onCancel,
}: {
  personId: string;
  personName: string;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [consent, setConsent] = useState(false);
  const [recording, setRecording] = useState(false);
  const [stage, setStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  async function start() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunks.current = [];
      rec.ondataavailable = (e) => chunks.current.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        void submit(new File(chunks.current, "memo.webm", { type: "audio/webm" }));
      };
      rec.start();
      recorder.current = rec;
      setRecording(true);
    } catch {
      setError("The microphone is not available. You can upload an audio file instead.");
    }
  }

  function stop() {
    recorder.current?.stop();
    setRecording(false);
  }

  async function submit(file: File) {
    setError(null);
    setStage(STAGES.uploaded);
    const form = new FormData();
    form.append("personId", personId);
    form.append("file", file);
    const created = await fetch("/api/memories", { method: "POST", body: form });
    if (!created.ok) {
      setStage(null);
      setError("The recording could not be saved.");
      return;
    }
    const { id } = (await created.json()) as { id: string };
    await fetch(`/api/memories/${id}/process`, { method: "POST" });

    for (;;) {
      await new Promise((r) => setTimeout(r, 1500));
      const detail = (await (await fetch(`/api/memories/${id}`)).json()) as MemoryDetail;
      if (detail.status === "failed") {
        setStage(null);
        setError(detail.error ?? "Processing failed.");
        return;
      }
      if (detail.status === "ready") {
        setStage(STAGES.ready);
        onDone();
        return;
      }
      setStage(STAGES[detail.status]);
    }
  }

  return (
    <div
      role="dialog"
      aria-label={`Add a story for ${personName}`}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4"
    >
      <div className="w-full max-w-md rounded-lg border border-candle/30 bg-night-deep p-6">
        <h2 className="text-xl">Add a story for {personName}</h2>

        <label className="mt-4 flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            name="consent"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1"
          />
          <span>The person speaking knows they are being recorded and agrees to keep this story here.</span>
        </label>

        {stage ? (
          <p role="status" className="mt-6 text-candle">
            {stage}
          </p>
        ) : (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {recording ? (
              <button type="button" onClick={stop} className="rounded bg-magenta px-4 py-2">
                Stop and keep
              </button>
            ) : (
              <button
                type="button"
                onClick={start}
                disabled={!consent}
                className="rounded bg-marigold px-4 py-2 text-night disabled:opacity-40"
              >
                Record
              </button>
            )}
            <label
              className={`cursor-pointer rounded border border-candle/40 px-4 py-2 ${
                consent ? "" : "pointer-events-none opacity-40"
              }`}
            >
              Upload audio
              <input
                type="file"
                name="audio"
                accept="audio/*"
                className="sr-only"
                disabled={!consent}
                onChange={(e) => e.target.files?.[0] && void submit(e.target.files[0])}
              />
            </label>
            <button type="button" onClick={onCancel} className="ml-auto text-sm underline">
              Cancel
            </button>
          </div>
        )}

        {error && <p className="mt-4 text-sm text-marigold">{error}</p>}
      </div>
    </div>
  );
}
