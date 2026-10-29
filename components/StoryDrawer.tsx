"use client";

import { useEffect, useRef, useState } from "react";
import type { MemoryDetail, MemorySummary } from "./types";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function StoryDrawer({
  memory,
  personName,
  onClose,
  onDeleted,
}: {
  memory: MemorySummary;
  personName: string;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [detail, setDetail] = useState<MemoryDetail | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/memories/${memory.id}`)
      .then((r) => r.json())
      .then((d: MemoryDetail) => !cancelled && setDetail(d));
    return () => {
      cancelled = true;
    };
  }, [memory.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const segments = detail?.transcript ?? [];
  const activeIndex = segments.findIndex((s) => currentTime >= s.start && currentTime < s.end);

  function jump(seconds: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = seconds;
    void audio.play();
  }

  async function remove() {
    await fetch(`/api/memories/${memory.id}`, { method: "DELETE" });
    onDeleted();
  }

  const keepsake = detail?.keepsake;

  return (
    <aside
      role="dialog"
      aria-label={`Story from ${personName}`}
      className="drawer fixed inset-y-0 right-0 z-30 w-full max-w-lg overflow-y-auto border-l border-candle/30 bg-night-deep p-6 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-candle">{personName}</p>
          <h2 className="text-2xl">{keepsake?.title ?? memory.title ?? "A story"}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded border border-candle/40 px-3 py-1 text-sm hover:bg-candle/10"
        >
          Close
        </button>
      </div>

      {!detail && <p className="mt-6">Opening the story…</p>}

      {detail && (
        <>
          <audio
            ref={audioRef}
            controls
            src={detail.audioUrl}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            className="mt-5 w-full"
          />

          {detail.status === "failed" && (
            <p className="mt-4 rounded border border-magenta/60 p-3 text-sm">
              The keepsake could not be written: {detail.error}. The transcript is below.
            </p>
          )}

          {keepsake && (
            <>
              <p className="mt-5 leading-relaxed">{keepsake.summary}</p>
              <h3 className="mt-6 text-lg text-marigold">Highlights</h3>
              <ul className="mt-2 space-y-2">
                {keepsake.highlights.map((h) => (
                  <li key={h.quote}>
                    <button
                      type="button"
                      onClick={() => jump(h.start)}
                      className="w-full rounded border border-candle/30 p-3 text-left hover:bg-candle/10"
                    >
                      <span className="block text-sm text-candle">
                        {h.label} · {formatTime(h.start)}
                      </span>
                      <span className="italic">“{h.quote}”</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          <h3 className="mt-6 text-lg text-marigold">Transcript</h3>
          <ol className="mt-2 space-y-1">
            {segments.map((s, i) => (
              <li
                key={`${s.start}-${i}`}
                className={`rounded px-2 py-1 ${i === activeIndex ? "bg-marigold/25" : ""}`}
              >
                <button type="button" onClick={() => jump(s.start)} className="text-left">
                  <span className="mr-2 text-xs text-candle">{formatTime(s.start)}</span>
                  {s.text}
                </button>
              </li>
            ))}
          </ol>

          <div className="mt-8 border-t border-candle/20 pt-4">
            {confirming ? (
              <div className="flex items-center gap-3 text-sm">
                <span>Delete this story and its audio?</span>
                <button type="button" onClick={remove} className="rounded bg-magenta px-3 py-1">
                  Delete
                </button>
                <button type="button" onClick={() => setConfirming(false)} className="underline">
                  Keep it
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirming(true)} className="text-sm underline">
                Delete this story
              </button>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
