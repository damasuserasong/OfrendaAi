"use client";

import { useCallback, useEffect, useState } from "react";
import { Candle } from "./Candle";
import { Marigolds } from "./Marigolds";
import { OfflineChip } from "./OfflineChip";
import { Recorder } from "./Recorder";
import { StoryDrawer } from "./StoryDrawer";
import type { MemorySummary, OfferingView, PersonView } from "./types";

interface AltarData {
  people: PersonView[];
  offerings: OfferingView[];
  memories: MemorySummary[];
}

const EMPTY_FRAMES = 3;

function Frame({
  label,
  sub,
  onClick,
  children,
}: {
  label: string;
  sub?: string | null;
  onClick: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className="group flex h-40 w-32 flex-col items-center justify-center rounded-sm border-4 border-marigold bg-night-deep/80 p-2 text-center shadow-[0_0_0_2px_#c2185b] transition hover:shadow-[0_0_28px_#ffd27f] focus-visible:shadow-[0_0_28px_#ffd27f]"
      >
        <span className="text-lg leading-tight">{label}</span>
        {sub && <span className="mt-1 text-xs text-candle">{sub}</span>}
      </button>
      <div className="flex min-h-12 items-end gap-1">{children}</div>
    </div>
  );
}

export function Altar() {
  const [data, setData] = useState<AltarData>({ people: [], offerings: [], memories: [] });
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [years, setYears] = useState("");
  const [offeringText, setOfferingText] = useState("");
  const [open, setOpen] = useState<MemorySummary | null>(null);
  const [recordingFor, setRecordingFor] = useState<PersonView | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/people");
    setData((await res.json()) as AltarData);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/people")
      .then((res) => res.json() as Promise<AltarData>)
      .then((next) => {
        if (!cancelled) setData(next);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function addPerson(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/people", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        relation,
        years,
        offerings: offeringText.split(",").map((s) => s.trim()).filter(Boolean),
      }),
    });
    setName("");
    setRelation("");
    setYears("");
    setOfferingText("");
    setAdding(false);
    await refresh();
  }

  const selectedPerson = data.people.find((p) => p.id === selected) ?? null;
  const storiesFor = (id: string) =>
    data.memories.filter((m) => m.person_id === id && m.status === "ready");

  return (
    <main className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col items-center px-4 pb-16 pt-6">
      <Marigolds />
      <header className="flex w-full flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl tracking-wide text-marigold">OfrendaAI</h1>
        <OfflineChip />
      </header>

      <svg
        viewBox="0 0 600 40"
        className="mt-6 w-full max-w-3xl"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <line x1="0" y1="4" x2="600" y2="4" stroke="#f4ead8" strokeWidth="1.5" />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d={`M${i * 50 + 4} 4h42v26l-6 6l-5-6l-5 6l-5-6l-5 6l-5-6l-5 6z`}
            fill={["#c2185b", "#f5a623", "#7b3fa0", "#ffd27f"][i % 4]}
          />
        ))}
      </svg>

      <p className="mt-6 max-w-xl text-center text-candle">
        Record a relative telling a story. It is written down on this device and placed on the altar.
      </p>

      <section aria-label="The altar" className="mt-10 w-full">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 rounded-t-3xl border-x border-t border-marigold/30 bg-night-deep/50 px-6 py-8">
          <div className="flex flex-wrap items-end justify-center gap-8">
            {data.people.map((p) => {
              const stories = storiesFor(p.id);
              return (
                <Frame
                  key={p.id}
                  label={p.name}
                  sub={[p.relation, p.years].filter(Boolean).join(" · ")}
                  onClick={() => setSelected(p.id === selected ? null : p.id)}
                >
                  {stories.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setOpen(s)}
                      aria-label={`Open story: ${s.title ?? "untitled"}`}
                    >
                      <Candle />
                    </button>
                  ))}
                  {stories.length === 0 && <Candle lit={false} />}
                </Frame>
              );
            })}
            {Array.from({ length: Math.max(0, EMPTY_FRAMES - data.people.length) }, (_, i) => (
              <Frame key={`empty-${i}`} label="Add someone" onClick={() => setAdding(true)} />
            ))}
          </div>

          {data.offerings.length > 0 && (
            <ul className="flex flex-wrap justify-center gap-2 text-sm text-candle" aria-label="Offerings">
              {data.offerings.map((o) => (
                <li key={o.id} className="rounded-full border border-candle/30 px-3 py-1">
                  {o.label}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mx-auto h-4 max-w-3xl bg-magenta/70" />
        <div className="mx-auto h-4 max-w-4xl bg-marigold/70" />
        <div className="mx-auto h-4 max-w-5xl bg-candle/60" />
      </section>

      {selectedPerson && (
        <div className="mt-8 text-center">
          <p className="text-lg">{selectedPerson.name}</p>
          <button
            type="button"
            onClick={() => setRecordingFor(selectedPerson)}
            className="mt-2 rounded bg-marigold px-5 py-2 text-night"
          >
            Add a story
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setAdding(true)}
        className="mt-8 rounded border border-candle/40 px-4 py-2 text-sm hover:bg-candle/10"
      >
        Add a person to the altar
      </button>

      <section className="mt-12 max-w-xl text-center text-sm text-paper/80">
        <h2 className="text-lg text-marigold">About the tradition</h2>
        <p className="mt-2">
          Día de los Muertos is celebrated on November 1 and 2. Families build an ofrenda with photos,
          candles, marigolds and the foods their loved ones enjoyed, to remember them with love. You can
          use this altar for any occasion on which you remember someone.
        </p>
      </section>

      {adding && (
        <div role="dialog" aria-label="Add a person" className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
          <form onSubmit={addPerson} className="w-full max-w-md space-y-3 rounded-lg border border-candle/30 bg-night-deep p-6">
            <h2 className="text-xl">Add a person</h2>
            {(
              [
                ["name", "Name", name, setName, true],
                ["relation", "Relation (for example, grandmother)", relation, setRelation, false],
                ["years", "Years (for example, 1938–2020)", years, setYears, false],
                ["offerings", "Offerings, separated by commas", offeringText, setOfferingText, false],
              ] as const
            ).map(([field, label, value, set, required]) => (
              <label key={field} className="block text-sm">
                {label}
                <input
                  name={field}
                  value={value}
                  onChange={(e) => set(e.target.value)}
                  required={required}
                  className="mt-1 w-full rounded border border-candle/30 bg-night px-3 py-2"
                />
              </label>
            ))}
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setAdding(false)} className="text-sm underline">
                Cancel
              </button>
              <button type="submit" className="rounded bg-marigold px-4 py-2 text-night">
                Place on the altar
              </button>
            </div>
          </form>
        </div>
      )}

      {recordingFor && (
        <Recorder
          personId={recordingFor.id}
          personName={recordingFor.name}
          onCancel={() => setRecordingFor(null)}
          onDone={() => {
            setRecordingFor(null);
            void refresh();
          }}
        />
      )}

      {open && (
        <StoryDrawer
          memory={open}
          personName={data.people.find((p) => p.id === open.person_id)?.name ?? ""}
          onClose={() => setOpen(null)}
          onDeleted={() => {
            setOpen(null);
            void refresh();
          }}
        />
      )}
    </main>
  );
}
