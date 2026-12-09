# HanFlow (HSK Thai) — Architecture & Developer Handoff

HanFlow is a vanilla ES-module Progressive Web App (no bundler, zero runtime npm dependencies) for Thai-speaking Gen Z learners studying Mandarin Chinese from HSK 1 to HSK 9.

## Curriculum & Data
- **New HSK 3.0 (2021 standard)**: 11,000 vocabulary entries across 7 JSON files:
  - `data/hsk1.json` (300 words)
  - `data/hsk2.json` (200 words)
  - `data/hsk3.json` (500 words)
  - `data/hsk4.json` (1,000 words)
  - `data/hsk5.json` (1,600 words)
  - `data/hsk6.json` (1,800 words)
  - `data/hsk7-9.json` (5,600 words)
- Lesson packs: `data/lessons-hsk1-unit1.json`, `data/lessons-hsk2.json` … `data/lessons-hsk7-9.json`.
- Graded reader passages: `data/reader-texts.json` (HSK 1–6).
- Stroke packs: `data/hsk1-strokes.json` … `data/hsk6-strokes.json` (paired with pinned `vendor/hanzi-writer-3.7.2.min.js`).

## Routes & Navigation
Bottom navigation bar (5 tabs):
- `#/home` — Stats HUD, dominant Continue CTA, vertical Zone Map, and compact "ฝึกเพิ่ม" bottom sheet (Exam, Writing, Dictionary). HSK 1–9 switching lives in the top bar.
- `#/study` — FSRS-4.5 spaced-repetition flashcard review with 4 recall modes.
- `#/coach` — AI conversation coach (top-level nav group) with Thai sentence corrections and daily quota.
- `#/speak` — Unified Tones listening drill + on-device YIN pitch-contour pronunciation assessment (legacy `#/tones` redirects to `#/speak`).
- `#/reader` — Graded reader with tap-to-inspect word sheet, radicals, mnemonics, and Save-to-Deck.

Secondary routes:
- `#/lesson?id=<lessonId>` — Interactive lesson player with confirm-on-midway-exit dialog.
- `#/writing?char=<hanzi>` — Stroke-order practice with Hanzi Writer.
- `#/exam?level=<1..7>` — Timed 3-section HSK mock exam with confirm-on-exit dialog.
- `#/dictionary` — Searchable 11,000-word HSK 1–9 dictionary.
- `#/settings` — Theme mode (`dark` / `light` / `system`), SFX toggle, JSON Backup/Restore, Cloud Sync (config via `src/core/cloud-config.js`), and Voice Data & Privacy (PDPA).

## Architecture & Key Modules
- **Storage**: `src/core/storage.js` + `src/core/idb-storage.js` (IndexedDB with automatic LocalStorage migration).
- **Spaced repetition**: `src/core/scheduler.js`, `src/core/fsrs-math.js`, `src/core/review-log.js` (append-only log), `src/core/deck.js`.
- **Pronunciation & PDPA**: `src/core/pitch-extractor.js` (real YIN F0 extraction + per-speaker semitone normalization), `src/core/pronunciation.js` (Azure proxy or real on-device pitch; returns `{ mode: 'unavailable' }` when audio is missing/silent), `src/core/coach.js` (versioned `NOTICE_VERSION` consent).
- **UI & Design System**: `src/ui/tokens.css` (single accent, dark/light/system), `src/ui/motion.js` (`prefers-reduced-motion`), `src/ui/components/dialog.js` (accessible modal dialog), `src/ui/components/icons.js` (inline SVG icons).
- **Server Proxy**: `server/proxy.js` — serves static assets and proxies `/api/coach/chat` (Claude Haiku via `CLAUDE_MODEL`) and `/api/coach/pronunciation` (Azure Speech). Defaults to `127.0.0.1` (`HOST` env var required for `0.0.0.0`). Rate-limited by IP + HMAC-signed `hf_session` cookie with daily bucket eviction. Audio stays strictly in transient RAM and is never written to disk or logged.

## Running & Verification
- Start local server: `node server/proxy.js` (defaults to `http://127.0.0.1:4173`)
- Run tests: `npm test` (`node --test tests/*.test.js`)
- Validate all HSK 1–9 datasets: `npm run validate`
- CI: `.github/workflows/ci.yml` runs `npm test` and `npm run validate` on push and pull request.
