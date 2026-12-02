# OfrendaAI

A local-first digital altar. Record a relative telling a story. On your own machine, Whisper transcribes it, Gemma (through Ollama) turns it into a keepsake using only what was said, and the story is placed on an ofrenda you can keep.

The ghost in the machine is grandma: her voice, preserved on a laptop that never phones home.

Built for the [HF26 DEV Challenge](https://dev.to/challenges/hf26).

## Project dates

- Planning started: October 28, 2026
- Code started: October 29, 2026
- Challenge window: October 26-31, 2026

Any commit made after the challenge deadline is listed here:

- `c900dc7` — Add demo seed script, optimize Ollama CPU inference, and pin `faster-whisper` dependencies (`av<14`).
- `386f682` — Add sidecar launcher script and suppress root hydration warnings from browser extensions.
- Post-challenge finalization — Upgrade Next.js to `16.4.6` (security patch), enable `use_mmap` and disable reasoning overhead (`think: false`) for ~60s CPU keepsake synthesis, replace `fetch` with `node:http` for long cold loads, and add `npm run model:fast`.

## How it works

1. Add a person to the altar: name, relation, years, a few offerings.
2. Record or upload a voice memo. The speaker must agree to being recorded.
3. `faster-whisper` transcribes it locally, with a timestamp per segment.
4. Gemma, served by Ollama, writes a title, a summary and up to five highlights.
5. The no-invention guard checks the result in code:
   - every highlight quote must be a verbatim substring of the transcript, compared after normalizing case and whitespace
   - every person, place and date must appear in the transcript
   - if anything fails, the model is asked once more with the failing items named, then invalid items are dropped
   - if no highlight survives, no keepsake is shown, only the transcript
6. Each valid quote is linked to the segment where it starts, so the audio player can jump to that moment.

The model organizes what was said and never adds to it. There is no voice synthesis and no "chat with the ancestor".

## Requirements

- Node.js 20 or newer
- Python 3.10 or newer
- [Ollama](https://ollama.com/download)

## Setup

Everything below runs from the repository root.

```bash
npm install

# One online step: download the models once, then go offline.
ollama pull gemma4:e2b

python -m venv sidecar/.venv
# Windows: sidecar\.venv\Scripts\activate
source sidecar/.venv/bin/activate
pip install -r sidecar/requirements.txt
```

Copy `.env.example` to `.env.local`. `OLLAMA_MODEL` selects the Gemma tag, so a different model can be swapped in without code changes.

### Low-memory and CPU-only machines

`gemma4:e2b` ships with a vision and audio projector that OfrendaAI does not use. On a machine without a GPU, loading it can take longer than Ollama's default load timeout. Build a text-only variant from the same download:

```bash
npm run model:fast        # creates "gemma:fast" from the gemma4:e2b weights
```

`.env.example` already points `OLLAMA_MODEL` at `gemma:fast`. To use the full model instead, set `OLLAMA_MODEL=gemma4:e2b`. Expect the keepsake step to take around a minute on a 4-core CPU laptop; the app processes it in the background and shows progress.

The first transcription downloads the Whisper model (`base` by default, set with `WHISPER_MODEL`). Run one transcription while online so the model is cached before you go offline.

## Run

Start each in its own terminal:

```bash
ollama serve                                                    # skip if Ollama is already running
npm run sidecar                                                 # Whisper sidecar on 127.0.0.1:8765
npm run dev
```

Open http://127.0.0.1:3000. To preload sample ancestors and a ready keepsake from `demo/altar.json`, run `npm run seed`.

### Command line pipeline

```bash
npm run pipeline -- path/to/memo.webm
npm run pipeline -- path/to/transcript.json
```

Prints the keepsake as JSON, with timings for each step on stderr.

## Offline

After the one-time model download, nothing needs the internet.

- Next.js, Ollama and the speech sidecar are bound to 127.0.0.1.
- A Content Security Policy limits the page to its own origin: `connect-src 'self'`, no external fonts, images or scripts.
- Fonts and assets are self-hosted. There is no analytics and `NEXT_TELEMETRY_DISABLED=1`.
- `npm run check:external` scans the build output for any `http(s)://` host other than localhost and fails if it finds one.

To check it yourself: turn Wi-Fi off, open DevTools, switch to the Network tab, record a short memo and watch the keepsake appear. Only localhost requests will be listed.

## Data

Everything the app stores lives in `data/` (a SQLite database, audio and photos). Copy that folder to back up the altar. Deleting a person or a story removes its rows and files. `data/` is not committed.

## Checks

```bash
npm run check:validation   # tests the no-invention guard without any model
npm run check:external     # after `npm run build`
```

## Credits and licenses

| Project | Role | License |
| --- | --- | --- |
| [Gemma](https://ai.google.dev/gemma) | Language model for keepsakes | Gemma Terms of Use: read them on the model card before you redistribute |
| [Ollama](https://ollama.com) | Local model server | MIT |
| [Whisper](https://github.com/openai/whisper) | Speech recognition model | MIT |
| [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | Whisper inference | MIT |
| [FastAPI](https://fastapi.tiangolo.com) | Speech sidecar API | MIT |
| [Next.js](https://nextjs.org) and [React](https://react.dev) | App framework | MIT |
| [Tailwind CSS](https://tailwindcss.com) | Styling | MIT |
| [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) | Storage | MIT |
| [zod](https://zod.dev) | Schema validation | MIT |
| [Framer Motion](https://www.framer.com/motion/) | Motion | MIT |

OfrendaAI itself is released under the [MIT License](LICENSE).

## AI assistance

This project was built with help from an AI coding assistant.

## About the tradition

Día de los Muertos is celebrated on November 1 and 2. Families build an ofrenda with photos, candles, marigolds and the foods their loved ones enjoyed, to remember them with love. OfrendaAI lets you name your own occasion too, so it works for anyone remembering someone.
