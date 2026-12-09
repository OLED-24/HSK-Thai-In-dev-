# HanFlow — เรียนภาษาจีนตั้งแต่ศูนย์ถึง HSK 9

![CI](https://github.com/OWNER/hsk-thai-app/actions/workflows/ci.yml/badge.svg)

Mobile-first (with responsive desktop sidebar layout `> 768px`) web application teaching Mandarin Chinese (**HSK 1–9**) to Thai-speaking Gen Z learners, with Thai explanations, FSRS v4 spaced repetition, tone training, stroke writing, graded reader, mock exams, and an AI Coach proxy.

## Priority Order

1. **System correctness, reliability, and performance**
2. **UX and UI**
3. **Visual and motion polish**

## Architecture & Conventions

- **Runtime & Bundling**: Vanilla JavaScript with native ES modules (`type="module"`), zero bundler, served by `server/proxy.js` (with Brotli/Gzip compression) or any static HTTP server.
- **Directory Layout**:
  - `/src/core` — pure logic & adapters (`storage.js`, `events.js`, `router.js`, `theme.js`, `scheduler.js`, `analytics.js`, `content.js`, `curriculum.js`, etc.)
  - `/src/ui` — design tokens (`tokens.css`), shell layout (`shell.css`), motion system (`motion.js`), and reusable UI components (`/src/ui/components`)
  - `/src/screens` — route definitions and screen modules
  - `/data` — HSK 1–9 vocabulary (`data/hsk1.json`–`data/hsk7-9.json`), lessons, strokes, and graded reader datasets
  - `/server` — Node/Bun static server & AI Coach / Azure Speech proxy (`server/proxy.js`)
  - `/tests` — deterministic unit & integration tests using `node:test`
- **Vocabulary Status & Transparency**:
  - Current dataset contains **11,000 entries** across HSK 1–9 (`300 / 200 / 500 / 1,000 / 1,600 / 1,800 / 5,600`), referencing the 2021 New HSK 3.0 standard (`500 / 772 / 973 / 1,000 / 1,071 / 1,140 / 5,636`).
  - Each entry tracks an explicit `reviewed` status (`human` | `ai` | `unreviewed`). Repetitive template examples have been removed (`example: null`) so only genuine examples are shown; per-level confidence and source disclaimers are displayed in `#/settings`.
- **Theming & Tokens**:
  - Dark theme (`data-theme="dark"`) default with Light & System modes; all colors, spacing, radii, and shadows use CSS custom properties in `src/ui/tokens.css`.
  - Font stack pairs `Sora`, `Noto Sans Thai`, and `Noto Sans SC` with offline system fallbacks and Service Worker font caching.
- **Tone Accessibility**:
  - Tone colors are **never** shown without tone marks: Tone 1 red (`--tone-1`), Tone 2 amber (`--tone-2`), Tone 3 green (`--tone-3`), Tone 4 blue (`--tone-4`), Neutral gray (`--tone-neutral`).
- **Motion & Mobile Ergonomics**:
  - Animate **only** `transform` and `opacity`; always respect `prefers-reduced-motion: reduce`.
  - Layouts render cleanly from `360 px` mobile up to `> 768 px` desktop sidebar mode without horizontal overflow.

## Running Locally

```bash
node server/proxy.js
# or
bun server/proxy.js
```

Open `http://localhost:4173`. Optional server environment variables:
- `ANTHROPIC_API_KEY` — enables live Claude replies on `/api/coach/chat`
- `CLAUDE_MODEL` — defaults to `claude-haiku-4-5-20251001`
- `AZURE_SPEECH_KEY` & `AZURE_SPEECH_REGION` — enables live pronunciation scoring on `/api/coach/pronunciation`
- `COACH_AUTH_TOKEN` — optional Bearer token required for `/api/coach/*`
- `COACH_DAILY_LIMIT` — daily IP-bound request limit (default `30`)

## Running Tests & Validation

```bash
npm test
npm run validate
```

## Offline Mode, PDPA & Cloud Sync

- **Offline PWA**: `sw.js` precaches the app shell + HSK 1 starter data, caches webfonts in `hsk-thai-fonts-v1`, lazily caches HSK 2–9 packs in `hsk-thai-data-v2` on demand, uses `event.waitUntil()` for background revalidation, and displays an in-app update toast when a new version is ready.
- **Privacy & PDPA**: `#/settings` provides full Privacy/PDPA & Terms disclosures along with one-tap JSON export and complete local data deletion.
- **Cloud Sync Security**: **Never** put `service_role` or `sb_secret_*` keys in client code. Only use your Supabase project URL and public `anon` key with Row-Level Security (RLS).
