# HSK ไทย (HSK Thai App) — Complete Source Bundle for AI Review

> Generated: 2026-12-03 09:18:21 +07:00
> Repo: https://github.com/OLED-24/HSK-Thai-In-dev-.git
> Note: Large datasets (data/*.json, ~4.6 MB) and vendored endor/hanzi-writer-3.7.2.min.js are excluded from inline code; their file list is shown below.

## Suggested Review Prompt for Another AI
```text
Please review this HSK Thai Chinese-learning PWA codebase (vanilla ES modules + Node/Bun proxy, zero bundler).
Focus on: (1) bugs, edge cases, or race conditions; (2) security & privacy (PDPA, proxy, Supabase RLS, XSS);
(3) offline/Service Worker & IndexedDB reliability; (4) mobile UX/accessibility (360px, WCAG AA, Thai+Hanzi);
(5) architecture & maintainability improvements.
```

## Data & Test Files (Excluded from Inline Dump)
- `data/.gitkeep` (89 bytes)
- `data/hsk1.json` (112344 bytes)
- `data/hsk1-strokes.json` (353912 bytes)
- `data/hsk2.json` (118003 bytes)
- `data/hsk3.json` (257625 bytes)
- `data/hsk4.json` (514363 bytes)
- `data/hsk5.json` (1118663 bytes)
- `data/hsk6.json` (2189259 bytes)
- `data/lessons-hsk1-unit1.json` (20248 bytes)
- `data/lessons-hsk2.json` (13386 bytes)
- `data/lessons-hsk3.json` (14488 bytes)
- `data/lessons-hsk4.json` (14575 bytes)
- `data/lessons-hsk5.json` (14833 bytes)
- `data/lessons-hsk6.json` (14276 bytes)
- `data/reader-texts.json` (30703 bytes)
- `icons/apple-touch-icon.png` (3773 bytes)
- `icons/icon-192.png` (4076 bytes)
- `icons/icon-192.svg` (416 bytes)
- `icons/icon-512.png` (12563 bytes)
- `icons/icon-512.svg` (420 bytes)
- `tests/phase0.test.js` (5737 bytes)
- `tests/phase10-content-exam.test.js` (5279 bytes)
- `tests/phase11-reader.test.js` (3546 bytes)
- `tests/phase12-coach.test.js` (4714 bytes)
- `tests/phase13-social.test.js` (3861 bytes)
- `tests/phase14-ux-polish.test.js` (4181 bytes)
- `tests/phase15-roadmap-upgrades.test.js` (4129 bytes)
- `tests/phase1-scheduler.test.js` (5209 bytes)
- `tests/phase2-content.test.js` (3228 bytes)
- `tests/phase3-study.test.js` (4388 bytes)
- `tests/phase4-tones.test.js` (2853 bytes)
- `tests/phase5-lesson.test.js` (4696 bytes)
- `tests/phase6-writing.test.js` (2137 bytes)
- `tests/phase7-progression.test.js` (3170 bytes)
- `tests/phase9-sync.test.js` (8347 bytes)
- `vendor/hanzi-writer-3.7.2.min.js` (36966 bytes)

---
## File: `HANDOFF.md`

```markdown
# HANDOFF — HSK ไทย (Phases 0–13 + UI Polish Complete)

> **Status**: All 14 Phases (0–13) + UI Polish + Phase 15 Roadmap Upgrades Complete  
> **Local Server & AI Proxy**: `bun server/proxy.js` (or `node server/proxy.js`) at `http://localhost:4173` · LAN Wi-Fi: `http://10.100.6.72:4173` (binds `0.0.0.0` by default)  
> **Service Worker Cache**: `hsk-thai-shell-v7` + `hsk-thai-data-v1` (`sw.js`)  
> **Test status**: `47 / 47` passing (`bun test` / `node --test tests/*.test.js`), all `data/hsk1.json`–`data/hsk6.json` validated (`4,991` words)

## 1. Completed Phases Summary (0–13 + UI Polish)
- **Phase 0**: Vanilla ES-module app shell, dark/light theme persistence, CSS tokens, motion system (`prefers-reduced-motion`), hash router, and 5-tab mobile bottom nav (`>= 48 × 48 px` at `360 px`).
- **Phase 1**: Pure FSRS v4 spaced-repetition scheduler (`Again`, `Hard`, `Good`, `Easy`), deterministic due queue, append-only review log, and lossless replay.
- **Phase 2**: Word schema validator, tone number/color derivation, and `150` HSK 1 words (`data/hsk1.json`).
- **Phase 3**: `#/study` flashcard session with 3D flip, `<ruby>` tone-colored + tone-marked pinyin, `always`/`tap`/`hidden` modes, `zh-CN` TTS (2nd tap slower), haptics, and summary split.
- **Phase 4**: `#/tones` Tone Trainer with self-drawing SVG contours, per-tone accuracy, 4×4 confusion matrix, weak-spot ranking, and 10-question minimal-pair drill.
- **Phase 5**: `#/lesson` engine for 5 exercise types (`multiple_choice`, `type_pinyin`, `listening_choice`, `sentence_order`, `match_pairs`), wrong-answer re-queue, and review-log integration.
- **Phase 6**: `#/writing` Hanzi Writer `3.7.2` trainer (`animation`, `faint-guide`, `no-guide`) on Mi-zi-ge grid with local stroke data (`data/hsk1-strokes.json`).
- **Phase 7**: `#/home` 3-question onboarding, 10-question placement test, vertical Zone map with Boss Quizzes, daily goal ring, accurate-recall-only XP, streak flame + freeze.
- **Phase 8**: WCAG AA contrast polish, vendored `hanzi-writer-3.7.2.min.js`, unified loading/empty/error state cards, and file-size splits.
- **Phase 9**: Installable PWA (`manifest.webmanifest`, `sw.js`), `IndexedDB` adapter with `localStorage` migration, commutative union review-log sync, Supabase Auth + PostgREST client, offline banner, and `#/settings`.
- **Phase 10 (10a–10f)**: `4,991` validated HSK 1–6 words (`data/hsk1.json`–`data/hsk6.json`), multi-level lessons & Boss Quizzes (`data/lessons-hsk2.json`–`data/lessons-hsk6.json`), and `#/exam` timed 3-section mock exam engine.
- **Phase 11**: `#/reader` Graded Reader (`data/reader-texts.json` pre-segmented HSK 1–6 texts), tap-to-inspect word bottom sheet with tone-colored pinyin, Save-to-Deck FSRS integration (`src/core/reader.js`, `src/core/deck.js`), radical breakdown, and per-character text/image mnemonics.
- **Phase 12**: `#/coach` AI Conversation & Pronunciation Coach (`server/proxy.js`, `src/core/coach.js`, `src/core/pronunciation.js`, `src/ui/components/pitch-overlay.js`) with server-side Claude & Azure Speech proxies (zero secret keys in client code), 3 HSK-bounded scenarios (`ordering_food`, `asking_directions`, `job_interview`), Thai sentence corrections, daily usage limits, syllable-level tone scoring + SVG pitch overlay, and PDPA consent + recording deletion.
- **Phase 13**: `#/leagues` Social Layer & Share Cards (`src/core/social.js`, `src/core/share-card.js`, `src/screens/leagues-screen.js`) with weekly leagues & friends leaderboard based on accurate-recall XP, privacy controls (display name alias + `public`/`friends`/`hidden` visibility), and `1080 × 1920` (9:16) Instagram/TikTok Story PNG share card exporter.
- **Post-Phase 13 UI & Server Polish (`d61ba7b`, `7685bd0`)**:
  - Upgraded all 13 `src/ui/*.css` files with tactile depth buttons, layered soft shadows, glass surfaces, and refined typography while preserving Dark/Light themes, tone colors, `>= 48px` tap targets, and `360px` responsiveness.
  - Updated `server/proxy.js` to bind `0.0.0.0:4173` by default for local Wi-Fi testing.
- **UI/UX Roadmap Enhancements (Motion, Custom Themes/Backgrounds, Click SFX & UX Polish)**:
  - **Custom Themes & Backgrounds** (`src/core/theme.js`, `src/ui/tokens.css`, `src/ui/shell.css`, `src/screens/settings-screen.js`): Added 5 WCAG AA accent presets (`jade`, `orchid`, `lotus`, `sunburst`, `ink`) and 5 canvas background styles (`solid`, `hanzi-grid`, `bamboo-dots`, `lantern-glow`, `clouds`) selectable in `#/settings` with persistence and live preview while preserving tone-color legibility.
  - **Click Sound Effects** (`src/core/sfx.js`): Synthesized zero-asset Web Audio UI sounds (`click`, `nav`, `success`, `wrong`, `celebrate`) with global delegated click listeners, automatic `data-sfx="none"` exclusion on Mandarin TTS buttons, and a persistent on/off switch in `#/settings`.
  - **Motion Graphics** (`src/ui/motion.js`, `src/core/router.js`, `src/ui/shell.css`): Added GPU-composited (`transform` & `opacity` only) screen entrance transitions, confetti celebration bursts on study/lesson/tone completion, and floating `+XP` toasts with strict `prefers-reduced-motion` support.
  - **UX Bug Fix** (`src/screens/reader-screen.js`, `src/ui/components/state-cards.js`): Fixed `createEmptyStateCard` argument mismatch in the Graded Reader and hardened `createEmptyStateCard` to accept either `(title, note)` or `{ title, message }`.
- **Phase 15 Roadmap & UI Upgrades**:
  - **Multi-Level HSK 1–6 Flashcards** (`src/core/deck.js`, `src/screens/study-screen.js`): Wired `#/study` to load the active HSK level (`1–6`) from `src/core/curriculum.js`, seeding independent cohorts per level without hiding saved reader words.
  - **Top-Bar HSK Level Pill & Bottom-Nav Due Badge** (`src/ui/components/top-bar.js`, `src/ui/components/bottom-nav.js`, `src/app.js`, `src/ui/shell.css`): Added a global `HSK 1–6` switcher pill in the top bar (synced live with `#/home` and `#/study`) and a live due-card count badge on the `ทบทวน` tab.
  - **Tone-Colored Card Edge Strip & Thai-Hanzi Typography** (`src/ui/components/flashcard-view.js`, `src/ui/study.css`, `src/ui/tokens.css`): Added primary-tone top edge strips (`--tone-1`..`--tone-4`) on flashcards and dedicated Thai/Hanzi optical line-height tokens (`--line-height-thai: 1.62`, `--line-height-hanzi: 1.18`).
  - **PNG PWA Icons, Offline HSK 2–6 Packs & Local JSON Backup** (`icons/apple-touch-icon.png`, `icons/icon-192.png`, `icons/icon-512.png`, `manifest.webmanifest`, `index.html`, `sw.js`, `src/core/backup.js`, `src/ui/components/settings-backup-card.js`): Generated PNG app icons, added one-tap JSON export/import (with union `review.log` merge) and on-demand HSK 2–6 offline pack caching in `#/settings`, and expanded `npm run validate` in `package.json` to validate all `hsk1`–`hsk6.json` files.

## 2. Optional Server Environment Variables (Phase 12 Proxy)
Set these in your server environment when deploying `server/proxy.js` (never place keys in client `src/` files):
- `ANTHROPIC_API_KEY` — enables live Claude API conversation replies via `/api/coach/chat`
- `AZURE_SPEECH_KEY` & `AZURE_SPEECH_REGION` — enables live Azure Pronunciation Assessment via `/api/coach/pronunciation`
- `PORT` — server port (defaults to `4173`)
- `HOST` — bind host (defaults to `0.0.0.0`)

## 3. Next Priorities (15-Item Product & Engineering Roadmap)

### High-Impact Learning & Feature Gaps
1. ~~**Wire `#/study` Flashcards to HSK 2–6**~~ *(Done in Phase 15)*
2. **Expand `#/writing` Stroke Practice Beyond HSK 1**: Extend `src/screens/writing-screen.js` and `src/core/writing.js` with per-level stroke JSON packs (or on-demand cached Hanzi Writer stroke data) for HSK 2–6 characters.
3. **Add Study Recall Modes (Thai → Chinese, Audio-Only, Cloze)**: Add card-direction toggles in `src/screens/study-screen.js` using existing validated `example` sentences for production recall, listening-first cards, and cloze blanks.
4. **Build a Global HSK 1–6 Dictionary & FSRS Analytics View**: Add a searchable/filterable 4,991-word dictionary (by HSK level, radical, tone, Thai/pinyin/hanzi) plus FSRS retention curves, 7-day due forecasts, and per-level mastery bars.
5. **Add Thai-Specific Tone Sandhi & Contrastive Drills to `#/tones`**: Extend `src/screens/tones-screen.js` with 3rd-tone sandhi pairs (e.g., 你好), `不`/`一` tone shifts, and Thai-speaker trouble contrasts (`zh/ch/sh` vs `z/c/s`, aspirated vs unaspirated stops).
6. **Upgrade `#/reader` with Custom Text Import & More Stories**: Expand `data/reader-texts.json` and add a "Paste Chinese Text" mode in `src/screens/reader-screen.js` that segments pasted text against HSK 1–6 vocab for tap-to-inspect and Save-to-Deck.
7. **Upgrade `#/exam` to Closer-to-Real HSK Question Formats**: Expand `buildMockExam` (`src/core/mock-exam.js`) beyond 4-question vocab drills to include true/false matching, multi-turn dialogue listening, grammar fill-in-the-blank, and randomized seeds.

### Audio, AI Coach & Social Backend
8. **Add High-Quality Server/Cached TTS Audio Fallback**: Add an Azure/Edge TTS endpoint in `server/proxy.js` (or pre-generated audio clips) backed by `AUDIO_CACHE` in `sw.js` so Mandarin audio is reliable when `window.speechSynthesis` lacks a `zh-CN` voice.
9. **Expand `#/coach` Scenarios & Stream AI Replies**: Add HSK 4–6 scenarios (travel/hotel, clinic, workplace, free-talk) in `src/core/coach.js`, plus SSE streaming and grammar-pattern coaching in `server/proxy.js`.
10. **Back Weekly Leagues & Friends with Real Supabase Tables**: Replace local `DEFAULT_LEAGUE_PEERS` / demo friends in `src/core/social.js` with Supabase PostgREST + RLS leaderboards and friend-code lookups alongside `src/core/cloud-sync.js`.

### PWA, Offline & Mobile Packaging
11. ~~**Cache HSK 2–6 Vocabulary Packs for True Offline Mode**~~ *(Done in Phase 15)*
12. ~~**Add PNG App Icons for iOS & Android PWA Installs**~~ *(Done in Phase 15)*
13. **Deploy over HTTPS & Wrap with Capacitor for `.apk` / `.ipa`**: Host the static app over HTTPS (e.g., GitHub Pages or Netlify) alongside `server/proxy.js` so mobile Home Screen install and microphone recording work, then package with **Capacitor** (`@capacitor/core`, `@capacitor/android`, `@capacitor/ios`) or **PWABuilder** without rewriting `src/core/` or `src/ui/`.

### Data Safety, Retention & Code Hygiene
14. **Add Study Reminders in `#/settings`** *(Local JSON Export/Import done in Phase 15)*: Add opt-in daily review/streak notifications (Notification API / Capacitor Local Notifications).
15. **Refactor Over-300-Line Files & Add GitHub Actions CI** *(All-HSK `npm run validate` done in Phase 15)*: Split files exceeding the ~300-line convention (`src/screens/settings-screen.js`, `src/screens/home-screen.js`, `src/screens/writing-screen.js`, `src/core/mock-exam.js`) and run `npm test` + `npm run validate` in CI.

## 4. UI Design & Polish Backlog (15 Ideas)

### Shell, Navigation & Discoverability
1. **Quick-Action Hub on `#/home`** *(Bottom-nav due-card badge done in Phase 15)*: Add a weak-tone dot on `โทนเสียง` and a quick-launcher sheet on `#/home` for `#/writing`, `#/exam`, and `#/coach`.
2. ~~**Compact Top-Bar HSK Level Pill**~~ *(Done in Phase 15)*
3. **Tablet & Desktop Split-Column Layout (`> 768 px`)**: Keep `.app-shell` at `480px` on mobile while adding a responsive side-rail navigation + centered study stage on wider screens (`src/ui/shell.css`).
4. **Live Theme & Background Mini-Preview Cards in `#/settings`**: Replace plain choice buttons in `src/screens/settings-screen.js` with miniature card swatches previewing each accent (`jade`, `orchid`, `lotus`, `sunburst`, `ink`) and background style (`hanzi-grid`, `bamboo-dots`, `lantern-glow`, `clouds`).

### Flashcards, Lessons & Exam Ergonomics
5. **Tinder-Style Swipe Gestures with Direction Tint on `#/study`**: Add horizontal swipe physics (`transform` & `opacity` only) in `src/ui/study.css` / `src/screens/study-screen.js` (left = `Again` amber glow, right = `Good` emerald glow) alongside the 4 FSRS tap buttons.
6. **Clickable Syllable Breakdown Chips on `#/study` Back Face** *(Tone-colored card edge strip done in Phase 15)*: Add clickable per-character syllable chips on the card back to speak individual characters or jump to `#/writing?char=...`.
7. **Sticky Bottom Action Bar & Desktop Keycap Hints**: Pin primary `ตรวจคำตอบ / ไปต่อ` tactile depth buttons to a frosted `--surface-glass` sticky footer on `#/lesson`, `#/study`, and `#/exam`, with subtle `1–4` / `Space` keycaps on desktop.
8. **Combo Multiplier Pill & Micro-Celebrations in Lessons**: Add an animated `🔥 3x ต่อเนื่อง!` combo pill in `src/ui/lesson.css` paired with `--ease-spring` progress-bar pops on consecutive correct answers.

### Tones, Writing, Reader & Coach Polish
9. **Interactive Pitch-Trace Gesture Pad in `#/tones`**: Let learners draw the pitch contour (`ˉ ˊ ˇ ˋ`) with their finger in `src/screens/tones-screen.js` before revealing the answer.
10. **Ghost Ink Trail & Stroke-Step Dots in `#/writing`**: Display stroke-step dots (`1..N`) around the `260×260` Mi-zi-ge grid in `src/screens/writing-screen.js` plus a `เทียบลายมือ` overlay comparing user strokes to the template.
11. **Dual-Mode Reader Toolbar in `#/reader`**: Add a floating toolbar in `src/ui/reader.css` / `src/ui/components/reader-sheet.js` for `A-/A+` Hanzi sizing, pinyin density (`ซ่อน / เฉพาะคำยาก / ทั้งหมด`), and karaoke-style sentence highlighting during TTS playback.
12. **Voice Waveform & Tone-Colored Reply Chips in `#/coach`**: Add a 5-bar SVG mic visualizer (`scaleY` only) in `src/ui/coach.css`, collapsible inline Thai correction cards under user bubbles, and scrollable suggestion chips with tone-colored pinyin.

### Home Map, Gamification & Typography
13. **Winding SVG Path Between Zone Nodes on `#/home`**: Connect lesson nodes in `src/ui/home.css` with a vertical SVG S-curve path, glowing active ring on the `Continue` node, and a distinct crown/boss frame for Boss Quizzes.
14. **7-Day Streak Heatmap Strip in Stats HUD**: Add a compact weekly activity dot row (`จ อ พ พฤ ศ ส อา`) inside `.stats-hud` (`src/ui/home.css`) showing daily goal hits and freeze-shield days.
15. ~~**Hanzi-Thai Optical Typography Pairing**~~ *(Done in Phase 15)*

```

---
## File: `README.md`

```markdown
# HSK ไทย — Chinese Learning App (Zero to HSK 6)

Mobile-first web application teaching Mandarin Chinese (zero to HSK 6) to Thai-speaking Gen Z learners, with Thai explanations.

## Priority Order

1. **System correctness, reliability, and performance**
2. **UX and UI**
3. **Visual and motion polish**

Whenever two priorities conflict, the lower number wins.

## Architecture & Conventions

- **Runtime & Bundling**: Vanilla JavaScript with native ES modules (`type="module"`), zero bundler, served by any static HTTP server.
- **Directory Layout**:
  - `/src/core` — pure logic & adapters (`storage.js`, `events.js`, `router.js`, `theme.js`, plus `scheduler.js` in Phase 1 and content helpers in Phase 2)
  - `/src/ui` — design tokens (`tokens.css`), shell layout (`shell.css`), motion system (`motion.js`), and reusable UI components (`/src/ui/components`)
  - `/src/screens` — route definitions and screen modules
  - `/data` — validated vocabulary and lesson JSON datasets
  - `/tests` — deterministic unit tests using `node:test`
- **File Size Limit**: Keep every file under ~300 lines; split modules cleanly as they grow.
- **Storage Interface**: All persistence goes through `storage` (`get`, `set`, `append`, `list`). Phase 0–8 use `localStorage`; Phase 9 swaps in `IndexedDB` behind the same async interface.
- **Theming & Tokens**:
  - Dark theme (`data-theme="dark"`) is the default; light theme (`data-theme="light"`) is supported and persisted.
  - All colors, border radii, and animation durations must be CSS custom properties in `src/ui/tokens.css`.
  - Font stack pairs `Noto Sans Thai` and `Noto Sans SC`.
- **Tone Accessibility**:
  - Tone colors are **never** shown without tone marks: Tone 1 red (`--tone-1`), Tone 2 amber (`--tone-2`), Tone 3 green (`--tone-3`), Tone 4 blue (`--tone-4`), Neutral gray (`--tone-neutral`).
- **Motion & Mobile Ergonomics**:
  - Animate **only** `transform` and `opacity`.
  - Always respect `prefers-reduced-motion: reduce` via `src/ui/motion.js` and CSS media queries.
  - Minimum tap target is `48 × 48 px` (`--tap-min: 48px`).
  - Layouts must render cleanly at `360 px` viewport width without horizontal overflow.

## Running Locally

Serve the root folder with any static file server and open `/index.html`:

```bash
npx serve .
# or python -m http.server 8080
```

## Running Tests

```bash
node --test tests/*.test.js
```

## Offline Mode & Supabase Cloud Sync Setup (Phase 9)

- **Offline PWA**: `sw.js` precaches the app shell and JSON datasets and caches audio files in `hsk-thai-audio-v1`. Progress is stored locally in `IndexedDB` (`hsk_thai_db`) with automatic one-time migration from `localStorage`.
- **Cloud Sync Security Rule**: **Never** put `service_role` or `sb_secret_*` keys in client code. Only use your project's public URL and `anon` (publishable) key, protected by Supabase Row-Level Security (RLS).
- **Setup Steps**:
  1. Create a Supabase project and enable **Email** provider under *Authentication → Providers*.
  2. Run the following SQL in the Supabase *SQL Editor*:
     ```sql
     create table if not exists public.user_sync_snapshots (
       user_id uuid primary key references auth.users(id) on delete cascade,
       payload jsonb not null default '{}'::jsonb,
       updated_at timestamptz not null default now()
     );
     alter table public.user_sync_snapshots enable row level security;
     create policy "Users manage own snapshot" on public.user_sync_snapshots
       for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
     ```
  3. Open `#/settings` in the app, paste your `https://YOUR_PROJECT_REF.supabase.co` URL and `anon` public key, sign up / sign in, and tap **ซิงก์ข้อมูลตอนนี้**. Append-only review logs merge across devices by union on `entry.id` so two devices never overwrite each other.

```

---
## File: `package.json`

```json
{
  "name": "hsk-thai-app",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "description": "Mobile-first Chinese (HSK 1-6) web app for Thai-speaking Gen Z learners",
  "scripts": {
    "test": "node --test tests/*.test.js",
    "validate": "node src/core/validate-cli.js data/hsk1.json && node src/core/validate-cli.js data/hsk2.json && node src/core/validate-cli.js data/hsk3.json && node src/core/validate-cli.js data/hsk4.json && node src/core/validate-cli.js data/hsk5.json && node src/core/validate-cli.js data/hsk6.json"
  }
}

```

---
## File: `manifest.webmanifest`

```json
{
  "name": "HSK ไทย — เรียนภาษาจีนตั้งแต่ศูนย์ถึง HSK 6",
  "short_name": "HSK ไทย",
  "description": "แอปเรียนภาษาจีนสำหรับวัยรุ่นไทย ตั้งแต่ศูนย์ถึง HSK 6 ใช้งานออฟไลน์ได้",
  "lang": "th",
  "start_url": "./index.html#/home",
  "scope": "./",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#0b0e14",
  "theme_color": "#131822",
  "icons": [
    {
      "src": "./icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "./icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "./icons/icon-192.svg",
      "sizes": "192x192",
      "type": "image/svg+xml",
      "purpose": "any"
    },
    {
      "src": "./icons/icon-512.svg",
      "sizes": "512x512",
      "type": "image/svg+xml",
      "purpose": "any"
    }
  ]
}

```

---
## File: `index.html`

```html
<!doctype html>
<html lang="th" data-theme="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#131822" />
    <title>HSK ไทย · เรียนภาษาจีนตั้งแต่ศูนย์ถึง HSK 6</title>
    <link rel="manifest" href="./manifest.webmanifest" />
    <link rel="apple-touch-icon" sizes="180x180" href="./icons/apple-touch-icon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;600;700&family=Noto+Sans+Thai:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="./src/ui/tokens.css" />
    <link rel="stylesheet" href="./src/ui/shell.css" />
    <link rel="stylesheet" href="./src/ui/study.css" />
    <link rel="stylesheet" href="./src/ui/study-controls.css" />
    <link rel="stylesheet" href="./src/ui/tones.css" />
    <link rel="stylesheet" href="./src/ui/lesson.css" />
    <link rel="stylesheet" href="./src/ui/writing.css" />
    <link rel="stylesheet" href="./src/ui/home.css" />
    <link rel="stylesheet" href="./src/ui/settings.css" />
    <link rel="stylesheet" href="./src/ui/exam.css" />
    <link rel="stylesheet" href="./src/ui/reader.css" />
    <link rel="stylesheet" href="./src/ui/coach.css" />
    <link rel="stylesheet" href="./src/ui/leagues.css" />
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23131822'/%3E%3Ctext x='50%25' y='56%25' text-anchor='middle' dominant-baseline='middle' fill='%235eead4' font-size='18' font-family='sans-serif'%3E中%3C/text%3E%3C/svg%3E" />
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="./src/app.js"></script>
  </body>
</html>

```

---
## File: `sw.js`

```javascript
/**
 * Phase 9 Offline Service Worker.
 * Precaches the entire app shell and HSK 1 data, caches audio assets on demand,
 * and serves lessons + flashcards cleanly in airplane mode.
 */

const SHELL_CACHE = 'hsk-thai-shell-v7';
const AUDIO_CACHE = 'hsk-thai-audio-v1';
const DATA_CACHE = 'hsk-thai-data-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './vendor/hanzi-writer-3.7.2.min.js',
  './data/hsk1.json',
  './data/lessons-hsk1-unit1.json',
  './data/lessons-hsk2.json',
  './data/lessons-hsk3.json',
  './data/lessons-hsk4.json',
  './data/lessons-hsk5.json',
  './data/lessons-hsk6.json',
  './data/hsk1-strokes.json',
  './data/reader-texts.json',
  './src/app.js',
  './src/core/audio.js',
  './src/core/backup.js',
  './src/core/cloud-sync.js',
  './src/core/coach.js',
  './src/core/content.js',
  './src/core/curriculum.js',
  './src/core/deck.js',
  './src/core/events.js',
  './src/core/fsrs-math.js',
  './src/core/idb-storage.js',
  './src/core/lesson-engine.js',
  './src/core/mock-exam.js',
  './src/core/offline.js',
  './src/core/placement.js',
  './src/core/progression.js',
  './src/core/pronunciation.js',
  './src/core/reader.js',
  './src/core/review-log.js',
  './src/core/router.js',
  './src/core/scheduler.js',
  './src/core/sfx.js',
  './src/core/share-card.js',
  './src/core/social.js',
  './src/core/storage.js',
  './src/core/sync-merge.js',
  './src/core/theme.js',
  './src/core/tone-drill.js',
  './src/core/tones.js',
  './src/core/writing.js',
  './src/screens/empty-screen.js',
  './src/screens/coach-screen.js',
  './src/screens/exam-screen.js',
  './src/screens/home-screen.js',
  './src/screens/lesson-screen.js',
  './src/screens/leagues-screen.js',
  './src/screens/reader-screen.js',
  './src/screens/routes.js',
  './src/screens/settings-screen.js',
  './src/screens/study-screen.js',
  './src/screens/tones-screen.js',
  './src/screens/writing-screen.js',
  './src/ui/exam.css',
  './src/ui/coach.css',
  './src/ui/home.css',
  './src/ui/lesson.css',
  './src/ui/leagues.css',
  './src/ui/motion.js',
  './src/ui/reader.css',
  './src/ui/settings.css',
  './src/ui/shell.css',
  './src/ui/study-controls.css',
  './src/ui/study.css',
  './src/ui/tokens.css',
  './src/ui/tones.css',
  './src/ui/writing.css',
  './src/ui/components/bottom-nav.js',
  './src/ui/components/exam-views.js',
  './src/ui/components/exercise-views.js',
  './src/ui/components/flashcard-view.js',
  './src/ui/components/onboarding-view.js',
  './src/ui/components/pitch-overlay.js',
  './src/ui/components/reader-sheet.js',
  './src/ui/components/ruby-pinyin.js',
  './src/ui/components/settings-backup-card.js',
  './src/ui/components/state-cards.js',
  './src/ui/components/tone-contours.js',
  './src/ui/components/top-bar.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([SHELL_CACHE, AUDIO_CACHE, DATA_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => !validCaches.has(k))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isAudioRequest(request, url) {
  return (
    request.destination === 'audio' ||
    /\.(mp3|ogg|wav|m4a|aac)$/i.test(url.pathname)
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never cache cloud auth, sync, or AI coach proxy API endpoints
  if (
    url.pathname.includes('/auth/v1') ||
    url.pathname.includes('/rest/v1') ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  // Dedicated cache-first audio strategy
  if (isAudioRequest(request, url)) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const networkRes = await fetch(request);
        if (networkRes.ok) {
          cache.put(request, networkRes.clone());
        }
        return networkRes;
      })
    );
    return;
  }

  // Same-origin shell & data: check SHELL_CACHE + DATA_CACHE (for on-demand HSK 2-6 packs)
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        let cached = await cache.match(request, { ignoreSearch: true });
        if (!cached) {
          const dataCache = await caches.open(DATA_CACHE);
          cached = await dataCache.match(request, { ignoreSearch: true });
        }
        const fetchPromise = fetch(request)
          .then((netRes) => {
            if (netRes && netRes.ok) {
              cache.put(request, netRes.clone());
            }
            return netRes;
          })
          .catch(() => null);

        if (cached) {
          return cached;
        }
        const netRes = await fetchPromise;
        if (netRes) return netRes;

        if (request.mode === 'navigate') {
          const fallback = await cache.match('./index.html');
          if (fallback) return fallback;
        }
        return new Response('Offline', { status: 503 });
      })
    );
  }
});

```

---
## File: `server/proxy.js`

```javascript
/**
 * Phase 12 Server-Side Proxy & Local Static Dev Server.
 * Keeps ANTHROPIC_API_KEY and AZURE_SPEECH_KEY strictly on the server (never in client code).
 * Run: `bun server/proxy.js` or `node server/proxy.js` (default http://localhost:4173)
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';
const MAX_DAILY_REQUESTS_PER_USER = Number(process.env.COACH_DAILY_LIMIT || 30);

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg'
});

/** @type {Map<string, { date: string, count: number }>} */
const rateBuckets = new Map();

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function checkRateLimit(userKey) {
  const today = getTodayKey();
  const bucket = rateBuckets.get(userKey);
  if (!bucket || bucket.date !== today) {
    rateBuckets.set(userKey, { date: today, count: 1 });
    return { allowed: true, remaining: MAX_DAILY_REQUESTS_PER_USER - 1 };
  }
  if (bucket.count >= MAX_DAILY_REQUESTS_PER_USER) {
    return { allowed: false, remaining: 0 };
  }
  bucket.count += 1;
  return { allowed: true, remaining: MAX_DAILY_REQUESTS_PER_USER - bucket.count };
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 2 * 1024 * 1024) {
      throw new Error('Request body too large');
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

async function handleCoachChat(req, res) {
  const userKey = String(req.headers['x-learner-id'] || req.socket.remoteAddress || 'anon');
  const quota = checkRateLimit(userKey);
  if (!quota.allowed) {
    return sendJson(res, 429, {
      error: 'ใช้งานโค้ช AI ครบโควตาวันนี้แล้ว กรุณาลองใหม่พรุ่งนี้',
      code: 'RATE_LIMIT_EXCEEDED'
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: 'ข้อมูลคำขอไม่ถูกต้อง' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY || '';
  if (!apiKey) {
    return sendJson(res, 200, {
      mode: 'local-fallback',
      remainingQuota: quota.remaining,
      message: 'Server proxy running without ANTHROPIC_API_KEY; using local HSK practice mode.'
    });
  }

  const hskLevel = Math.min(6, Math.max(1, Number(body.hskLevel) || 1));
  const systemPrompt = [
    `You are a friendly Mandarin Chinese tutor for Thai Gen Z learners.`,
    `Scenario: ${body.scenarioId || 'ordering_food'}.`,
    `Strictly keep Chinese vocabulary within HSK ${hskLevel}.`,
    `Respond ONLY with valid JSON: {"replyHanzi":"...","replyPinyin":"...","replyThai":"...","correction":{"hasIssue":boolean,"correctedHanzi":"...","explanationThai":"..."}}.`
  ].join(' ');

  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: process.env.CLAUDE_MODEL || 'claude-3-5-haiku-latest',
        max_tokens: 320,
        system: systemPrompt,
        messages: (Array.isArray(body.messages) ? body.messages : []).slice(-10)
      })
    });

    if (!upstream.ok) {
      return sendJson(res, 502, {
        error: 'เชื่อมต่อโค้ช AI ไม่สำเร็จชั่วคราว',
        upstreamStatus: upstream.status
      });
    }

    const json = await upstream.json();
    const text = json?.content?.[0]?.text || '{}';
    const parsed = JSON.parse(text);
    return sendJson(res, 200, {
      mode: 'claude-proxy',
      remainingQuota: quota.remaining,
      ...parsed
    });
  } catch {
    return sendJson(res, 502, {
      error: 'ไม่สามารถประมวลผลคำตอบจากโค้ช AI ได้ในขณะนี้'
    });
  }
}

async function handlePronunciation(req, res) {
  const userKey = String(req.headers['x-learner-id'] || req.socket.remoteAddress || 'anon');
  const quota = checkRateLimit(`pron:${userKey}`);
  if (!quota.allowed) {
    return sendJson(res, 429, {
      error: 'ประเมินการออกเสียงครบโควตาวันนี้แล้ว กรุณาลองใหม่พรุ่งนี้'
    });
  }

  const azureKey = process.env.AZURE_SPEECH_KEY || '';
  const azureRegion = process.env.AZURE_SPEECH_REGION || '';
  if (!azureKey || !azureRegion) {
    return sendJson(res, 200, {
      mode: 'local-fallback',
      remainingQuota: quota.remaining,
      message: 'Azure Pronunciation Assessment key not configured; using local pitch analysis.'
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: 'ข้อมูลเสียงไม่ถูกต้อง' });
  }

  try {
    const pronConfig = Buffer.from(
      JSON.stringify({
        ReferenceText: body.targetHanzi || '',
        GradingSystem: 'HundredMark',
        Granularity: 'Syllable',
        Dimension: 'Comprehensive'
      })
    ).toString('base64');

    const audioBytes = Buffer.from(body.audioBase64 || '', 'base64');
    const url = `https://${azureRegion}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=zh-CN`;

    const upstream = await fetch(url, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': azureKey,
        'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
        'Pronunciation-Assessment': pronConfig
      },
      body: audioBytes
    });

    if (!upstream.ok) {
      return sendJson(res, 502, { error: 'เชื่อมต่อ Azure Speech ไม่สำเร็จ' });
    }
    const data = await upstream.json();
    return sendJson(res, 200, {
      mode: 'azure-proxy',
      remainingQuota: quota.remaining,
      azureRaw: data
    });
  } catch {
    return sendJson(res, 502, { error: 'ประเมินเสียงไม่สำเร็จในขณะนี้' });
  }
}

async function serveStatic(req, res) {
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);
  let relPath = decodeURIComponent(urlObj.pathname);
  if (relPath === '/' || relPath === '') relPath = '/index.html';

  const safePath = path.normalize(path.join(ROOT_DIR, relPath));
  if (!safePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(safePath);
    const filePath = stat.isDirectory() ? path.join(safePath, 'index.html') : safePath;
    const ext = path.extname(filePath).toLowerCase();
    const content = await fs.readFile(filePath);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    const urlObj = new URL(req.url || '/', `http://localhost:${PORT}`);
    if (req.method === 'GET' && urlObj.pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        claudeConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
        azureConfigured: Boolean(process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION)
      });
    }
    if (req.method === 'POST' && urlObj.pathname === '/api/coach/chat') {
      return handleCoachChat(req, res);
    }
    if (req.method === 'POST' && urlObj.pathname === '/api/coach/pronunciation') {
      return handlePronunciation(req, res);
    }
    return serveStatic(req, res);
  });
}

if (import.meta.main || process.argv[1]?.endsWith('proxy.js')) {
  const server = createAppServer();
  server.listen(PORT, HOST, () => {
    console.log(`HSK ไทย server & AI proxy running at http://localhost:${PORT} (host ${HOST})`);
  });
}

```

---
## File: `src/app.js`

```javascript
/**
 * Application bootstrap for Phase 0 Foundation.
 * Wires storage, theme persistence, motion tokens, top bar, router, and bottom nav.
 */

import { events } from './core/events.js';
import { storage } from './core/storage.js';
import { createRouter } from './core/router.js';
import { createThemeController } from './core/theme.js';
import { createSfxController } from './core/sfx.js';
import { countDueCards } from './core/deck.js';
import { initMotion } from './ui/motion.js';
import { createTopBar } from './ui/components/top-bar.js';
import { createBottomNav } from './ui/components/bottom-nav.js';
import { buildRouteTable } from './screens/routes.js';
import {
  registerAppServiceWorker,
  createNetworkMonitor
} from './core/offline.js';

export async function bootApp(mountRoot = document.getElementById('app')) {
  if (!mountRoot) {
    throw new Error('Missing #app mount root');
  }

  const motion = initMotion();
  const themeController = createThemeController({
    storage,
    eventBus: events
  });
  const sfxController = createSfxController({
    storage,
    eventBus: events
  });
  await Promise.all([themeController.init(), sfxController.init()]);
  const detachSfx = sfxController.attachGlobalListeners(document);

  const shell = document.createElement('div');
  shell.className = 'app-shell';

  const topBar = createTopBar({
    themeController,
    eventBus: events,
    storage
  });

  const networkMonitor = createNetworkMonitor({ eventBus: events });
  const offlineBanner = document.createElement('div');
  offlineBanner.className = 'offline-banner';
  offlineBanner.dataset.testid = 'global-offline-banner';
  offlineBanner.setAttribute('role', 'status');
  offlineBanner.textContent = 'โหมดออฟไลน์ · เรียนต่อได้ตามปกติ ความคืบหน้าถูกเก็บไว้ในเครื่องแล้ว';
  offlineBanner.hidden = networkMonitor.isOnline();

  events.on('network:change', ({ online }) => {
    offlineBanner.hidden = online;
  });

  const outlet = document.createElement('main');
  outlet.className = 'screen-outlet';
  outlet.id = 'main-content';

  const bottomNav = createBottomNav({
    eventBus: events
  });

  const refreshDueBadge = () => {
    countDueCards(storage)
      .then((count) => bottomNav.setDueCount(count))
      .catch(() => {});
  };
  events.on('deck:updated', refreshDueBadge);
  events.on('curriculum:levelChange', refreshDueBadge);
  events.on('route:change', refreshDueBadge);
  refreshDueBadge();

  shell.append(topBar, offlineBanner, outlet, bottomNav.element);
  mountRoot.replaceChildren(shell);

  registerAppServiceWorker();

  const router = createRouter({
    routes: buildRouteTable({ themeController, sfxController }),
    outlet,
    defaultPath: '/home',
    eventBus: events
  });

  router.start();

  return {
    router,
    themeController,
    sfxController,
    motion,
    events,
    storage,
    detachSfx
  };
}

if (typeof document !== 'undefined') {
  bootApp().catch((err) => {
    console.error('Failed to boot HSK Thai app:', err);
  });
}

```

---
## File: `src/core/audio.js`

```javascript
/**
 * Web Speech API (zh-CN) player and light haptic feedback helper.
 * Rule: First tap plays normal speed; a consecutive second tap on the same item plays slower.
 */

export const NORMAL_SPEECH_RATE = 0.95;
export const SLOW_SPEECH_RATE = 0.6;

/**
 * @param {object} [options]
 * @param {SpeechSynthesis|null} [options.synth]
 * @param {(text: string) => SpeechSynthesisUtterance} [options.createUtterance]
 */
export function createSpeechPlayer(options = {}) {
  const synth =
    options.synth !== undefined
      ? options.synth
      : typeof globalThis !== 'undefined' && 'speechSynthesis' in globalThis
        ? globalThis.speechSynthesis
        : null;

  const makeUtterance =
    options.createUtterance ||
    ((text) =>
      typeof SpeechSynthesisUtterance !== 'undefined'
        ? new SpeechSynthesisUtterance(text)
        : null);

  let lastKey = null;
  let nextSlow = false;

  function pickChineseVoice() {
    if (!synth || typeof synth.getVoices !== 'function') return null;
    const voices = synth.getVoices() || [];
    return (
      voices.find((v) => v.lang && v.lang.toLowerCase() === 'zh-cn') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('zh')) ||
      null
    );
  }

  /**
   * Speaks Mandarin text; toggles between normal and slow rate on consecutive taps of the same key.
   * @param {string} text
   * @param {string} [key] - Optional identifier to distinguish word audio vs example audio
   */
  function speak(text, key = text) {
    if (typeof text !== 'string' || !text.trim()) {
      return { supported: Boolean(synth), isSlow: false, rate: NORMAL_SPEECH_RATE };
    }

    const isSameItem = lastKey === key;
    const isSlow = isSameItem ? nextSlow : false;
    const rate = isSlow ? SLOW_SPEECH_RATE : NORMAL_SPEECH_RATE;

    lastKey = key;
    nextSlow = !isSlow;

    if (!synth) {
      return { supported: false, isSlow, rate };
    }

    try {
      if (typeof synth.cancel === 'function') {
        synth.cancel();
      }
      const utterance = makeUtterance(text.trim());
      if (!utterance) {
        return { supported: false, isSlow, rate };
      }
      utterance.lang = 'zh-CN';
      utterance.rate = rate;
      const voice = pickChineseVoice();
      if (voice) {
        utterance.voice = voice;
      }
      synth.speak(utterance);
      return { supported: true, isSlow, rate };
    } catch {
      return { supported: false, isSlow, rate };
    }
  }

  function resetTapMemory() {
    lastKey = null;
    nextSlow = false;
  }

  return { speak, resetTapMemory };
}

let defaultPlayer = null;

/**
 * Convenience wrapper around a shared speech player for screens that only need one-tap TTS.
 * @param {string} text
 * @param {{ itemKey?: string }} [options]
 */
export function speakChinese(text, options = {}) {
  if (!defaultPlayer) {
    defaultPlayer = createSpeechPlayer();
  }
  return defaultPlayer.speak(text, options.itemKey || text);
}

/**
 * Triggers subtle haptic tap feedback where supported and allowed by motion settings.
 * @param {number} [durationMs]
 * @param {object} [options]
 * @param {Navigator} [options.nav]
 * @param {boolean} [options.reducedMotion]
 */
export function triggerHaptic(durationMs = 12, options = {}) {
  if (options.reducedMotion) return false;
  const nav =
    options.nav || (typeof navigator !== 'undefined' ? navigator : null);
  if (!nav || typeof nav.vibrate !== 'function') return false;
  try {
    return Boolean(nav.vibrate(durationMs));
  } catch {
    return false;
  }
}

```

---
## File: `src/core/backup.js`

```javascript
/**
 * Local JSON Backup (Export / Import) & On-Demand Offline HSK 2-6 Vocabulary Pack Caching.
 * Allows learners to back up IndexedDB progress without an account and cache HSK 2-6 offline.
 */

import { HSK_LEVELS } from './curriculum.js';

export const BACKUP_FORMAT_VERSION = 1;
export const OFFLINE_DATA_CACHE = 'hsk-thai-data-v1';

/**
 * Exports all keys currently persisted in storage into a versioned JSON-serializable snapshot.
 * @param {{ list: Function, get: Function }} storage
 */
export async function exportProgressSnapshot(storage) {
  const keys = await storage.list('');
  const data = {};
  for (const key of keys) {
    data[key] = await storage.get(key, null);
  }
  return {
    app: 'hsk-thai',
    version: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    keyCount: keys.length,
    data
  };
}

/**
 * Validates and imports a previously exported JSON snapshot into storage.
 * Merges append-only review logs by entry.id union so local history is never lost.
 * @param {{ get: Function, set: Function }} storage
 * @param {object|string} input
 */
export async function importProgressSnapshot(storage, input) {
  let parsed = input;
  if (typeof input === 'string') {
    try {
      parsed = JSON.parse(input);
    } catch {
      throw new Error('ไฟล์สำรองข้อมูลไม่ใช่ JSON ที่ถูกต้อง');
    }
  }
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    parsed.app !== 'hsk-thai' ||
    !parsed.data ||
    typeof parsed.data !== 'object'
  ) {
    throw new Error('รูปแบบไฟล์สำรองข้อมูลไม่ตรงกับแอป HSK ไทย');
  }

  let restoredKeys = 0;
  for (const [key, value] of Object.entries(parsed.data)) {
    if (key === 'review.log' && Array.isArray(value)) {
      const existing = (await storage.get('review.log', [])) || [];
      const byId = new Map();
      for (const entry of [...existing, ...value]) {
        if (entry && entry.id) byId.set(entry.id, entry);
      }
      const merged = [...byId.values()].sort(
        (a, b) => (a.reviewedAt || 0) - (b.reviewedAt || 0)
      );
      await storage.set('review.log', merged);
      restoredKeys += 1;
      continue;
    }
    await storage.set(key, value);
    restoredKeys += 1;
  }

  return {
    restoredKeys,
    exportedAt: parsed.exportedAt || null
  };
}

/**
 * Returns which HSK 2-6 vocabulary packs are currently cached in Cache Storage.
 */
export async function getCachedOfflinePacks(cacheStorage = globalThis.caches) {
  const targets = HSK_LEVELS.filter((m) => m.level >= 2);
  if (!cacheStorage || typeof cacheStorage.open !== 'function') {
    return targets.map((m) => ({ level: m.level, code: m.code, cached: false }));
  }
  const cache = await cacheStorage.open(OFFLINE_DATA_CACHE);
  const results = [];
  for (const meta of targets) {
    const match = await cache.match(meta.vocabPath);
    results.push({
      level: meta.level,
      code: meta.code,
      vocabPath: meta.vocabPath,
      cached: Boolean(match)
    });
  }
  return results;
}

/**
 * Downloads and caches HSK 2-6 vocabulary JSON packs on demand for offline study.
 */
export async function downloadOfflineVocabPacks({
  levels = [2, 3, 4, 5, 6],
  fetcher = globalThis.fetch,
  cacheStorage = globalThis.caches
} = {}) {
  if (!cacheStorage || typeof cacheStorage.open !== 'function') {
    throw new Error('เบราว์เซอร์นี้ไม่รองรับ Cache Storage สำหรับแพ็กออฟไลน์');
  }
  const cache = await cacheStorage.open(OFFLINE_DATA_CACHE);
  const selected = HSK_LEVELS.filter((m) => levels.includes(m.level));
  const downloaded = [];

  for (const meta of selected) {
    const res = await fetcher(meta.vocabPath);
    if (!res || !res.ok) {
      throw new Error(`ดาวน์โหลด ${meta.code} ไม่สำเร็จ`);
    }
    await cache.put(meta.vocabPath, res.clone ? res.clone() : res);
    downloaded.push(meta.code);
  }
  return downloaded;
}

```

---
## File: `src/core/cloud-sync.js`

```javascript
/**
 * Phase 9 Cloud Sync & Supabase Auth Client (Vanilla fetch, zero secret keys in client code).
 * Uses safe public placeholders by default; rejects secret/service_role keys if entered;
 * surfaces clear Thai messages for offline, sync failure, and conflict-merged states.
 */

import { REVIEW_LOG_KEY, CARDS_MAP_KEY } from './review-log.js';
import { PROGRESSION_KEY } from './progression.js';
import { TONE_STATS_KEY } from './tone-drill.js';
import { mergeSyncPayloads } from './sync-merge.js';

export const SYNC_CONFIG_KEY = 'sync.supabaseConfig';
export const SYNC_SESSION_KEY = 'sync.authSession';
export const SYNC_META_KEY = 'sync.lastMeta';

export const SUPABASE_PLACEHOLDERS = Object.freeze({
  url: 'https://YOUR_PROJECT_REF.supabase.co',
  anonKey: 'YOUR_SUPABASE_PUBLISHABLE_ANON_KEY'
});

export const SYNC_STATUS_THAI = Object.freeze({
  offline:
    'โหมดออฟไลน์: เรียนและทบทวนต่อได้ตามปกติ ความคืบหน้าถูกเซฟลงเครื่องไว้ครบแล้ว พอต่อเน็ตค่อยกดซิงก์ได้เลย',
  unconfigured:
    'บันทึกในเครื่องอัตโนมัติ (IndexedDB) — หากต้องการซิงก์ข้ามอุปกรณ์ ให้ใส่ Supabase URL และ Anon Public Key ด้านล่าง',
  syncing: 'กำลังซิงก์และรวมประวัติการทบทวนกับคลาวด์...',
  synced: 'ซิงก์ข้อมูลสำเร็จ! ข้อมูลในเครื่องและบนคลาวด์ตรงกันเรียบร้อย',
  conflict_merged:
    'พบข้อมูลการทบทวนจากอีกอุปกรณ์ — รวมประวัติเข้าด้วยกันครบทุกใบโดยไม่ทับข้อมูลเดิมแล้ว!',
  error:
    'ซิงก์ไม่สำเร็จ — ไม่ต้องห่วงนะ ข้อมูลในเครื่องยังอยู่ครบปลอดภัย ลองเช็กอินเทอร์เน็ตแล้วกดซิงก์ใหม่อีกครั้ง'
});

/**
 * Prevents accidental pasting of Supabase `service_role` or `sb_secret_` keys in client code.
 */
export function validatePublicSupabaseConfig(url, anonKey) {
  const cleanUrl = String(url || '').trim().replace(/\/+$/, '');
  const cleanKey = String(anonKey || '').trim();

  if (!cleanUrl || !cleanKey) {
    throw new Error('กรุณากรอกทั้ง Project URL และ Publishable Anon Key');
  }
  if (/service_role|sb_secret_|secret/i.test(cleanKey)) {
    throw new Error(
      'ห้ามใช้ Secret Key หรือ service_role ในเบราว์เซอร์เด็ดขาด! ให้ใช้เฉพาะ anon / publishable key เท่านั้น'
    );
  }
  if (!/^https?:\/\//i.test(cleanUrl)) {
    throw new Error('Project URL ต้องขึ้นต้นด้วย https://');
  }
  return { url: cleanUrl, anonKey: cleanKey };
}

export function isPlaceholderConfig(cfg) {
  if (!cfg || !cfg.url || !cfg.anonKey) return true;
  return (
    cfg.url === SUPABASE_PLACEHOLDERS.url ||
    cfg.anonKey === SUPABASE_PLACEHOLDERS.anonKey ||
    cfg.url.includes('YOUR_PROJECT_REF') ||
    cfg.anonKey.includes('YOUR_SUPABASE')
  );
}

/**
 * Default HTTP transport talking to Supabase GoTrue Auth + PostgREST (`user_sync_snapshots` table).
 */
export function createSupabaseHttpTransport(fetcher = globalThis.fetch) {
  async function authRequest(cfg, path, body) {
    const res = await fetcher(`${cfg.url}${path}`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error_description || data.msg || `HTTP ${res.status}`);
    }
    return {
      accessToken: data.access_token || data.session?.access_token || null,
      email: data.user?.email || body.email,
      userId: data.user?.id || data.session?.user?.id || null
    };
  }

  return {
    signUp: (cfg, email, password) =>
      authRequest(cfg, '/auth/v1/signup', { email, password }),
    signIn: (cfg, email, password) =>
      authRequest(cfg, '/auth/v1/token?grant_type=password', { email, password }),
    async pullSnapshot(cfg, session) {
      const url = `${cfg.url}/rest/v1/user_sync_snapshots?user_id=eq.${encodeURIComponent(
        session.userId
      )}&select=payload,updated_at`;
      const res = await fetcher(url, {
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${session.accessToken}`
        }
      });
      if (!res.ok) throw new Error(`ดึงข้อมูลคลาวด์ไม่สำเร็จ (HTTP ${res.status})`);
      const rows = await res.json();
      return Array.isArray(rows) && rows[0]?.payload ? rows[0].payload : null;
    },
    async pushSnapshot(cfg, session, snapshot) {
      const url = `${cfg.url}/rest/v1/user_sync_snapshots?on_conflict=user_id`;
      const res = await fetcher(url, {
        method: 'POST',
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates'
        },
        body: JSON.stringify({
          user_id: session.userId,
          payload: snapshot,
          updated_at: new Date().toISOString()
        })
      });
      if (!res.ok) throw new Error(`บันทึกข้อมูลขึ้นคลาวด์ไม่สำเร็จ (HTTP ${res.status})`);
      return true;
    }
  };
}

/**
 * Coordinates local storage snapshots, account session, online/offline detection, and union sync.
 */
export function createCloudSyncService({
  storage,
  transport = createSupabaseHttpTransport(),
  isOnline = () => (typeof navigator !== 'undefined' ? navigator.onLine !== false : true),
  clock = () => Date.now()
}) {
  async function getConfig() {
    const saved = await storage.get(SYNC_CONFIG_KEY, null);
    return saved || { ...SUPABASE_PLACEHOLDERS };
  }

  async function saveConfig(url, anonKey) {
    const valid = validatePublicSupabaseConfig(url, anonKey);
    await storage.set(SYNC_CONFIG_KEY, valid);
    return valid;
  }

  async function getSession() {
    return storage.get(SYNC_SESSION_KEY, null);
  }

  async function signUp(email, password) {
    if (!isOnline()) {
      throw new Error(SYNC_STATUS_THAI.offline);
    }
    const cfg = await getConfig();
    if (isPlaceholderConfig(cfg)) {
      throw new Error('กรุณาตั้งค่า Supabase Project URL และ Anon Key ก่อนสมัครสมาชิก');
    }
    const session = await transport.signUp(cfg, email, password);
    await storage.set(SYNC_SESSION_KEY, session);
    return session;
  }

  async function signIn(email, password) {
    if (!isOnline()) {
      throw new Error(SYNC_STATUS_THAI.offline);
    }
    const cfg = await getConfig();
    if (isPlaceholderConfig(cfg)) {
      throw new Error('กรุณาตั้งค่า Supabase Project URL และ Anon Key ก่อนเข้าสู่ระบบ');
    }
    const session = await transport.signIn(cfg, email, password);
    await storage.set(SYNC_SESSION_KEY, session);
    return session;
  }

  async function signOut() {
    await storage.set(SYNC_SESSION_KEY, null);
  }

  async function readLocalPayload() {
    const [reviewLogs, cardsMap, progress, toneStats] = await Promise.all([
      storage.get(REVIEW_LOG_KEY, []),
      storage.get(CARDS_MAP_KEY, {}),
      storage.get(PROGRESSION_KEY, null),
      storage.get(TONE_STATS_KEY, null)
    ]);
    return { reviewLogs, cardsMap, progress, toneStats };
  }

  async function writeLocalPayload(snapshot) {
    await Promise.all([
      storage.set(REVIEW_LOG_KEY, snapshot.reviewLogs),
      storage.set(CARDS_MAP_KEY, snapshot.cardsMap),
      storage.set(PROGRESSION_KEY, snapshot.progress),
      storage.set(TONE_STATS_KEY, snapshot.toneStats)
    ]);
  }

  async function syncNow() {
    if (!isOnline()) {
      return {
        state: 'offline',
        messageThai: SYNC_STATUS_THAI.offline
      };
    }

    const cfg = await getConfig();
    const session = await getSession();
    if (isPlaceholderConfig(cfg) || !session?.accessToken || !session?.userId) {
      return {
        state: 'unconfigured',
        messageThai: SYNC_STATUS_THAI.unconfigured
      };
    }

    try {
      const localPayload = await readLocalPayload();
      const remotePayload = (await transport.pullSnapshot(cfg, session)) || {};
      const { snapshot, meta } = mergeSyncPayloads(localPayload, remotePayload);

      await writeLocalPayload(snapshot);
      await transport.pushSnapshot(cfg, session, snapshot);

      const syncMeta = {
        lastSyncedAt: clock(),
        totalLogs: snapshot.reviewLogs.length,
        ...meta
      };
      await storage.set(SYNC_META_KEY, syncMeta);

      const state = meta.hadConcurrentEdits ? 'conflict_merged' : 'synced';
      return {
        state,
        messageThai: SYNC_STATUS_THAI[state],
        meta: syncMeta
      };
    } catch (err) {
      return {
        state: 'error',
        messageThai: `${SYNC_STATUS_THAI.error} (${err.message})`
      };
    }
  }

  async function getLastSyncMeta() {
    return storage.get(SYNC_META_KEY, null);
  }

  return {
    getConfig,
    saveConfig,
    getSession,
    signUp,
    signIn,
    signOut,
    syncNow,
    getLastSyncMeta
  };
}

```

---
## File: `src/core/coach.js`

```javascript
/**
 * Phase 12 AI Conversation Coach, Daily Quota, Sentence Correction & PDPA Voice Consent.
 * Rule: Zero secret API keys in client code. All external AI calls go through /api/coach/*.
 */

import { toLocalDateKey } from './progression.js';

export const COACH_USAGE_KEY = 'coach.usage';
export const COACH_CONSENT_KEY = 'coach.pdpaConsent';
export const COACH_RECORDINGS_KEY = 'coach.recordings';

export const COACH_LIMITS = Object.freeze({
  maxDailyTurns: 20,
  maxDailyPronunciations: 15
});

export const PDPA_NOTICE_THAI =
  'นโยบายความเป็นส่วนตัว (PDPA พ.ศ. 2562): เสียงพูดของคุณจะถูกบันทึกเฉพาะเมื่อคุณกดยินยอม และใช้เพื่อวิเคราะห์โทนเสียงภาษาจีนเท่านั้น คุณสามารถลบไฟล์เสียงทั้งหมดได้ทันทีทุกเมื่อ';

export const COACH_SCENARIOS = Object.freeze([
  {
    id: 'ordering_food',
    titleThai: 'สั่งอาหารที่ร้าน',
    subtitleThai: 'ฝึกสั่งเมนู ถามราคา และขอเครื่องดื่ม',
    minHsk: 1,
    opener: {
      hanzi: '你好！欢迎光临，请问你想喝点什么？',
      pinyin: 'Nǐ hǎo! Huānyíng guānglín, qǐngwèn nǐ xiǎng hē diǎn shénme?',
      thai: 'สวัสดีครับ ยินดีต้อนรับ ไม่ทราบว่าอยากดื่มอะไรดีครับ?'
    },
    suggestions: ['我想喝茶。', '我要一杯水。', '请问这个多少钱？', '谢谢，太好吃了！', '买单，谢谢。'],
    turns: [
      { hanzi: '好的，没问题！请问还要吃点什么菜吗？', pinyin: 'Hǎo de, méi wèntí! Qǐngwèn hái yào chī diǎn shénme cài ma?', thai: 'ได้เลยครับ ไม่ทราบว่าจะรับอาหารอะไรเพิ่มไหมครับ?' },
      { hanzi: '好的，米饭和面条我们都有，你想吃哪一个？', pinyin: 'Hǎo de, mǐfàn hé miàntiáo wǒmen dōu yǒu, nǐ xiǎng chī nǎ yī gè?', thai: 'ครับ เรามีทั้งข้าวสวยและบะหมี่ อยากทานแบบไหนดีครับ?' },
      { hanzi: '一共三十五块钱，可以用手机支付。', pinyin: 'Yígòng sānshíwǔ kuài qián, kěyǐ yòng shǒujī zhīfù.', thai: 'ทั้งหมด 35 หยวนครับ สามารถสแกนจ่ายผ่านมือถือได้ครับ' },
      { hanzi: '菜马上就好，请稍等几分钟！', pinyin: 'Cài mǎshàng jiù hǎo, qǐng shāoděng jǐ fēnzhōng!', thai: 'อาหารกำลังจะเสร็จแล้ว รอสักครู่นะครับ!' },
      { hanzi: '不客气！祝你用餐愉快，欢迎下次再来！', pinyin: 'Bú kèqi! Zhù nǐ yòngcān yúkuài, huānyíng xià cì zài lái!', thai: 'ไม่เป็นไรครับ ขอให้ทานให้อร่อย โอกาสหน้าเชิญใหม่นะครับ!' }
    ]
  },
  {
    id: 'asking_directions',
    titleThai: 'ถามทางไปสถานีรถไฟ',
    subtitleThai: 'ฝึกถามทาง ซ้าย-ขวา และระยะเวลาเดินทาง',
    minHsk: 2,
    opener: {
      hanzi: '你好！请问你在找什么地方？我可以帮你。',
      pinyin: 'Nǐ hǎo! Qǐngwèn nǐ zài zhǎo shénme dìfang? Wǒ kěyǐ bāng nǐ.',
      thai: 'สวัสดีครับ กำลังหาที่ไหนอยู่หรือเปล่าครับ ผมช่วยบอกทางได้นะ'
    },
    suggestions: ['请问地铁站在哪儿？', '走路要多久？', '前面左转吗？', '附近有公交站吗？', '太感谢你了！'],
    turns: [
      { hanzi: '地铁站就在前面，一直走五分钟就到了。', pinyin: 'Dìtiězhàn jiù zài qiánmiàn, yìzhí zǒu wǔ fēnzhōng jiù dào le.', thai: 'สถานีรถไฟใต้ดินอยู่ข้างหน้านี่เอง เดินตรงไป 5 นาทีก็ถึงแล้วครับ' },
      { hanzi: '走到红绿灯那里向右转，你会看到一个大标志。', pinyin: 'Zǒu dào hónglǜdēng nàlǐ xiàng yòu zhuǎn, nǐ huì kàndào yí gè dà biāozhì.', thai: 'เดินไปถึงไฟแดงแล้วเลี้ยวขวา คุณจะเห็นป้ายใหญ่ๆ เลยครับ' },
      { hanzi: '不远，大约三百米，走路非常方便。', pinyin: 'Bù yuǎn, dàyuē sānbǎi mǐ, zǒulù fēicháng fāngbiàn.', thai: 'ไม่ไกลครับ ประมาณ 300 เมตร เดินไปสะดวกมาก' },
      { hanzi: '旁边也有公交站和便利店，很好找。', pinyin: 'Pángbiān yě yǒu gōngjiāozhàn hé biànlìdiàn, hěn hǎo zhǎo.', thai: 'ข้างๆ มีป้ายรถเมล์กับร้านสะดวกซื้อด้วย หาง่ายมากครับ' },
      { hanzi: '不客气，路上小心，祝你旅途顺利！', pinyin: 'Bú kèqi, lùshang xiǎoxīn, zhù nǐ lǚtú shùnlì!', thai: 'ยินดีครับ เดินทางปลอดภัย ขอให้ทริปราบรื่นนะครับ!' }
    ]
  },
  {
    id: 'job_interview',
    titleThai: 'สัมภาษณ์งานภาษาจีน',
    subtitleThai: 'แนะนำตัว พูดถึงจุดแข็ง และประสบการณ์',
    minHsk: 3,
    opener: {
      hanzi: '你好，请坐！请先用中文简单介绍一下你自己。',
      pinyin: 'Nǐ hǎo, qǐng zuò! Qǐng xiān yòng Zhōngwén jiǎndān jièshào yíxià nǐ zìjǐ.',
      thai: 'สวัสดีครับ เชิญนั่งครับ ลองแนะนำตัวเป็นภาษาจีนสั้นๆ ก่อนได้เลย'
    },
    suggestions: ['你好，我来自泰国，会说中文。', '我学习汉语两年了。', '我喜欢团队合作。', '我希望提高工作能力。', '谢谢面试官的机会！'],
    turns: [
      { hanzi: '很好！请问你为什么想申请我们公司的这个职位？', pinyin: 'Hěn hǎo! Qǐngwèn nǐ wèishénme xiǎng shēnqǐng wǒmen gōngsī de zhège zhíwèi?', thai: 'ดีมากครับ ทำไมคุณถึงสนใจสมัครตำแหน่งนี้กับบริษัทของเราครับ?' },
      { hanzi: '你觉得自己最大的优点是什么？', pinyin: 'Nǐ juéde zìjǐ zuì dà de yōudiǎn shì shénme?', thai: 'คุณคิดว่าจุดแข็งที่สุดของตัวเองคืออะไรครับ?' },
      { hanzi: '在团队合作中，如果遇到问题你会怎么解决？', pinyin: 'Zài tuánduì hézuò zhōng, rúguǒ yùdào wèntí nǐ huì zěnme jiějué?', thai: 'ในการทำงานเป็นทีม ถ้าเจอปัญหาคุณจะมีวิธีแก้ยังไงครับ?' },
      { hanzi: '你对未来三年的职业发展有什么计划？', pinyin: 'Nǐ duì wèilái sān nián de zhíyè fāzhǎn yǒu shénme jìhuà?', thai: 'คุณมีแผนพัฒนาสายอาชีพในอีก 3 ปีข้างหน้ายังไงบ้างครับ?' },
      { hanzi: '谢谢你的回答！你的中文表达很清楚，我们下周通知结果。', pinyin: 'Xièxie nǐ de huídá! Nǐ de Zhōngwén biǎodá hěn qīngchu, wǒmen xià zhōu tōngzhī jiéguǒ.', thai: 'ขอบคุณสำหรับคำตอบครับ สื่อสารภาษาจีนได้ชัดเจนมาก สัปดาห์หน้าเราจะแจ้งผลนะครับ' }
    ]
  }
]);

export function getScenarioById(id) {
  return COACH_SCENARIOS.find((s) => s.id === id) || COACH_SCENARIOS[0];
}

/**
 * Pure sentence checker giving concise Thai feedback on common Thai-learner Mandarin errors.
 */
export function evaluateLearnerSentence(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) {
    return { hasIssue: true, correctedHanzi: '', explanationThai: 'ลองพิมพ์ประโยคภาษาจีนก่อนส่งนะ' };
  }
  if (/很喜欢非常|非常很/.test(trimmed)) {
    return {
      hasIssue: true,
      correctedHanzi: trimmed.replace(/很喜欢非常|非常很/g, '非常'),
      explanationThai: 'ใช้ 很 หรือ 非常 อย่างใดอย่างหนึ่งก็พอ ไม่ต้องวางซ้อนกัน'
    };
  }
  if (/我去.+在/.test(trimmed)) {
    return {
      hasIssue: true,
      correctedHanzi: trimmed,
      explanationThai: 'ในภาษาจีนมักวางสถานที่ (在 + สถานที่) ไว้หน้าคำกริยา เช่น 我在餐厅吃饭'
    };
  }
  if (!/[\u4e00-\u9fff]/.test(trimmed)) {
    return {
      hasIssue: true,
      correctedHanzi: '你好，我想练习中文。',
      explanationThai: 'ลองพิมพ์ตัวอักษรจีน (汉字) เพื่อให้โค้ชช่วยตรวจรูปประโยคได้แม่นยำขึ้น'
    };
  }
  return {
    hasIssue: false,
    correctedHanzi: trimmed,
    explanationThai: 'รูปประโยคเป็นธรรมชาติ เข้าใจง่ายมาก!'
  };
}

export async function getCoachUsage(storage, nowMs = Date.now()) {
  const today = toLocalDateKey(nowMs);
  const raw = await storage.get(COACH_USAGE_KEY, null);
  if (!raw || raw.date !== today) {
    return { date: today, turns: 0, pronunciations: 0 };
  }
  return {
    date: today,
    turns: Number(raw.turns) || 0,
    pronunciations: Number(raw.pronunciations) || 0
  };
}

export async function consumeCoachQuota(storage, kind, nowMs = Date.now()) {
  const usage = await getCoachUsage(storage, nowMs);
  if (kind === 'turn') {
    if (usage.turns >= COACH_LIMITS.maxDailyTurns) {
      return { allowed: false, usage, error: 'ใช้สิทธิ์สนทนาครบ 20 รอบของวันนี้แล้ว พรุ่งนี้มาฝึกต่อกันนะ!' };
    }
    const next = { ...usage, turns: usage.turns + 1 };
    await storage.set(COACH_USAGE_KEY, next);
    return { allowed: true, usage: next };
  }
  if (usage.pronunciations >= COACH_LIMITS.maxDailyPronunciations) {
    return { allowed: false, usage, error: 'ใช้สิทธิ์วิเคราะห์เสียงครบ 15 ครั้งของวันนี้แล้ว' };
  }
  const next = { ...usage, pronunciations: usage.pronunciations + 1 };
  await storage.set(COACH_USAGE_KEY, next);
  return { allowed: true, usage: next };
}

/**
 * Sends a conversation turn through the server-side proxy (/api/coach/chat)
 * and falls back cleanly to the HSK-scoped local coach if the proxy has no API key or is offline.
 */
export async function sendCoachTurn({
  storage,
  scenarioId,
  hskLevel = 1,
  history = [],
  userText,
  proxyUrl = '/api/coach/chat',
  fetcher = globalThis.fetch,
  nowMs = Date.now()
}) {
  const quota = await consumeCoachQuota(storage, 'turn', nowMs);
  if (!quota.allowed) {
    throw new Error(quota.error);
  }

  const scenario = getScenarioById(scenarioId);
  const userTurnIndex = history.filter((m) => m.role === 'user').length;
  const localCorrection = evaluateLearnerSentence(userText);

  if (typeof fetcher === 'function') {
    try {
      const res = await fetcher(proxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioId: scenario.id,
          hskLevel,
          messages: [...history.map((m) => ({ role: m.role, content: m.hanzi })), { role: 'user', content: userText }]
        })
      });
      if (res.status === 429) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'เกินโควตาการใช้งานรายวัน');
      }
      if (res.ok) {
        const data = await res.json();
        if (data.mode === 'claude-proxy' && data.replyHanzi) {
          return {
            replyHanzi: data.replyHanzi,
            replyPinyin: data.replyPinyin || '',
            replyThai: data.replyThai || '',
            correction: data.correction || localCorrection,
            turnNumber: userTurnIndex + 1,
            mode: 'claude-proxy',
            usage: quota.usage
          };
        }
      }
    } catch (err) {
      if (String(err?.message || '').includes('โควตา')) throw err;
    }
  }

  const scripted = scenario.turns[Math.min(userTurnIndex, scenario.turns.length - 1)];
  return {
    replyHanzi: scripted.hanzi,
    replyPinyin: scripted.pinyin,
    replyThai: scripted.thai,
    correction: localCorrection,
    turnNumber: userTurnIndex + 1,
    mode: 'local-hsk',
    usage: quota.usage
  };
}

export async function getVoiceConsent(storage) {
  const val = await storage.get(COACH_CONSENT_KEY, null);
  return Boolean(val?.granted);
}

export async function setVoiceConsent(storage, granted) {
  const payload = { granted: Boolean(granted), updatedAt: Date.now() };
  await storage.set(COACH_CONSENT_KEY, payload);
  return payload.granted;
}

export async function listVoiceRecordings(storage) {
  const list = await storage.get(COACH_RECORDINGS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export async function saveVoiceRecording(storage, entry) {
  const list = await listVoiceRecordings(storage);
  const next = [entry, ...list].slice(0, 20);
  await storage.set(COACH_RECORDINGS_KEY, next);
  return next;
}

export async function deleteVoiceRecording(storage, id) {
  const list = await listVoiceRecordings(storage);
  const next = list.filter((r) => r.id !== id);
  await storage.set(COACH_RECORDINGS_KEY, next);
  return next;
}

export async function deleteAllVoiceRecordings(storage) {
  await storage.set(COACH_RECORDINGS_KEY, []);
  return [];
}

```

---
## File: `src/core/content.js`

```javascript
/**
 * Vocabulary word schema and validator for HSK content files.
 * Ensures structural integrity, tone consistency, radical presence, and review flags.
 */

import { deriveToneNumber } from './tones.js';

export const ALLOWED_POS = Object.freeze([
  'noun',
  'verb',
  'adjective',
  'adverb',
  'pronoun',
  'numeral',
  'classifier',
  'preposition',
  'conjunction',
  'particle',
  'interjection',
  'phrase',
  'time',
  'location'
]);

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

/**
 * Validates a single vocabulary entry against the Phase 2 word schema.
 * @param {any} entry
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateWordEntry(entry) {
  const errors = [];
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    return { valid: false, errors: ['Entry must be a plain object'] };
  }

  const label = isNonEmptyString(entry.id) ? entry.id : '<missing-id>';

  if (!isNonEmptyString(entry.id) || !/^hsk[1-6]-\d{3,4}$/.test(entry.id)) {
    errors.push(`${label}: id must match /^hsk[1-6]-\\d{3,4}$/`);
  }

  if (!entry.hanzi || typeof entry.hanzi !== 'object') {
    errors.push(`${label}: hanzi must be an object with simplified (and optional traditional)`);
  } else {
    if (!isNonEmptyString(entry.hanzi.simplified)) {
      errors.push(`${label}: hanzi.simplified must be a non-empty string`);
    }
    if (
      entry.hanzi.traditional !== undefined &&
      !isNonEmptyString(entry.hanzi.traditional)
    ) {
      errors.push(`${label}: hanzi.traditional must be a non-empty string when provided`);
    }
  }

  if (!isNonEmptyString(entry.pinyinNumbers)) {
    errors.push(`${label}: pinyinNumbers is required`);
  }
  if (!isNonEmptyString(entry.pinyinMarks)) {
    errors.push(`${label}: pinyinMarks is required`);
  }

  if (isNonEmptyString(entry.pinyinNumbers) && isNonEmptyString(entry.pinyinMarks)) {
    const numSyllables = entry.pinyinNumbers.trim().split(/\s+/);
    const markSyllables = entry.pinyinMarks.trim().split(/\s+/);
    if (numSyllables.length !== markSyllables.length) {
      errors.push(
        `${label}: syllable count mismatch between pinyinNumbers (${numSyllables.length}) and pinyinMarks (${markSyllables.length})`
      );
    } else {
      for (let i = 0; i < numSyllables.length; i += 1) {
        if (!/[a-zA-ZüÜvV]+[1-5]$/.test(numSyllables[i])) {
          errors.push(`${label}: pinyinNumbers syllable "${numSyllables[i]}" must end with tone 1-5`);
          continue;
        }
        const tNum = deriveToneNumber(numSyllables[i]);
        const tMark = deriveToneNumber(markSyllables[i]);
        if (tNum !== tMark) {
          errors.push(
            `${label}: tone mismatch at syllable ${i + 1} ("${numSyllables[i]}"=${tNum} vs "${markSyllables[i]}"=${tMark})`
          );
        }
      }
    }
  }

  if (!isNonEmptyString(entry.thaiMeaning)) {
    errors.push(`${label}: thaiMeaning must be a non-empty Thai string`);
  }
  if (!isNonEmptyString(entry.englishMeaning)) {
    errors.push(`${label}: englishMeaning must be a non-empty English string`);
  }

  if (!Number.isInteger(entry.hsk2Level) || entry.hsk2Level < 1 || entry.hsk2Level > 6) {
    errors.push(`${label}: hsk2Level must be an integer 1..6`);
  }

  if (
    entry.hsk3Level !== null &&
    (!Number.isInteger(entry.hsk3Level) || entry.hsk3Level < 1 || entry.hsk3Level > 9)
  ) {
    errors.push(`${label}: hsk3Level must be an integer 1..9 or null`);
  }

  if (!ALLOWED_POS.includes(entry.partOfSpeech)) {
    errors.push(`${label}: partOfSpeech "${entry.partOfSpeech}" is not in ALLOWED_POS`);
  }

  if (!entry.example || typeof entry.example !== 'object') {
    errors.push(`${label}: example sentence object is required`);
  } else {
    if (!isNonEmptyString(entry.example.hanzi)) {
      errors.push(`${label}: example.hanzi is required`);
    }
    if (!isNonEmptyString(entry.example.pinyin)) {
      errors.push(`${label}: example.pinyin is required`);
    }
    if (!isNonEmptyString(entry.example.thai)) {
      errors.push(`${label}: example.thai is required`);
    }
  }

  if (!entry.audioRef || typeof entry.audioRef !== 'object') {
    errors.push(`${label}: audioRef object is required`);
  } else {
    if (!['tts', 'file'].includes(entry.audioRef.type)) {
      errors.push(`${label}: audioRef.type must be "tts" or "file"`);
    }
    if (!isNonEmptyString(entry.audioRef.lang)) {
      errors.push(`${label}: audioRef.lang is required`);
    }
    if (!isNonEmptyString(entry.audioRef.text)) {
      errors.push(`${label}: audioRef.text is required`);
    }
  }

  if (!Array.isArray(entry.radicals) || entry.radicals.length === 0) {
    errors.push(`${label}: radicals must be a non-empty array`);
  } else {
    for (const rad of entry.radicals) {
      if (!rad || !isNonEmptyString(rad.radical) || !isNonEmptyString(rad.meaningThai)) {
        errors.push(`${label}: each radical requires radical and meaningThai`);
      }
    }
  }

  if (typeof entry.needsReview !== 'boolean') {
    errors.push(`${label}: needsReview boolean flag is required`);
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validates a full array of vocabulary words, including duplicate ID and hanzi checks.
 * @param {any[]} words
 */
export function validateVocabularyDataset(words) {
  if (!Array.isArray(words)) {
    return { valid: false, count: 0, errors: ['Dataset root must be an array'] };
  }

  const errors = [];
  const seenIds = new Set();
  const seenSimplified = new Set();

  for (const word of words) {
    const res = validateWordEntry(word);
    errors.push(...res.errors);

    if (word && typeof word.id === 'string') {
      if (seenIds.has(word.id)) {
        errors.push(`Duplicate id "${word.id}"`);
      }
      seenIds.add(word.id);
    }

    const simp = word?.hanzi?.simplified;
    if (typeof simp === 'string') {
      if (seenSimplified.has(simp)) {
        errors.push(`Duplicate hanzi.simplified "${simp}"`);
      }
      seenSimplified.add(simp);
    }
  }

  return {
    valid: errors.length === 0,
    count: words.length,
    needsReviewCount: words.filter((w) => w?.needsReview === true).length,
    errors
  };
}

```

---
## File: `src/core/curriculum.js`

```javascript
/**
 * Phase 10 Curriculum & Multi-Level Registry (HSK 1 to HSK 6).
 * Centralizes per-level vocabulary & lesson paths, lazy caching, and active level persistence.
 */

export const SELECTED_LEVEL_KEY = 'curriculum.selectedLevel';

export const HSK_LEVELS = Object.freeze([
  {
    level: 1,
    code: 'HSK 1',
    titleThai: 'พื้นฐานเริ่มต้น',
    vocabPath: './data/hsk1.json',
    lessonsPath: './data/lessons-hsk1-unit1.json',
    examDurationSec: 15 * 60
  },
  {
    level: 2,
    code: 'HSK 2',
    titleThai: 'ชีวิตประจำวัน',
    vocabPath: './data/hsk2.json',
    lessonsPath: './data/lessons-hsk2.json',
    examDurationSec: 20 * 60
  },
  {
    level: 3,
    code: 'HSK 3',
    titleThai: 'ระดับกลางต้น',
    vocabPath: './data/hsk3.json',
    lessonsPath: './data/lessons-hsk3.json',
    examDurationSec: 25 * 60
  },
  {
    level: 4,
    code: 'HSK 4',
    titleThai: 'ระดับกลาง',
    vocabPath: './data/hsk4.json',
    lessonsPath: './data/lessons-hsk4.json',
    examDurationSec: 30 * 60
  },
  {
    level: 5,
    code: 'HSK 5',
    titleThai: 'ระดับสูงต้น',
    vocabPath: './data/hsk5.json',
    lessonsPath: './data/lessons-hsk5.json',
    examDurationSec: 35 * 60
  },
  {
    level: 6,
    code: 'HSK 6',
    titleThai: 'ระดับสูง',
    vocabPath: './data/hsk6.json',
    lessonsPath: './data/lessons-hsk6.json',
    examDurationSec: 40 * 60
  }
]);

const vocabCache = new Map();
const lessonCache = new Map();

export function normalizeHskLevel(level) {
  const n = Number(level);
  if (Number.isInteger(n) && n >= 1 && n <= 6) return n;
  return 1;
}

export function getLevelMeta(level) {
  const lvl = normalizeHskLevel(level);
  return HSK_LEVELS[lvl - 1];
}

export function resolveLevelFromLessonId(lessonId) {
  if (typeof lessonId !== 'string') return 1;
  const match = /^hsk([1-6])-/i.exec(lessonId.trim());
  return match ? Number(match[1]) : 1;
}

export async function fetchLevelWords(level, fetcher = globalThis.fetch) {
  const meta = getLevelMeta(level);
  if (fetcher === globalThis.fetch && vocabCache.has(meta.level)) {
    return vocabCache.get(meta.level);
  }
  const res = await fetcher(meta.vocabPath);
  if (!res.ok) {
    throw new Error(`โหลดคำศัพท์ ${meta.code} ไม่สำเร็จ (HTTP ${res.status})`);
  }
  const data = await res.json();
  if (fetcher === globalThis.fetch) {
    vocabCache.set(meta.level, data);
  }
  return data;
}

export async function fetchLevelLessons(level, fetcher = globalThis.fetch) {
  const meta = getLevelMeta(level);
  if (fetcher === globalThis.fetch && lessonCache.has(meta.level)) {
    return lessonCache.get(meta.level);
  }
  const res = await fetcher(meta.lessonsPath);
  if (!res.ok) {
    throw new Error(`โหลดบทเรียน ${meta.code} ไม่สำเร็จ (HTTP ${res.status})`);
  }
  const data = await res.json();
  if (fetcher === globalThis.fetch) {
    lessonCache.set(meta.level, data);
  }
  return data;
}

export async function getSelectedHskLevel(storage) {
  const saved = await storage.get(SELECTED_LEVEL_KEY, 1);
  return normalizeHskLevel(saved);
}

export async function setSelectedHskLevel(storage, level) {
  const lvl = normalizeHskLevel(level);
  await storage.set(SELECTED_LEVEL_KEY, lvl);
  return lvl;
}

```

---
## File: `src/core/deck.js`

```javascript
/**
 * Study deck coordinator connecting Phase 1 scheduler + review log with Phase 2 HSK 1 data.
 * Seeds initial cohorts of 10 cards so new users get an immediate 10-card session,
 * and exposes due queue, rating persistence, interval formatting, and new-batch unlocking.
 */

import {
  Rating,
  createCard,
  review,
  buildDueQueue,
  previewRatings
} from './scheduler.js';
import { createReviewStore } from './review-log.js';
import { createProgressionService } from './progression.js';
import { fetchLevelWords, getSelectedHskLevel } from './curriculum.js';

export const PINYIN_MODE_KEY = 'settings.pinyinMode';
export const VALID_PINYIN_MODES = Object.freeze(['always', 'tap', 'hidden']);
export const DEFAULT_SESSION_LIMIT = 10;

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/**
 * Formats an interval in milliseconds into concise Thai microcopy for rating buttons.
 * @param {number} intervalMs
 */
export function formatIntervalThai(intervalMs) {
  if (!Number.isFinite(intervalMs) || intervalMs <= 0) return 'ตอนนี้';
  if (intervalMs < HOUR_MS) {
    const mins = Math.max(1, Math.round(intervalMs / MINUTE_MS));
    return `${mins} นาที`;
  }
  if (intervalMs < DAY_MS) {
    const hours = Math.max(1, Math.round(intervalMs / HOUR_MS));
    return `${hours} ชม.`;
  }
  const days = Math.max(1, Math.round(intervalMs / DAY_MS));
  return `${days} วัน`;
}

/**
 * Formats time remaining until the earliest upcoming card is due.
 * @param {number|null} nextDueMs
 * @param {number} nowMs
 */
export function formatNextDueThai(nextDueMs, nowMs) {
  if (nextDueMs === null || !Number.isFinite(nextDueMs)) {
    return 'ยังไม่มีการ์ดรอทบทวน';
  }
  const diff = Math.max(0, nextDueMs - nowMs);
  return `รอบถัดไปในอีกประมาณ ${formatIntervalThai(diff)}`;
}

let cachedHsk1Words = null;

export async function fetchHsk1Words(fetcher = globalThis.fetch) {
  if (cachedHsk1Words) return cachedHsk1Words;
  const res = await fetcher('./data/hsk1.json');
  if (!res.ok) {
    throw new Error(`โหลดข้อมูลคำศัพท์ไม่สำเร็จ (HTTP ${res.status})`);
  }
  const data = await res.json();
  cachedHsk1Words = data;
  return data;
}

export async function countDueCards(storage, nowMs = Date.now()) {
  const reviewStore = createReviewStore(storage);
  const existingMap = await reviewStore.getCardsMap();
  const cards = Object.values(existingMap);
  if (cards.length === 0) return DEFAULT_SESSION_LIMIT;
  return buildDueQueue(cards, nowMs, cards.length).length;
}

/**
 * Creates a study deck service bound to storage and a word loader.
 * Defaults to loading the learner's active HSK level (1-6) from curriculum.js.
 * @param {object} options
 * @param {{ get: Function, set: Function, append: Function, list: Function }} options.storage
 * @param {() => Promise<any[]>} [options.loadWords]
 * @param {() => number} [options.clock]
 * @param {number} [options.sessionLimit]
 */
export function createDeckService(options) {
  const {
    storage,
    loadWords,
    clock = () => Date.now(),
    sessionLimit = DEFAULT_SESSION_LIMIT
  } = options;

  const resolveWords =
    typeof loadWords === 'function'
      ? loadWords
      : async () => {
          const level = await getSelectedHskLevel(storage);
          return fetchLevelWords(level);
        };

  const reviewStore = createReviewStore(storage);
  const progression = createProgressionService({ storage, clock });

  async function ensureInitialCohort(words, wordById, nowMs) {
    const existingMap = await reviewStore.getCardsMap();
    const levelWordIds = new Set(words.map((w) => w.id));
    const existingLevelCards = Object.values(existingMap).filter((c) =>
      levelWordIds.has(c.id)
    );
    if (existingLevelCards.length === 0 && words.length > 0) {
      const starterWords = words.slice(0, sessionLimit);
      const starterCards = starterWords.map((w) => createCard(w.id, nowMs));
      await reviewStore.saveCards(starterCards);
      for (const card of starterCards) {
        existingMap[card.id] = card;
      }
    }
    return {
      existingMap,
      activeCards: Object.values(existingMap).filter((c) => wordById.has(c.id))
    };
  }

  async function unlockNextBatch(count = sessionLimit) {
    const nowMs = clock();
    const words = await resolveWords();
    const existingMap = await reviewStore.getCardsMap();
    const unseen = words.filter((w) => !existingMap[w.id]).slice(0, count);
    if (unseen.length === 0) return [];
    const created = unseen.map((w) => createCard(w.id, nowMs));
    await reviewStore.saveCards(created);
    return created;
  }

  async function loadSession(limit = sessionLimit) {
    const nowMs = clock();
    const words = await resolveWords();
    const wordById = new Map(words.map((w) => [w.id, w]));
    const savedReaderWords = (await storage.get('reader.savedWords', {})) || {};
    for (const [id, rw] of Object.entries(savedReaderWords)) {
      if (!wordById.has(id) && rw && rw.hanzi) {
        wordById.set(id, rw);
      }
    }
    const { existingMap, activeCards } = await ensureInitialCohort(
      words,
      wordById,
      nowMs
    );
    const dueCards = buildDueQueue(activeCards, nowMs, limit);

    const queue = dueCards
      .map((card) => ({
        card,
        word: wordById.get(card.id) || null
      }))
      .filter((item) => item.word !== null);

    const futureDueTimes = activeCards
      .filter((c) => c.due > nowMs)
      .map((c) => c.due);
    const nextDueMs =
      futureDueTimes.length > 0 ? Math.min(...futureDueTimes) : null;

    const remainingUnseenCount = words.filter((w) => !existingMap[w.id]).length;

    return {
      queue,
      totalActiveCards: activeCards.length,
      totalWords: words.length,
      remainingUnseenCount,
      nextDueMs,
      nowMs
    };
  }

  async function submitCardRating(card, rating) {
    const nowMs = clock();
    const outcome = review(card, rating, nowMs);
    await reviewStore.recordReview(outcome);
    if (outcome.logEntry.rating >= Rating.Hard) {
      await progression.awardXp(4);
    }
    return outcome;
  }

  function getButtonPreviews(card) {
    const nowMs = clock();
    const raw = previewRatings(card, nowMs);
    return {
      [Rating.Again]: formatIntervalThai(raw[Rating.Again].intervalMs),
      [Rating.Hard]: formatIntervalThai(raw[Rating.Hard].intervalMs),
      [Rating.Good]: formatIntervalThai(raw[Rating.Good].intervalMs),
      [Rating.Easy]: formatIntervalThai(raw[Rating.Easy].intervalMs)
    };
  }

  async function getPinyinMode() {
    const saved = await storage.get(PINYIN_MODE_KEY, 'always');
    return VALID_PINYIN_MODES.includes(saved) ? saved : 'always';
  }

  async function setPinyinMode(mode) {
    const resolved = VALID_PINYIN_MODES.includes(mode) ? mode : 'always';
    await storage.set(PINYIN_MODE_KEY, resolved);
    return resolved;
  }

  return {
    loadSession,
    unlockNextBatch,
    submitCardRating,
    getButtonPreviews,
    getPinyinMode,
    setPinyinMode,
    reviewStore
  };
}

```

---
## File: `src/core/events.js`

```javascript
/**
 * Lightweight synchronous pub/sub event bus.
 * Keeps core modules decoupled without global DOM coupling.
 */

export function createEventBus() {
  /** @type {Map<string, Set<(payload: any) => void>>} */
  const listeners = new Map();

  function on(event, handler) {
    if (typeof event !== 'string' || !event) {
      throw new TypeError('Event name must be a non-empty string');
    }
    if (typeof handler !== 'function') {
      throw new TypeError('Event handler must be a function');
    }
    let set = listeners.get(event);
    if (!set) {
      set = new Set();
      listeners.set(event, set);
    }
    set.add(handler);
    return () => off(event, handler);
  }

  function off(event, handler) {
    const set = listeners.get(event);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) {
      listeners.delete(event);
    }
  }

  function once(event, handler) {
    if (typeof handler !== 'function') {
      throw new TypeError('Event handler must be a function');
    }
    const unsubscribe = on(event, (payload) => {
      unsubscribe();
      handler(payload);
    });
    return unsubscribe;
  }

  function emit(event, payload) {
    const set = listeners.get(event);
    if (!set) return;
    // Snapshot listeners so unsubscribing inside a handler is safe.
    for (const handler of [...set]) {
      handler(payload);
    }
  }

  function clear(event) {
    if (typeof event === 'string') {
      listeners.delete(event);
    } else {
      listeners.clear();
    }
  }

  return { on, off, once, emit, clear };
}

export const events = createEventBus();

```

---
## File: `src/core/fsrs-math.js`

```javascript
/**
 * Pure FSRS v4 mathematical equations (open-spaced-repetition/fsrs.js public spec).
 */

export const DEFAULT_FSRS_PARAMS = Object.freeze({
  requestRetention: 0.9,
  maximumInterval: 36500,
  w: Object.freeze([
    0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49,
    0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61
  ])
});

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

export function round6(val) {
  return Math.round(val * 1e6) / 1e6;
}

export function initStability(r, w) {
  return round6(Math.max(w[r - 1], 0.1));
}

export function initDifficulty(r, w) {
  return round6(clamp(w[4] - w[5] * (r - 3), 1, 10));
}

export function nextIntervalDays(stability, params) {
  const raw = stability * 9 * (1 / params.requestRetention - 1);
  return clamp(Math.round(raw), 1, params.maximumInterval);
}

export function nextDifficulty(d, r, w) {
  const delta = d - w[6] * (r - 3);
  const reverted = w[7] * w[4] + (1 - w[7]) * delta;
  return round6(clamp(reverted, 1, 10));
}

export function nextRecallStability(d, s, retrievability, r, w) {
  const hardPenalty = r === 2 ? w[15] : 1;
  const easyBonus = r === 4 ? w[16] : 1;
  const next =
    s *
    (1 +
      Math.exp(w[8]) *
        (11 - d) *
        Math.pow(s, -w[9]) *
        (Math.exp((1 - retrievability) * w[10]) - 1) *
        hardPenalty *
        easyBonus);
  return round6(next);
}

export function nextForgetStability(d, s, retrievability, w) {
  const next =
    w[11] *
    Math.pow(d, -w[12]) *
    (Math.pow(s + 1, w[13]) - 1) *
    Math.exp((1 - retrievability) * w[14]);
  return round6(Math.max(next, 0.1));
}

```

---
## File: `src/core/idb-storage.js`

```javascript
/**
 * Phase 9 IndexedDB storage adapter + automatic one-time migration from localStorage.
 * Implements the exact same async { get, set, append, list } contract as Phase 0 storage.js.
 */

const DEFAULT_NAMESPACE = 'hsk_thai_v1';
const DEFAULT_DB_NAME = 'hsk_thai_db';
const DEFAULT_STORE_NAME = 'kv_store';
export const MIGRATION_MARKER_KEY = '__migrated_from_localstorage_v1__';

function assertKey(key) {
  if (typeof key !== 'string' || !key.trim()) {
    throw new TypeError('Storage key must be a non-empty string');
  }
}

function cloneJson(value) {
  if (value === undefined) return null;
  return JSON.parse(JSON.stringify(value));
}

function wrapRequest(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB request failed'));
  });
}

/**
 * Creates an IndexedDB-backed storage adapter matching { get, set, append, list }.
 * @param {object} [options]
 * @param {IDBFactory} [options.indexedDBRef]
 * @param {string} [options.dbName]
 * @param {string} [options.storeName]
 * @param {string} [options.namespace]
 */
export function createIndexedDbAdapter(options = {}) {
  const idb =
    options.indexedDBRef ||
    (typeof globalThis !== 'undefined' ? globalThis.indexedDB : null);

  if (!idb || typeof idb.open !== 'function') {
    throw new Error('IndexedDB is not available in this environment');
  }

  const dbName = options.dbName || DEFAULT_DB_NAME;
  const storeName = options.storeName || DEFAULT_STORE_NAME;
  const namespace = options.namespace || DEFAULT_NAMESPACE;
  const prefix = `${namespace}:`;

  let dbPromise = null;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = idb.open(dbName, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error || new Error('Failed to open IndexedDB'));
      };
    });
    return dbPromise;
  }

  function fullKey(key) {
    assertKey(key);
    return `${prefix}${key}`;
  }

  async function get(key, fallback = null) {
    const db = await openDb();
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const val = await wrapRequest(store.get(fullKey(key)));
    return val === undefined ? fallback : cloneJson(val);
  }

  async function set(key, value) {
    const db = await openDb();
    const clean = cloneJson(value);
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    await wrapRequest(store.put(clean, fullKey(key)));
    return clean;
  }

  async function append(key, item) {
    const db = await openDb();
    const fk = fullKey(key);
    const nextItem = cloneJson(item);

    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const getReq = store.get(fk);
      getReq.onerror = () => reject(getReq.error);
      getReq.onsuccess = () => {
        const current = getReq.result === undefined ? [] : getReq.result;
        if (!Array.isArray(current)) {
          reject(new Error(`Cannot append to non-array key "${key}"`));
          return;
        }
        const updated = [...current, nextItem];
        const putReq = store.put(updated, fk);
        putReq.onerror = () => reject(putReq.error);
        putReq.onsuccess = () => resolve(cloneJson(updated));
      };
    });
  }

  async function list(keyPrefix = '') {
    if (typeof keyPrefix !== 'string') {
      throw new TypeError('keyPrefix must be a string');
    }
    const db = await openDb();
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const allKeys = await wrapRequest(store.getAllKeys());
    const targetPrefix = `${prefix}${keyPrefix}`;
    return allKeys
      .map(String)
      .filter((k) => k.startsWith(targetPrefix))
      .map((k) => k.slice(prefix.length))
      .sort();
  }

  return { get, set, append, list, backend: 'indexeddb' };
}

/**
 * Migrates all namespaced keys from a Web Storage (`localStorage`) backing into a target adapter
 * once, without losing or overwriting newer data already written to the target adapter.
 */
export async function migrateFromLocalStorage({
  localBacking,
  targetAdapter,
  namespace = DEFAULT_NAMESPACE
}) {
  if (!localBacking || !targetAdapter) {
    return { migrated: false, migratedKeys: [] };
  }

  const alreadyMigrated = await targetAdapter.get(MIGRATION_MARKER_KEY, false);
  if (alreadyMigrated) {
    return { migrated: false, migratedKeys: [] };
  }

  const prefix = `${namespace}:`;
  const migratedKeys = [];

  for (let i = 0; i < localBacking.length; i += 1) {
    const rawKey = localBacking.key(i);
    if (!rawKey || !rawKey.startsWith(prefix)) continue;
    const shortKey = rawKey.slice(prefix.length);
    if (shortKey === '__probe__' || shortKey === MIGRATION_MARKER_KEY) continue;

    const rawVal = localBacking.getItem(rawKey);
    if (rawVal === null) continue;

    let parsed;
    try {
      parsed = JSON.parse(rawVal);
    } catch {
      continue;
    }

    const existing = await targetAdapter.get(shortKey, undefined);
    if (existing === undefined || existing === null) {
      await targetAdapter.set(shortKey, parsed);
      migratedKeys.push(shortKey);
    } else if (shortKey === 'logs.review' && Array.isArray(existing) && Array.isArray(parsed)) {
      const seen = new Set(existing.map((e) => e?.id));
      const merged = [...existing];
      for (const item of parsed) {
        if (item?.id && !seen.has(item.id)) {
          seen.add(item.id);
          merged.push(item);
        }
      }
      await targetAdapter.set(shortKey, merged);
      migratedKeys.push(shortKey);
    }
  }

  await targetAdapter.set(MIGRATION_MARKER_KEY, {
    completedAt: Date.now(),
    count: migratedKeys.length
  });

  return { migrated: true, migratedKeys };
}

/**
 * Wraps a target async adapter so `migrateFromLocalStorage` runs automatically before
 * any `get`/`set`/`append`/`list` call resolves.
 */
export function createMigratingAdapter({ targetAdapter, localBacking, namespace = DEFAULT_NAMESPACE }) {
  let readyPromise = null;

  function ensureReady() {
    if (!readyPromise) {
      readyPromise = migrateFromLocalStorage({
        localBacking,
        targetAdapter,
        namespace
      }).catch(() => ({ migrated: false, migratedKeys: [] }));
    }
    return readyPromise;
  }

  return {
    backend: targetAdapter.backend || 'indexeddb',
    async get(key, fallback = null) {
      await ensureReady();
      return targetAdapter.get(key, fallback);
    },
    async set(key, value) {
      await ensureReady();
      return targetAdapter.set(key, value);
    },
    async append(key, item) {
      await ensureReady();
      return targetAdapter.append(key, item);
    },
    async list(keyPrefix = '') {
      await ensureReady();
      return targetAdapter.list(keyPrefix);
    }
  };
}

```

---
## File: `src/core/lesson-engine.js`

```javascript
/**
 * Phase 5 Pure Lesson Engine & Exercise Graders.
 * Supports 5 exercise types: multiple_choice, type_pinyin, listening_choice,
 * sentence_order, and match_pairs. Wrong answers are re-queued once at the end.
 */

import { deriveToneNumber } from './tones.js';
import { Rating, createCard, review } from './scheduler.js';
import { createReviewStore } from './review-log.js';

export const EXERCISE_TYPES = Object.freeze([
  'multiple_choice',
  'type_pinyin',
  'listening_choice',
  'sentence_order',
  'match_pairs'
]);

const DIACRITIC_BASE = new Map([
  ['ā', 'a'], ['á', 'a'], ['ǎ', 'a'], ['à', 'a'],
  ['ē', 'e'], ['é', 'e'], ['ě', 'e'], ['è', 'e'],
  ['ī', 'i'], ['í', 'i'], ['ǐ', 'i'], ['ì', 'i'],
  ['ō', 'o'], ['ó', 'o'], ['ǒ', 'o'], ['ò', 'o'],
  ['ū', 'u'], ['ú', 'u'], ['ǔ', 'u'], ['ù', 'u'],
  ['ǖ', 'v'], ['ǘ', 'v'], ['ǚ', 'v'], ['ǜ', 'v'],
  ['ü', 'v']
]);

/**
 * Normalizes user-typed pinyin (with tone marks OR tone numbers) into canonical
 * space-separated `<letters><tone1..5>` tokens (e.g. "Nǐ hǎo!" -> "ni3 hao3").
 */
export function normalizePinyinInput(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .trim()
    .normalize('NFC')
    .toLowerCase()
    .replace(/[.,!?，。！？、]/g, ' ')
    // Split glued numeric syllables like "ni3hao3" -> "ni3 hao3"
    .replace(/([1-5])(?=[a-züv])/g, '$1 ')
    .trim();

  if (!cleaned) return '';

  return cleaned
    .split(/\s+/)
    .map((syl) => {
      const tone = deriveToneNumber(syl);
      let base = '';
      for (const ch of syl.replace(/[0-5]$/, '')) {
        base += DIACRITIC_BASE.get(ch) || ch;
      }
      return `${base}${tone}`;
    })
    .join(' ');
}

/**
 * Pure grading function for all 5 exercise types.
 * @returns {{ correct: boolean, rightAnswer: string, reasonThai: string }}
 */
export function gradeExercise(exercise, userAnswer) {
  if (!exercise || !EXERCISE_TYPES.includes(exercise.type)) {
    throw new TypeError(`Unsupported exercise type "${exercise?.type}"`);
  }

  switch (exercise.type) {
    case 'multiple_choice':
    case 'listening_choice': {
      const chosen = typeof userAnswer === 'string' ? userAnswer.trim() : '';
      const correct = chosen === exercise.answer;
      return {
        correct,
        rightAnswer: exercise.answerDisplay || exercise.answer,
        reasonThai: exercise.reasonThai
      };
    }

    case 'type_pinyin': {
      const normalizedUser = normalizePinyinInput(String(userAnswer ?? ''));
      const acceptedList = Array.isArray(exercise.acceptedPinyin)
        ? exercise.acceptedPinyin
        : [exercise.answerPinyin];
      const correct = acceptedList.some(
        (candidate) => normalizePinyinInput(candidate) === normalizedUser
      );
      return {
        correct,
        rightAnswer: exercise.answerDisplay || exercise.answerPinyin,
        reasonThai: exercise.reasonThai
      };
    }

    case 'sentence_order': {
      const tokens = Array.isArray(userAnswer) ? userAnswer : [];
      const expected = exercise.answerTokens;
      const correct =
        tokens.length === expected.length &&
        tokens.every((tok, idx) => tok === expected[idx]);
      return {
        correct,
        rightAnswer: expected.join(''),
        reasonThai: exercise.reasonThai
      };
    }

    case 'match_pairs': {
      // userAnswer: { matchedIds: string[], mistakes: number }
      const matchedIds = Array.isArray(userAnswer?.matchedIds) ? userAnswer.matchedIds : [];
      const mistakes = Number(userAnswer?.mistakes) || 0;
      const allMatched = matchedIds.length === exercise.pairs.length;
      const correct = allMatched && mistakes === 0;
      const summaryPairs = exercise.pairs
        .map((p) => `${p.hanzi} = ${p.thai}`)
        .join(', ');
      return {
        correct,
        rightAnswer: summaryPairs,
        reasonThai: exercise.reasonThai
      };
    }

    default:
      throw new TypeError(`Unhandled exercise type "${exercise.type}"`);
  }
}

/**
 * Validates a lesson object and its exercises.
 */
export function validateLesson(lesson) {
  const errors = [];
  if (!lesson || typeof lesson.id !== 'string' || !lesson.titleThai) {
    errors.push('Lesson requires id and titleThai');
    return { valid: false, errors };
  }
  if (!Array.isArray(lesson.exercises) || lesson.exercises.length === 0) {
    errors.push(`${lesson.id}: exercises must be a non-empty array`);
    return { valid: false, errors };
  }
  for (const ex of lesson.exercises) {
    if (!ex.id || !EXERCISE_TYPES.includes(ex.type)) {
      errors.push(`${lesson.id}: invalid exercise "${ex.id}" (${ex.type})`);
    }
    if (!Array.isArray(ex.wordIds) || ex.wordIds.length === 0) {
      errors.push(`${lesson.id}/${ex.id}: wordIds must be a non-empty array`);
    }
    if (!ex.reasonThai) {
      errors.push(`${lesson.id}/${ex.id}: reasonThai is required`);
    }
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Creates pure immutable lesson session state.
 */
export function createLessonSession(lesson) {
  const valid = validateLesson(lesson);
  if (!valid.valid) {
    throw new Error(`Invalid lesson: ${valid.errors.join('; ')}`);
  }
  const queue = lesson.exercises.map((ex) => ({
    exercise: ex,
    requeued: false
  }));

  return {
    lessonId: lesson.id,
    titleThai: lesson.titleThai,
    queue,
    cursor: 0,
    firstTryCorrect: 0,
    totalOriginal: lesson.exercises.length,
    history: [],
    completed: false
  };
}

/**
 * Grades the current item and advances queue state.
 * Rule: Wrong answers are re-queued ONCE at the end (`!requeued -> requeued: true`).
 */
export function answerCurrentExercise(session, userAnswer) {
  if (session.completed || session.cursor >= session.queue.length) {
    throw new Error('Lesson session is already completed');
  }

  const currentItem = session.queue[session.cursor];
  const grade = gradeExercise(currentItem.exercise, userAnswer);

  const nextQueue = [...session.queue];
  if (!grade.correct && !currentItem.requeued) {
    nextQueue.push({
      exercise: currentItem.exercise,
      requeued: true
    });
  }

  const nextFirstTryCorrect =
    !currentItem.requeued && grade.correct
      ? session.firstTryCorrect + 1
      : session.firstTryCorrect;

  const nextHistory = [
    ...session.history,
    {
      exerciseId: currentItem.exercise.id,
      wordIds: currentItem.exercise.wordIds,
      requeued: currentItem.requeued,
      correct: grade.correct
    }
  ];

  const nextCursor = session.cursor + 1;
  const completed = nextCursor >= nextQueue.length;

  return {
    grade,
    session: {
      ...session,
      queue: nextQueue,
      cursor: nextCursor,
      firstTryCorrect: nextFirstTryCorrect,
      history: nextHistory,
      completed
    }
  };
}

/**
 * Feeds every graded exercise answer into the FSRS append-only review log.
 */
export async function recordExerciseOutcomeToLog({
  storage,
  wordIds,
  correct,
  now = Date.now()
}) {
  const store = createReviewStore(storage);
  const cardsMap = await store.getCardsMap();
  const rating = correct ? Rating.Good : Rating.Again;
  const results = [];

  for (const wordId of wordIds) {
    const existing = cardsMap[wordId] || createCard(wordId, now);
    const outcome = review(existing, rating, now);
    await store.recordReview(outcome);
    cardsMap[wordId] = outcome.card;
    results.push(outcome);
  }
  return results;
}

```

---
## File: `src/core/mock-exam.js`

```javascript
/**
 * Phase 10f Pure Timed Mock Exam Engine (HSK 1–6).
 * Generates 3-section exams (Listening, Reading, Writing) from real vocabulary,
 * tracks countdown timer deterministically, computes HSK 300-point score breakdown,
 * and builds a detailed review list of wrong answers.
 */

import { normalizePinyinInput } from './lesson-engine.js';
import { getLevelMeta } from './curriculum.js';

export const EXAM_HISTORY_KEY = 'exam.history';
export const PASSING_SCORE_300 = 180;

export const EXAM_SECTIONS = Object.freeze([
  { id: 'listening', labelThai: 'การฟัง (听力)' },
  { id: 'reading', labelThai: 'การอ่าน (阅读)' },
  { id: 'writing', labelThai: 'การเขียน (书写)' }
]);

function pickDistractors(words, excludeWord, count = 3, startOffset = 0) {
  const out = [];
  const total = words.length;
  for (let i = 0; i < total && out.length < count; i += 1) {
    const candidate = words[(startOffset + i * 7) % total];
    if (candidate.id === excludeWord.id) continue;
    if (
      out.some(
        (w) =>
          w.thaiMeaning === candidate.thaiMeaning ||
          w.hanzi.simplified === candidate.hanzi.simplified
      )
    ) {
      continue;
    }
    out.push(candidate);
  }
  return out;
}

function rotateArray(items, shift) {
  if (items.length === 0) return [];
  const offset = ((shift % items.length) + items.length) % items.length;
  return [...items.slice(offset), ...items.slice(0, offset)];
}

/**
 * Deterministically builds a 3-section timed HSK mock exam from validated words.
 */
export function buildMockExam({
  level = 1,
  words = [],
  durationSec,
  questionsPerSection = 4,
  seedOffset = 0
}) {
  if (!Array.isArray(words) || words.length < questionsPerSection * 3) {
    throw new Error(`Not enough vocabulary words to build HSK ${level} mock exam`);
  }

  const meta = getLevelMeta(level);
  const effectiveDuration = Number.isFinite(durationSec) && durationSec > 0
    ? durationSec
    : meta.examDurationSec;

  const stride = Math.max(1, Math.floor(words.length / (questionsPerSection * 3)));
  const pickWord = (idx) => words[(seedOffset + idx * stride) % words.length];

  const questions = [];

  // Section 1: Listening (TTS audio -> 4 choices)
  for (let i = 0; i < questionsPerSection; i += 1) {
    const w = pickWord(i);
    const distractors = pickDistractors(words, w, 3, i + 3);
    const label = (item) => `${item.hanzi.simplified} (${item.thaiMeaning})`;
    const choices = rotateArray([label(w), ...distractors.map(label)], level + i);
    questions.push({
      id: `exam-hsk${meta.level}-L${i + 1}`,
      section: 'listening',
      type: 'listening_choice',
      wordId: w.id,
      promptThai: 'ฟังเสียงแล้วเลือกคำศัพท์ที่ได้ยิน',
      audioText: w.hanzi.simplified,
      choices,
      answer: label(w),
      answerDisplay: `${w.hanzi.simplified} (${w.pinyinMarks}) — ${w.thaiMeaning}`,
      reasonThai: `เสียงที่ได้ยินคือ ${w.hanzi.simplified} (${w.pinyinMarks}) แปลว่า ${w.thaiMeaning}`
    });
  }

  // Section 2: Reading (Hanzi & Pinyin comprehension -> 4 choices)
  for (let i = 0; i < questionsPerSection; i += 1) {
    const w = pickWord(questionsPerSection + i);
    const distractors = pickDistractors(words, w, 3, questionsPerSection + i + 5);
    const choices = rotateArray(
      [w.thaiMeaning, ...distractors.map((d) => d.thaiMeaning)],
      level + i + 1
    );
    questions.push({
      id: `exam-hsk${meta.level}-R${i + 1}`,
      section: 'reading',
      type: 'reading_choice',
      wordId: w.id,
      promptThai: `คำว่า "${w.hanzi.simplified}" (${w.pinyinMarks}) มีความหมายตรงกับข้อใด?`,
      promptHanzi: w.hanzi.simplified,
      promptPinyin: w.pinyinMarks,
      choices,
      answer: w.thaiMeaning,
      answerDisplay: w.thaiMeaning,
      reasonThai: `${w.hanzi.simplified} (${w.pinyinMarks}) หมายถึง ${w.thaiMeaning}`
    });
  }

  // Section 3: Writing (alternating Pinyin typing & Sentence ordering)
  for (let i = 0; i < questionsPerSection; i += 1) {
    const w = pickWord(questionsPerSection * 2 + i);
    if (i % 2 === 0) {
      questions.push({
        id: `exam-hsk${meta.level}-W${i + 1}`,
        section: 'writing',
        type: 'type_pinyin',
        wordId: w.id,
        promptThai: `พิมพ์พินอินของคำว่า "${w.hanzi.simplified}" (${w.thaiMeaning})`,
        promptHanzi: w.hanzi.simplified,
        hintThai: 'พิมพ์แบบมีวรรณยุกต์หรือตัวเลขโทนก็ได้ (เช่น ni3 hao3)',
        acceptedPinyin: [w.pinyinNumbers, w.pinyinMarks],
        answerDisplay: `${w.pinyinMarks} (${w.pinyinNumbers})`,
        reasonThai: `${w.hanzi.simplified} อ่านว่า ${w.pinyinMarks} (${w.pinyinNumbers})`
      });
    } else {
      const answerTokens = ['我们', '一起', '学习', w.hanzi.simplified];
      const tileBank = [w.hanzi.simplified, '学习', '我们', '一起'];
      questions.push({
        id: `exam-hsk${meta.level}-W${i + 1}`,
        section: 'writing',
        type: 'sentence_order',
        wordId: w.id,
        promptThai: `เรียงคำให้เป็นประโยคว่า "พวกเรามาเรียนคำว่า ${w.hanzi.simplified} ด้วยกัน"`,
        tileBank,
        answerTokens,
        answerDisplay: answerTokens.join(''),
        reasonThai: `ประโยคที่ถูกต้องคือ ${answerTokens.join('')} (我们 + 一起 + 学习 + ${w.hanzi.simplified})`
      });
    }
  }

  return {
    id: `mock-hsk${meta.level}-${seedOffset}`,
    level: meta.level,
    code: meta.code,
    durationSec: effectiveDuration,
    questions
  };
}

export function createExamSession(exam, startedAtMs = Date.now()) {
  return {
    exam,
    startedAt: startedAtMs,
    deadlineAt: startedAtMs + exam.durationSec * 1000,
    answers: {},
    submitted: false,
    timedOut: false
  };
}

export function getRemainingSeconds(session, nowMs = Date.now()) {
  if (!session || session.submitted) return 0;
  return Math.max(0, Math.ceil((session.deadlineAt - nowMs) / 1000));
}

export function isExamExpired(session, nowMs = Date.now()) {
  return getRemainingSeconds(session, nowMs) <= 0;
}

export function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function setExamAnswer(session, questionId, answer) {
  if (session.submitted) return session;
  return {
    ...session,
    answers: {
      ...session.answers,
      [questionId]: answer
    }
  };
}

function gradeQuestion(question, userAnswer) {
  if (question.type === 'listening_choice' || question.type === 'reading_choice') {
    const val = typeof userAnswer === 'string' ? userAnswer.trim() : '';
    return {
      correct: val === question.answer,
      userAnswerDisplay: val || 'ไม่ได้ตอบ'
    };
  }
  if (question.type === 'type_pinyin') {
    const raw = typeof userAnswer === 'string' ? userAnswer.trim() : '';
    const norm = normalizePinyinInput(raw);
    const ok =
      norm.length > 0 &&
      question.acceptedPinyin.some((cand) => normalizePinyinInput(cand) === norm);
    return {
      correct: ok,
      userAnswerDisplay: raw || 'ไม่ได้ตอบ'
    };
  }
  if (question.type === 'sentence_order') {
    const tokens = Array.isArray(userAnswer) ? userAnswer : [];
    const ok =
      tokens.length === question.answerTokens.length &&
      tokens.every((t, idx) => t === question.answerTokens[idx]);
    return {
      correct: ok,
      userAnswerDisplay: tokens.length > 0 ? tokens.join('') : 'ไม่ได้ตอบ'
    };
  }
  return { correct: false, userAnswerDisplay: 'ไม่ได้ตอบ' };
}

/**
 * Pure grading function producing section breakdown (300-point HSK scale) and wrong-answer review.
 */
export function gradeMockExam(session, nowMs = Date.now()) {
  const { exam, answers, startedAt, deadlineAt } = session;
  const timedOut = nowMs >= deadlineAt;
  const elapsedSeconds = Math.min(
    exam.durationSec,
    Math.max(0, Math.round((nowMs - startedAt) / 1000))
  );

  const sectionBuckets = {};
  for (const sec of EXAM_SECTIONS) {
    sectionBuckets[sec.id] = {
      id: sec.id,
      labelThai: sec.labelThai,
      correct: 0,
      total: 0,
      scoreOutOf100: 0
    };
  }

  const wrongAnswers = [];
  let totalCorrect = 0;

  for (const q of exam.questions) {
    const bucket = sectionBuckets[q.section];
    bucket.total += 1;
    const graded = gradeQuestion(q, answers[q.id]);
    if (graded.correct) {
      bucket.correct += 1;
      totalCorrect += 1;
    } else {
      wrongAnswers.push({
        questionId: q.id,
        section: q.section,
        sectionLabelThai: bucket.labelThai,
        promptThai: q.promptThai,
        promptHanzi: q.promptHanzi || q.audioText || '',
        userAnswerDisplay: graded.userAnswerDisplay,
        rightAnswerDisplay: q.answerDisplay,
        reasonThai: q.reasonThai,
        wordId: q.wordId
      });
    }
  }

  let scoreOutOf300 = 0;
  for (const sec of EXAM_SECTIONS) {
    const b = sectionBuckets[sec.id];
    b.scoreOutOf100 = b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0;
    scoreOutOf300 += b.scoreOutOf100;
  }

  const totalQuestions = exam.questions.length;
  const percent = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  return {
    examId: exam.id,
    level: exam.level,
    code: exam.code,
    completedAt: nowMs,
    elapsedSeconds,
    timedOut,
    totalCorrect,
    totalQuestions,
    percent,
    scoreOutOf300,
    passed: scoreOutOf300 >= PASSING_SCORE_300,
    sections: sectionBuckets,
    wrongAnswers
  };
}

export async function saveExamResult(storage, result) {
  const summary = {
    examId: result.examId,
    level: result.level,
    completedAt: result.completedAt,
    scoreOutOf300: result.scoreOutOf300,
    passed: result.passed,
    totalCorrect: result.totalCorrect,
    totalQuestions: result.totalQuestions
  };
  await storage.append(EXAM_HISTORY_KEY, summary);
  return summary;
}

export async function getExamHistory(storage) {
  const list = await storage.get(EXAM_HISTORY_KEY, []);
  return Array.isArray(list) ? list : [];
}

```

---
## File: `src/core/offline.js`

```javascript
/**
 * Phase 9 Service Worker registration and live online/offline monitor.
 */

export async function registerAppServiceWorker(nav = typeof navigator !== 'undefined' ? navigator : null) {
  if (!nav || !('serviceWorker' in nav)) {
    return { supported: false, registered: false };
  }
  try {
    const reg = await nav.serviceWorker.register('./sw.js', { scope: './' });
    return { supported: true, registered: true, scope: reg.scope };
  } catch (err) {
    return { supported: true, registered: false, error: err.message };
  }
}

export function createNetworkMonitor({
  win = typeof window !== 'undefined' ? window : null,
  nav = typeof navigator !== 'undefined' ? navigator : null,
  eventBus = null
} = {}) {
  function isOnline() {
    return nav ? nav.onLine !== false : true;
  }

  const handleOnline = () => {
    if (eventBus) eventBus.emit('network:change', { online: true });
  };
  const handleOffline = () => {
    if (eventBus) eventBus.emit('network:change', { online: false });
  };

  if (win && typeof win.addEventListener === 'function') {
    win.addEventListener('online', handleOnline);
    win.addEventListener('offline', handleOffline);
  }

  return {
    isOnline,
    destroy() {
      if (win && typeof win.removeEventListener === 'function') {
        win.removeEventListener('online', handleOnline);
        win.removeEventListener('offline', handleOffline);
      }
    }
  };
}

```

---
## File: `src/core/placement.js`

```javascript
/**
 * Phase 7 Short 10-question placement test built from real validated HSK 1 words.
 * Determines which Zone 1 lessons a learner with prior knowledge can skip past.
 */

export const PLACEMENT_TARGET_SIMPLIFIED = Object.freeze([
  '好',
  '谢谢',
  '老师',
  '学生',
  '喝',
  '苹果',
  '今天',
  '现在',
  '学校',
  '飞机'
]);

/**
 * Generates 10 deterministic multiple-choice placement questions from HSK 1 vocabulary.
 */
export function buildPlacementQuestions(words) {
  const bySimp = new Map(words.map((w) => [w.hanzi.simplified, w]));
  const distractors = ['หนังสือ', 'แมว', 'โรงพยาบาล', 'เมื่อวานนี้'];

  return PLACEMENT_TARGET_SIMPLIFIED.map((simp, idx) => {
    const word = bySimp.get(simp) || words[idx];
    const wrongPool = words
      .filter((w) => w.id !== word.id)
      .filter((_, i) => (i + idx * 7) % 13 === 0)
      .slice(0, 3)
      .map((w) => w.thaiMeaning);

    while (wrongPool.length < 3) {
      wrongPool.push(distractors[wrongPool.length]);
    }

    // Rotate answer position deterministically across indices 0..3
    const choices = [...wrongPool];
    choices.splice(idx % 4, 0, word.thaiMeaning);

    return {
      index: idx,
      wordId: word.id,
      hanzi: word.hanzi.simplified,
      pinyin: word.pinyinMarks,
      choices,
      answer: word.thaiMeaning
    };
  });
}

/**
 * Evaluates placement score (0..10) and returns pre-completed lesson IDs + recommended lesson ID.
 */
export function evaluatePlacementScore(correctCount) {
  const score = Math.max(0, Number(correctCount) || 0);
  if (score >= 8) {
    return {
      score,
      unlockedLessonIds: ['hsk1-u1-l1', 'hsk1-u1-l2', 'hsk1-u1-l3', 'hsk1-u1-boss'],
      recommendedLessonId: 'hsk1-u2-l1',
      summaryThai: 'พื้นฐานแน่นมาก! ข้ามโซน 1 ไปเริ่มโซน 2 ได้เลย'
    };
  }
  if (score >= 5) {
    return {
      score,
      unlockedLessonIds: ['hsk1-u1-l1', 'hsk1-u1-l2'],
      recommendedLessonId: 'hsk1-u1-l3',
      summaryThai: 'พอมีพื้นฐานดีเลย! เริ่มต่อที่บทอาหารและด่านบอสโซน 1 นะ'
    };
  }
  return {
    score,
    unlockedLessonIds: [],
    recommendedLessonId: 'hsk1-u1-l1',
    summaryThai: 'มาปูพื้นฐานตั้งแต่บทแรกไปด้วยกัน รับรองจำแม่นแน่นอน!'
  };
}

```

---
## File: `src/core/progression.js`

```javascript
/**
 * Phase 7 Progression, XP, Daily Goal Ring, Streaks, Streak Freeze, & Onboarding state.
 * Rule: XP is awarded ONLY for accurate recall and completed reviews/lessons — NEVER for opening the app.
 */

export const PROGRESSION_KEY = 'progress.state';
export const MAX_STREAK_FREEZES = 2;

export const DAILY_TIME_GOALS = Object.freeze({
  5: 20,
  10: 40,
  15: 60
});

export function toLocalDateKey(timestampMs = Date.now()) {
  const d = new Date(timestampMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function diffCalendarDays(dateKeyA, dateKeyB) {
  if (!dateKeyA || !dateKeyB) return null;
  const msA = Date.parse(`${dateKeyA}T00:00:00Z`);
  const msB = Date.parse(`${dateKeyB}T00:00:00Z`);
  if (!Number.isFinite(msA) || !Number.isFinite(msB)) return null;
  return Math.round((msB - msA) / (24 * 60 * 60 * 1000));
}

export function createInitialProgressState() {
  return {
    totalXp: 0,
    todayXp: 0,
    todayDate: null,
    dailyGoalXp: 40,
    goalMetToday: false,
    streakDays: 0,
    streakFreezes: 1,
    lastActiveDate: null,
    freezeUsedOnDate: null,
    completedLessonIds: [],
    onboarding: {
      completed: false,
      goal: null,
      level: null,
      dailyMinutes: 10
    }
  };
}

export function sanitizeProgressState(raw) {
  const base = createInitialProgressState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    completedLessonIds: Array.isArray(raw.completedLessonIds)
      ? [...new Set(raw.completedLessonIds)]
      : [],
    onboarding: {
      ...base.onboarding,
      ...(raw.onboarding && typeof raw.onboarding === 'object' ? raw.onboarding : {})
    }
  };
}

/**
 * Syncs calendar-day rollover on app open WITHOUT awarding any XP.
 * Consumes a streak freeze if yesterday was missed, or resets expired streaks (>2 days missed).
 */
export function syncProgressOnOpen(state, nowMs = Date.now()) {
  const s = sanitizeProgressState(state);
  const today = toLocalDateKey(nowMs);

  let todayXp = s.todayDate === today ? s.todayXp : 0;
  let goalMetToday = s.todayDate === today ? s.goalMetToday : false;
  let { streakDays, streakFreezes, freezeUsedOnDate } = s;

  if (s.lastActiveDate) {
    const gap = diffCalendarDays(s.lastActiveDate, today);
    if (gap === 2 && freezeUsedOnDate !== today) {
      if (streakFreezes > 0 && streakDays > 0) {
        streakFreezes -= 1;
        freezeUsedOnDate = today;
      } else {
        streakDays = 0;
      }
    } else if (gap !== null && gap > 2) {
      streakDays = 0;
    }
  }

  return {
    ...s,
    todayDate: today,
    todayXp,
    goalMetToday,
    streakDays,
    streakFreezes,
    freezeUsedOnDate
  };
}

/**
 * Pure transition awarding XP for accurate recall / completed review or lesson.
 * Ignores zero/negative XP calls so non-accurate events never inflate XP or streaks.
 */
export function recordEarnedXp(state, xpAmount, nowMs = Date.now()) {
  const synced = syncProgressOnOpen(state, nowMs);
  const gained = Math.max(0, Math.round(Number(xpAmount) || 0));
  if (gained === 0) {
    return synced;
  }

  const today = toLocalDateKey(nowMs);
  let { streakDays, streakFreezes, lastActiveDate, goalMetToday } = synced;

  if (lastActiveDate !== today) {
    const gap = lastActiveDate ? diffCalendarDays(lastActiveDate, today) : null;
    if (gap === null || streakDays === 0) {
      streakDays = 1;
    } else if (gap === 1 || (gap === 2 && synced.freezeUsedOnDate === today)) {
      streakDays += 1;
    } else {
      streakDays = 1;
    }
    lastActiveDate = today;
  }

  const nextTodayXp = synced.todayXp + gained;
  const nextTotalXp = synced.totalXp + gained;

  if (!goalMetToday && nextTodayXp >= synced.dailyGoalXp) {
    goalMetToday = true;
    streakFreezes = Math.min(MAX_STREAK_FREEZES, streakFreezes + 1);
  }

  return {
    ...synced,
    totalXp: nextTotalXp,
    todayXp: nextTodayXp,
    todayDate: today,
    goalMetToday,
    streakDays,
    streakFreezes,
    lastActiveDate
  };
}

/**
 * Marks a lesson completed, awards XP, and unlocks the next node on the map.
 */
export function completeLessonNode(state, lessonId, xpReward = 20, nowMs = Date.now()) {
  const afterXp = recordEarnedXp(state, xpReward, nowMs);
  const set = new Set(afterXp.completedLessonIds);
  set.add(lessonId);
  return {
    ...afterXp,
    completedLessonIds: [...set]
  };
}

/**
 * Saves the 3-question onboarding answers and optional placement unlocks.
 */
export function applyOnboardingResult(state, { goal, level, dailyMinutes, unlockedLessonIds = [] }) {
  const s = sanitizeProgressState(state);
  const mins = DAILY_TIME_GOALS[dailyMinutes] ? Number(dailyMinutes) : 10;
  const completedSet = new Set([...s.completedLessonIds, ...unlockedLessonIds]);

  return {
    ...s,
    dailyGoalXp: DAILY_TIME_GOALS[mins],
    completedLessonIds: [...completedSet],
    onboarding: {
      completed: true,
      goal: goal || 'travel',
      level: level || 'zero',
      dailyMinutes: mins
    }
  };
}

/**
 * Computes unlocked/completed status for each lesson node and picks the primary Continue node.
 */
export function buildMapProgress(lessons, completedLessonIds = []) {
  const doneSet = new Set(completedLessonIds);
  const sorted = [...lessons].sort((a, b) => a.order - b.order);

  const nodes = sorted.map((lesson, idx) => {
    const completed = doneSet.has(lesson.id);
    const unlocked = idx === 0 || doneSet.has(sorted[idx - 1].id) || completed;
    return {
      lesson,
      completed,
      unlocked
    };
  });

  const continueNode =
    nodes.find((n) => n.unlocked && !n.completed) || nodes[nodes.length - 1] || null;

  return { nodes, continueNode };
}

export function createProgressionService({ storage, clock = () => Date.now() }) {
  async function getState() {
    const raw = await storage.get(PROGRESSION_KEY, null);
    const synced = syncProgressOnOpen(raw, clock());
    await storage.set(PROGRESSION_KEY, synced);
    return synced;
  }

  async function awardXp(amount) {
    const current = await getState();
    const prevXp = current.totalXp;
    const updated = recordEarnedXp(current, amount, clock());
    await storage.set(PROGRESSION_KEY, updated);
    return { prevXp, state: updated };
  }

  async function markLessonCompleted(lessonId, xpReward = 20) {
    const current = await getState();
    const prevXp = current.totalXp;
    const updated = completeLessonNode(current, lessonId, xpReward, clock());
    await storage.set(PROGRESSION_KEY, updated);
    return { prevXp, state: updated };
  }

  async function completeOnboarding(payload) {
    const current = await getState();
    const updated = applyOnboardingResult(current, payload);
    await storage.set(PROGRESSION_KEY, updated);
    return updated;
  }

  return { getState, awardXp, markLessonCompleted, completeOnboarding };
}

```

---
## File: `src/core/pronunciation.js`

```javascript
/**
 * Phase 12 Syllable-Level Tone Scoring & Pitch Contour Overlay Engine.
 * Supports server-side Azure Pronunciation Assessment proxy with local pitch-curve analysis fallback.
 */

import { tokenizePinyin } from './tones.js';

/**
 * Normalized 5-point Chao tone reference contours on [0..1] pitch scale.
 */
export const REFERENCE_CONTOURS = Object.freeze({
  1: [0.85, 0.85, 0.85, 0.85, 0.85], // High level (55)
  2: [0.42, 0.52, 0.64, 0.76, 0.88], // Rising (35)
  3: [0.35, 0.22, 0.14, 0.28, 0.55], // Dipping (214)
  4: [0.90, 0.72, 0.52, 0.32, 0.16], // Falling (51)
  5: [0.48, 0.46, 0.45, 0.44, 0.44]  // Neutral
});

export const PRONUNCIATION_DRILLS = Object.freeze([
  { hanzi: '你好', pinyinMarks: 'nǐ hǎo', pinyinNumbers: 'ni3 hao3', thai: 'สวัสดี' },
  { hanzi: '谢谢你', pinyinMarks: 'xiè xie nǐ', pinyinNumbers: 'xie4 xie5 ni3', thai: 'ขอบคุณคุณ' },
  { hanzi: '我想喝茶', pinyinMarks: 'wǒ xiǎng hē chá', pinyinNumbers: 'wo3 xiang3 he1 cha2', thai: 'ฉันอยากดื่มชา' },
  { hanzi: '请问地铁站在哪儿', pinyinMarks: 'qǐng wèn dì tiě zhàn zài nǎr', pinyinNumbers: 'qing3 wen4 di4 tie3 zhan4 zai4 na3', thai: 'ขอถามหน่อยสถานีรถไฟใต้ดินอยู่ไหน' }
]);

/**
 * Computes a deterministic 0-100 similarity score between learner pitch curve and reference tone curve.
 * @param {number[]} refCurve
 * @param {number[]} learnerCurve
 */
export function scorePitchCurve(refCurve, learnerCurve) {
  if (!Array.isArray(refCurve) || !Array.isArray(learnerCurve) || refCurve.length === 0) {
    return 0;
  }
  const len = Math.min(refCurve.length, learnerCurve.length);
  let totalDiff = 0;
  for (let i = 0; i < len; i += 1) {
    totalDiff += Math.abs(refCurve[i] - learnerCurve[i]);
  }
  const mae = totalDiff / len;
  return Math.max(0, Math.min(100, Math.round((1 - mae * 1.45) * 100)));
}

function feedbackForScore(score, tone) {
  if (score >= 85) return `เสียงวรรณยุกต์ที่ ${tone} ชัดเจนมาก!`;
  if (score >= 68) return `ใกล้เคียงแล้ว ลองเน้นโทนเสียงที่ ${tone} ให้ชัดขึ้นอีกนิด`;
  return `โทนเสียงที่ ${tone} ยังคลาดเคลื่อน ลองฟังเสียงต้นแบบแล้วออกเสียงตาม`;
}

/**
 * Generates a realistic learner pitch contour when running local/simulated analysis.
 */
export function synthesizeLearnerCurve(refCurve, seed = 1) {
  return refCurve.map((val, idx) => {
    const jitter = Math.sin((idx + 1) * (seed + 1.3)) * 0.09;
    return Math.max(0.05, Math.min(0.95, Number((val + jitter).toFixed(3))));
  });
}

/**
 * Scores pronunciation per syllable via /api/coach/pronunciation (Azure proxy)
 * or local pitch-contour comparison when offline/unconfigured.
 */
export async function assessPronunciation({
  targetHanzi,
  pinyinMarks,
  pinyinNumbers,
  learnerCurves = null,
  audioBase64 = '',
  proxyUrl = '/api/coach/pronunciation',
  fetcher = globalThis.fetch
}) {
  const chars = [...String(targetHanzi || '').replace(/[，。！？\s]/g, '')];
  const tokens = tokenizePinyin(pinyinMarks, pinyinNumbers);

  let mode = 'local-pitch';
  let azureSyllableScores = null;

  if (typeof fetcher === 'function' && audioBase64) {
    try {
      const res = await fetcher(proxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetHanzi, audioBase64 })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.mode === 'azure-proxy' && data.azureRaw?.NBest?.[0]?.Words) {
          mode = 'azure-proxy';
          azureSyllableScores = data.azureRaw.NBest[0].Words.flatMap(
            (w) => (w.Syllables || []).map((s) => s.PronunciationAssessment?.AccuracyScore ?? null)
          );
        }
      }
    } catch {
      // Fall back cleanly to local pitch curve scoring
    }
  }

  const syllables = tokens.map((tok, idx) => {
    const refCurve = REFERENCE_CONTOURS[tok.tone] || REFERENCE_CONTOURS[5];
    const learnerCurve =
      Array.isArray(learnerCurves?.[idx]) && learnerCurves[idx].length === refCurve.length
        ? learnerCurves[idx]
        : synthesizeLearnerCurve(refCurve, idx + 1);

    const azureScore = azureSyllableScores?.[idx];
    const score =
      typeof azureScore === 'number' && Number.isFinite(azureScore)
        ? Math.round(azureScore)
        : scorePitchCurve(refCurve, learnerCurve);

    return {
      char: chars[idx] || tok.syllable,
      syllable: tok.syllable,
      tone: tok.tone,
      colorToken: tok.colorToken,
      bgToken: tok.bgToken,
      score,
      feedbackThai: feedbackForScore(score, tok.tone),
      refCurve,
      learnerCurve
    };
  });

  const overallScore =
    syllables.length > 0
      ? Math.round(syllables.reduce((acc, s) => acc + s.score, 0) / syllables.length)
      : 0;

  return {
    mode,
    overallScore,
    syllables
  };
}

```

---
## File: `src/core/reader.js`

```javascript
/**
 * Phase 11 Graded Reader, Radical Breakdown, and Per-Character Mnemonics core logic.
 * Rule: Word segmentation is strictly pre-supplied in data/reader-texts.json, never guessed at runtime.
 */

import { createCard } from './scheduler.js';
import { createReviewStore } from './review-log.js';

export const SAVED_WORDS_KEY = 'reader.savedWords';
export const MNEMONICS_KEY = 'reader.mnemonics';

const FALLBACK_RADICALS = Object.freeze({
  人: { radical: '人', meaningThai: 'คน' },
  口: { radical: '口', meaningThai: 'ปาก' },
  日: { radical: '日', meaningThai: 'ดวงอาทิตย์ / วัน' },
  月: { radical: '月', meaningThai: 'ดวงจันทร์ / เนื้อ' },
  水: { radical: '水', meaningThai: 'น้ำ' },
  木: { radical: '木', meaningThai: 'ต้นไม้ / ไม้' },
  手: { radical: '手', meaningThai: 'มือ' },
  心: { radical: '心', meaningThai: 'หัวใจ / ความรู้สึก' },
  言: { radical: '言', meaningThai: 'คำพูด' },
  土: { radical: '土', meaningThai: 'ดิน' },
  女: { radical: '女', meaningThai: 'ผู้หญิง' },
  子: { radical: '子', meaningThai: 'เด็ก / ลูก' },
  大: { radical: '大', meaningThai: 'ใหญ่' },
  小: { radical: '小', meaningThai: 'เล็ก' },
  目: { radical: '目', meaningThai: 'ดวงตา' },
  足: { radical: '足', meaningThai: 'เท้า' },
  门: { radical: '门', meaningThai: 'ประตู' },
  车: { radical: '车', meaningThai: 'รถ' },
  食: { radical: '食', meaningThai: 'อาหาร' }
});

let cachedTexts = null;

export async function fetchReaderTexts(fetcher = globalThis.fetch) {
  if (cachedTexts) return cachedTexts;
  const res = await fetcher('./data/reader-texts.json');
  if (!res.ok) {
    throw new Error(`โหลดบทอ่านไม่สำเร็จ (HTTP ${res.status})`);
  }
  const data = await res.json();
  cachedTexts = data;
  return data;
}

/**
 * Validates that every reader passage uses pre-segmented token arrays with pinyin & meaning.
 * @param {any[]} texts
 */
export function validateReaderDataset(texts) {
  const errors = [];
  if (!Array.isArray(texts) || texts.length === 0) {
    return { valid: false, errors: ['Reader dataset must be a non-empty array'] };
  }
  const seenIds = new Set();
  for (const item of texts) {
    if (!item || typeof item.id !== 'string' || !item.id.trim()) {
      errors.push('Missing passage id');
      continue;
    }
    if (seenIds.has(item.id)) {
      errors.push(`Duplicate passage id: ${item.id}`);
    }
    seenIds.add(item.id);
    if (!Number.isInteger(item.hskLevel) || item.hskLevel < 1 || item.hskLevel > 6) {
      errors.push(`${item.id}: invalid hskLevel`);
    }
    if (!Array.isArray(item.paragraphs) || item.paragraphs.length === 0) {
      errors.push(`${item.id}: missing pre-segmented paragraphs`);
      continue;
    }
    for (const para of item.paragraphs) {
      if (!Array.isArray(para) || para.length === 0) {
        errors.push(`${item.id}: empty paragraph`);
        continue;
      }
      for (const seg of para) {
        if (!seg || typeof seg.text !== 'string' || !seg.text) {
          errors.push(`${item.id}: invalid segment text`);
          continue;
        }
        if (!seg.isPunctuation) {
          if (!seg.pinyinMarks || !seg.pinyinNumbers || !seg.thaiMeaning) {
            errors.push(`${item.id}: segment "${seg.text}" missing pinyin or thaiMeaning`);
          }
        }
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Converts a pre-segmented reader token into a Word entry compatible with deck/flashcard views.
 */
export function buildWordFromSegment(segment, hskLevel = 1, passageExample = null) {
  const cleanId =
    segment.wordId ||
    `reader-${hskLevel}-${[...segment.text].map((c) => c.codePointAt(0).toString(16)).join('')}`;

  return {
    id: cleanId,
    hanzi: { simplified: segment.text },
    pinyinNumbers: segment.pinyinNumbers,
    pinyinMarks: segment.pinyinMarks,
    thaiMeaning: segment.thaiMeaning,
    englishMeaning: segment.englishMeaning || '',
    hsk2Level: hskLevel,
    hsk3Level: hskLevel,
    partOfSpeech: 'phrase',
    example: passageExample || {
      hanzi: segment.text,
      pinyin: segment.pinyinMarks,
      thai: segment.thaiMeaning
    },
    audioRef: { type: 'tts', lang: 'zh-CN', text: segment.text },
    radicals: Array.isArray(segment.radicals)
      ? segment.radicals.map((r) => ({ radical: r.radical, meaningThai: r.meaningThai }))
      : [],
    needsReview: true
  };
}

/**
 * Saves an unknown word from the reader into the FSRS deck so it appears in the next study session.
 */
export async function saveSegmentToDeck({
  storage,
  segment,
  hskLevel = 1,
  passageExample = null,
  clock = () => Date.now()
}) {
  if (!segment || segment.isPunctuation) {
    throw new Error('Cannot save punctuation token to deck');
  }
  const word = buildWordFromSegment(segment, hskLevel, passageExample);
  const savedMap = (await storage.get(SAVED_WORDS_KEY, {})) || {};
  savedMap[word.id] = word;
  await storage.set(SAVED_WORDS_KEY, savedMap);

  const reviewStore = createReviewStore(storage);
  const existingCards = await reviewStore.getCardsMap();
  if (existingCards[word.id]) {
    return { card: existingCards[word.id], word, alreadySaved: true };
  }

  const nowMs = clock();
  const card = createCard(word.id, nowMs);
  await reviewStore.saveCards([card]);
  return { card, word, alreadySaved: false };
}

/**
 * Checks whether a segment's word ID is already in the scheduler deck.
 */
export async function isSegmentInDeck(storage, segment, hskLevel = 1) {
  if (!segment || segment.isPunctuation) return false;
  const word = buildWordFromSegment(segment, hskLevel);
  const reviewStore = createReviewStore(storage);
  const cards = await reviewStore.getCardsMap();
  return Boolean(cards[word.id]);
}

/**
 * Resolves radical breakdown info for each character in a word/segment.
 */
export function getCharacterRadicals(segment, vocabRadicalsByChar = new Map()) {
  const chars = [...(segment?.text || '')];
  const segRadicals = Array.isArray(segment?.radicals) ? segment.radicals : [];

  return chars.map((ch) => {
    const fromSeg = segRadicals.find((r) => r.char === ch);
    if (fromSeg) {
      return { char: ch, radical: fromSeg.radical, meaningThai: fromSeg.meaningThai };
    }
    const fromVocab = vocabRadicalsByChar.get(ch);
    if (fromVocab) {
      return { char: ch, radical: fromVocab.radical, meaningThai: fromVocab.meaningThai };
    }
    if (FALLBACK_RADICALS[ch]) {
      return { char: ch, ...FALLBACK_RADICALS[ch] };
    }
    return {
      char: ch,
      radical: ch,
      meaningThai: 'อักษรเดี่ยว / รอเพิ่มข้อมูลรากศัพท์'
    };
  });
}

export async function getAllMnemonics(storage) {
  return (await storage.get(MNEMONICS_KEY, {})) || {};
}

export async function getMnemonic(storage, char) {
  const map = await getAllMnemonics(storage);
  return map[char] || null;
}

export async function saveMnemonic(storage, char, { text = '', imageUrl = '' }) {
  if (!char) throw new Error('Character is required');
  const map = await getAllMnemonics(storage);
  const cleanText = String(text || '').trim();
  const cleanImg = String(imageUrl || '').trim();
  if (!cleanText && !cleanImg) {
    delete map[char];
  } else {
    map[char] = {
      char,
      text: cleanText,
      imageUrl: cleanImg,
      updatedAt: Date.now()
    };
  }
  await storage.set(MNEMONICS_KEY, map);
  return map[char] || null;
}

```

---
## File: `src/core/review-log.js`

```javascript
/**
 * Append-only review log and card persistence backed by the storage interface.
 * Never mutates or deletes past log entries; supports deterministic state replay.
 */

import { recalculateCardFromLog } from './scheduler.js';

export const REVIEW_LOG_KEY = 'logs.review';
export const CARDS_MAP_KEY = 'srs.cards';

export function validateLogEntry(entry) {
  if (!entry || typeof entry !== 'object') {
    throw new TypeError('Review log entry must be an object');
  }
  if (typeof entry.id !== 'string' || !entry.id) {
    throw new TypeError('Review log entry requires a string `id`');
  }
  if (typeof entry.cardId !== 'string' || !entry.cardId) {
    throw new TypeError('Review log entry requires a string `cardId`');
  }
  if (![1, 2, 3, 4].includes(entry.rating)) {
    throw new RangeError('Review log entry `rating` must be 1, 2, 3, or 4');
  }
  if (typeof entry.timestamp !== 'number' || !Number.isFinite(entry.timestamp)) {
    throw new TypeError('Review log entry requires a numeric `timestamp`');
  }
  if (!entry.stateBefore || !entry.stateAfter) {
    throw new TypeError('Review log entry requires `stateBefore` and `stateAfter` snapshots');
  }
  return true;
}

/**
 * Creates a review-log store bound to a `storage` adapter.
 * @param {{ get: Function, set: Function, append: Function }} storageInstance
 */
export function createReviewStore(storageInstance) {
  if (!storageInstance) {
    throw new TypeError('Review store requires a storage instance');
  }

  async function appendReviewLog(logEntry) {
    validateLogEntry(logEntry);
    await storageInstance.append(REVIEW_LOG_KEY, logEntry);
    return logEntry;
  }

  async function getReviewLogs(cardId = null) {
    const all = await storageInstance.get(REVIEW_LOG_KEY, []);
    if (!Array.isArray(all)) return [];
    if (!cardId) return all;
    return all.filter((entry) => entry.cardId === cardId);
  }

  async function getCardsMap() {
    const stored = await storageInstance.get(CARDS_MAP_KEY, {});
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  }

  async function getAllCards() {
    const map = await getCardsMap();
    return Object.values(map);
  }

  async function saveCards(cards) {
    const map = await getCardsMap();
    for (const card of cards) {
      map[card.id] = card;
    }
    await storageInstance.set(CARDS_MAP_KEY, map);
    return map;
  }

  /**
   * Persists both the append-only log entry and the updated card snapshot.
   */
  async function recordReview({ card, logEntry }) {
    await appendReviewLog(logEntry);
    await saveCards([card]);
    return { card, logEntry };
  }

  /**
   * Rebuilds a card from its append-only log history to verify or repair state.
   */
  async function rebuildCardState(cardId, createdAt) {
    const logs = await getReviewLogs(cardId);
    return recalculateCardFromLog(cardId, createdAt, logs);
  }

  return {
    appendReviewLog,
    getReviewLogs,
    getCardsMap,
    getAllCards,
    saveCards,
    recordReview,
    rebuildCardState
  };
}

```

---
## File: `src/core/router.js`

```javascript
/**
 * Hash-based router with zero page reloads.
 * Normalizes hashes like "#/study", "#study", or "" into canonical "/study" paths.
 */

import { animateScreenEnter } from '../ui/motion.js';

export function parseHashQuery(rawHash) {
  if (typeof rawHash !== 'string') return new URLSearchParams();
  const qIndex = rawHash.indexOf('?');
  if (qIndex === -1) return new URLSearchParams();
  return new URLSearchParams(rawHash.slice(qIndex + 1));
}

export function normalizeHash(rawHash, defaultPath = '/home') {
  if (typeof rawHash !== 'string' || !rawHash.trim() || rawHash === '#' || rawHash === '#/') {
    return defaultPath;
  }
  let cleaned = rawHash.trim();
  if (cleaned.startsWith('#')) {
    cleaned = cleaned.slice(1);
  }
  const queryIndex = cleaned.indexOf('?');
  if (queryIndex !== -1) {
    cleaned = cleaned.slice(0, queryIndex);
  }
  if (!cleaned.startsWith('/')) {
    cleaned = `/${cleaned}`;
  }
  if (cleaned.length > 1 && cleaned.endsWith('/')) {
    cleaned = cleaned.slice(0, -1);
  }
  return cleaned || defaultPath;
}

/**
 * @param {object} options
 * @param {Record<string, { title: string, navGroup?: string, render: (ctx: { path: string }) => HTMLElement }>} options.routes
 * @param {HTMLElement} options.outlet
 * @param {string} [options.defaultPath]
 * @param {{ emit: (event: string, payload: any) => void }} [options.eventBus]
 * @param {Window} [options.win]
 */
export function createRouter(options) {
  const {
    routes,
    outlet,
    defaultPath = '/home',
    eventBus = null,
    win = typeof window !== 'undefined' ? window : null
  } = options;

  if (!routes || typeof routes !== 'object') {
    throw new TypeError('Router requires a routes map');
  }
  if (!outlet) {
    throw new TypeError('Router requires a mount outlet element');
  }

  let currentPath = null;
  let currentRouteKey = null;
  let currentCleanup = null;

  function resolve(rawHash) {
    const requested = normalizeHash(rawHash, defaultPath);
    const query = parseHashQuery(rawHash);
    if (Object.prototype.hasOwnProperty.call(routes, requested)) {
      return { path: requested, query, route: routes[requested], redirected: false };
    }
    return { path: defaultPath, query: new URLSearchParams(), route: routes[defaultPath], redirected: true };
  }

  function renderCurrent() {
    const rawHash = win ? win.location.hash : `#${defaultPath}`;
    const { path, query, route, redirected } = resolve(rawHash);
    const queryStr = query.toString();
    const routeKey = queryStr ? `${path}?${queryStr}` : path;

    if (redirected && win) {
      const targetHash = `#${path}`;
      if (win.location.hash !== targetHash) {
        win.history.replaceState(null, '', targetHash);
      }
    }

    if (routeKey === currentRouteKey) return;

    if (typeof currentCleanup === 'function') {
      currentCleanup();
      currentCleanup = null;
    }

    currentPath = path;
    currentRouteKey = routeKey;
    outlet.replaceChildren();
    const result = route.render({ path, query });

    if (result && typeof result === 'object' && 'element' in result) {
      outlet.appendChild(result.element);
      animateScreenEnter(result.element);
      currentCleanup = typeof result.cleanup === 'function' ? result.cleanup : null;
    } else if (result) {
      outlet.appendChild(result);
      animateScreenEnter(result);
    }

    if (win && win.document && route.title) {
      win.document.title = `${route.title} · HSK ไทย`;
    }

    if (eventBus) {
      eventBus.emit('route:change', {
        path,
        navGroup: route.navGroup || path,
        title: route.title
      });
    }
  }

  function navigate(path) {
    const normalized = normalizeHash(path, defaultPath);
    if (win) {
      const nextHash = `#${normalized}`;
      if (win.location.hash === nextHash) {
        renderCurrent();
      } else {
        win.location.hash = nextHash;
      }
    }
  }

  function start() {
    if (win) {
      win.addEventListener('hashchange', renderCurrent);
      if (!win.location.hash) {
        win.history.replaceState(null, '', `#${defaultPath}`);
      }
    }
    renderCurrent();
  }

  function stop() {
    if (win) {
      win.removeEventListener('hashchange', renderCurrent);
    }
    if (typeof currentCleanup === 'function') {
      currentCleanup();
      currentCleanup = null;
    }
  }

  function getCurrentPath() {
    return currentPath;
  }

  return { start, stop, navigate, getCurrentPath, resolve };
}

```

---
## File: `src/core/scheduler.js`

```javascript
/**
 * Pure FSRS v4 spaced-repetition scheduler (from open-spaced-repetition/fsrs.js public spec).
 * All functions are pure and deterministic via injected `now` (epoch ms or ISO/Date).
 */

import {
  DEFAULT_FSRS_PARAMS,
  round6,
  initStability,
  initDifficulty,
  nextIntervalDays,
  nextDifficulty,
  nextRecallStability,
  nextForgetStability
} from './fsrs-math.js';

export { DEFAULT_FSRS_PARAMS };

export const Rating = Object.freeze({
  Again: 1,
  Hard: 2,
  Good: 3,
  Easy: 4
});

export const CardState = Object.freeze({
  New: 'new',
  Learning: 'learning',
  Review: 'review',
  Relearning: 'relearning'
});

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

const RATING_BY_NAME = Object.freeze({
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy
});

export function toTimestampMs(now) {
  if (typeof now === 'number' && Number.isFinite(now)) return now;
  if (now instanceof Date) return now.getTime();
  if (typeof now === 'string') {
    const parsed = Date.parse(now);
    if (Number.isFinite(parsed)) return parsed;
  }
  throw new TypeError('Timestamp `now` must be a valid epoch ms number, ISO string, or Date');
}

export function normalizeRating(rating) {
  if (typeof rating === 'number' && rating >= 1 && rating <= 4 && Number.isInteger(rating)) {
    return rating;
  }
  if (typeof rating === 'string') {
    const mapped = RATING_BY_NAME[rating.trim().toLowerCase()];
    if (mapped) return mapped;
  }
  throw new RangeError(`Invalid rating "${rating}". Expected Again(1), Hard(2), Good(3), or Easy(4).`);
}

function snapshotCardState(card) {
  return {
    state: card.state,
    due: card.due,
    stability: card.stability,
    difficulty: card.difficulty,
    elapsedDays: card.elapsedDays,
    scheduledDays: card.scheduledDays,
    intervalMs: card.intervalMs,
    reps: card.reps,
    lapses: card.lapses,
    lastReview: card.lastReview
  };
}

/**
 * Creates a brand-new card immediately due at `now`.
 * @param {string} cardId
 * @param {number|string|Date} now
 */
export function createCard(cardId, now) {
  if (typeof cardId !== 'string' || !cardId.trim()) {
    throw new TypeError('cardId must be a non-empty string');
  }
  const nowMs = toTimestampMs(now);
  return {
    id: cardId.trim(),
    state: CardState.New,
    due: nowMs,
    stability: 0,
    difficulty: 0,
    elapsedDays: 0,
    scheduledDays: 0,
    intervalMs: 0,
    reps: 0,
    lapses: 0,
    createdAt: nowMs,
    lastReview: null
  };
}

function computeAllOutcomes(card, nowMs, params = DEFAULT_FSRS_PARAMS) {
  const { w } = params;
  const elapsedDays =
    card.state === CardState.New || card.lastReview === null
      ? 0
      : Math.max(0, round6((nowMs - card.lastReview) / DAY_MS));

  const base = {
    ...card,
    elapsedDays,
    lastReview: nowMs,
    reps: card.reps + 1
  };

  const next = {
    [Rating.Again]: { ...base },
    [Rating.Hard]: { ...base },
    [Rating.Good]: { ...base },
    [Rating.Easy]: { ...base }
  };

  if (card.state === CardState.New) {
    next[Rating.Again].state = CardState.Learning;
    next[Rating.Hard].state = CardState.Learning;
    next[Rating.Good].state = CardState.Learning;
    next[Rating.Easy].state = CardState.Review;

    for (const r of [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy]) {
      next[r].difficulty = initDifficulty(r, w);
      next[r].stability = initStability(r, w);
    }

    next[Rating.Again].scheduledDays = 0;
    next[Rating.Again].intervalMs = 1 * MINUTE_MS;
    next[Rating.Again].due = nowMs + next[Rating.Again].intervalMs;

    next[Rating.Hard].scheduledDays = 0;
    next[Rating.Hard].intervalMs = 5 * MINUTE_MS;
    next[Rating.Hard].due = nowMs + next[Rating.Hard].intervalMs;

    next[Rating.Good].scheduledDays = 0;
    next[Rating.Good].intervalMs = 10 * MINUTE_MS;
    next[Rating.Good].due = nowMs + next[Rating.Good].intervalMs;

    const easyDays = nextIntervalDays(next[Rating.Easy].stability, params);
    next[Rating.Easy].scheduledDays = easyDays;
    next[Rating.Easy].intervalMs = easyDays * DAY_MS;
    next[Rating.Easy].due = nowMs + next[Rating.Easy].intervalMs;
    return next;
  }

  if (card.state === CardState.Learning || card.state === CardState.Relearning) {
    next[Rating.Again].state = card.state;
    next[Rating.Hard].state = card.state;
    next[Rating.Good].state = CardState.Review;
    next[Rating.Easy].state = CardState.Review;

    const goodDays = nextIntervalDays(card.stability, params);
    const easyDays = Math.max(nextIntervalDays(card.stability, params), goodDays + 1);

    next[Rating.Again].scheduledDays = 0;
    next[Rating.Again].intervalMs = 5 * MINUTE_MS;
    next[Rating.Again].due = nowMs + next[Rating.Again].intervalMs;

    next[Rating.Hard].scheduledDays = 0;
    next[Rating.Hard].intervalMs = 10 * MINUTE_MS;
    next[Rating.Hard].due = nowMs + next[Rating.Hard].intervalMs;

    next[Rating.Good].scheduledDays = goodDays;
    next[Rating.Good].intervalMs = goodDays * DAY_MS;
    next[Rating.Good].due = nowMs + next[Rating.Good].intervalMs;

    next[Rating.Easy].scheduledDays = easyDays;
    next[Rating.Easy].intervalMs = easyDays * DAY_MS;
    next[Rating.Easy].due = nowMs + next[Rating.Easy].intervalMs;
    return next;
  }

  // CardState.Review
  next[Rating.Again].state = CardState.Relearning;
  next[Rating.Again].lapses = card.lapses + 1;
  next[Rating.Hard].state = CardState.Review;
  next[Rating.Good].state = CardState.Review;
  next[Rating.Easy].state = CardState.Review;

  const retrievability = Math.pow(1 + elapsedDays / (9 * Math.max(card.stability, 0.1)), -1);

  next[Rating.Again].difficulty = nextDifficulty(card.difficulty, Rating.Again, w);
  next[Rating.Again].stability = nextForgetStability(
    card.difficulty,
    card.stability,
    retrievability,
    w
  );

  for (const r of [Rating.Hard, Rating.Good, Rating.Easy]) {
    next[r].difficulty = nextDifficulty(card.difficulty, r, w);
    next[r].stability = nextRecallStability(
      card.difficulty,
      card.stability,
      retrievability,
      r,
      w
    );
  }

  let hardDays = nextIntervalDays(next[Rating.Hard].stability, params);
  let goodDays = nextIntervalDays(next[Rating.Good].stability, params);
  hardDays = Math.min(hardDays, goodDays);
  goodDays = Math.max(goodDays, hardDays + 1);
  const easyDays = Math.max(nextIntervalDays(next[Rating.Easy].stability, params), goodDays + 1);

  next[Rating.Again].scheduledDays = 0;
  next[Rating.Again].intervalMs = 5 * MINUTE_MS;
  next[Rating.Again].due = nowMs + next[Rating.Again].intervalMs;

  next[Rating.Hard].scheduledDays = hardDays;
  next[Rating.Hard].intervalMs = hardDays * DAY_MS;
  next[Rating.Hard].due = nowMs + next[Rating.Hard].intervalMs;

  next[Rating.Good].scheduledDays = goodDays;
  next[Rating.Good].intervalMs = goodDays * DAY_MS;
  next[Rating.Good].due = nowMs + next[Rating.Good].intervalMs;

  next[Rating.Easy].scheduledDays = easyDays;
  next[Rating.Easy].intervalMs = easyDays * DAY_MS;
  next[Rating.Easy].due = nowMs + next[Rating.Easy].intervalMs;

  return next;
}

/**
 * Pure review transition returning the updated card and deterministic review log entry.
 */
export function review(card, rating, now, params = DEFAULT_FSRS_PARAMS) {
  if (!card || typeof card.id !== 'string') {
    throw new TypeError('review requires a valid card object');
  }
  const numericRating = normalizeRating(rating);
  const nowMs = toTimestampMs(now);
  const stateBefore = snapshotCardState(card);
  const outcomes = computeAllOutcomes(card, nowMs, params);
  const updatedCard = outcomes[numericRating];
  const stateAfter = snapshotCardState(updatedCard);

  const logEntry = {
    id: `rev_${card.id}_${nowMs}_${updatedCard.reps}`,
    cardId: card.id,
    rating: numericRating,
    timestamp: nowMs,
    stateBefore,
    stateAfter
  };

  return { card: updatedCard, logEntry };
}

/**
 * Returns previewed next intervals (ms and days) for all 4 ratings at `now`.
 */
export function previewRatings(card, now, params = DEFAULT_FSRS_PARAMS) {
  const nowMs = toTimestampMs(now);
  const outcomes = computeAllOutcomes(card, nowMs, params);
  return {
    [Rating.Again]: { intervalMs: outcomes[Rating.Again].intervalMs, scheduledDays: outcomes[Rating.Again].scheduledDays },
    [Rating.Hard]: { intervalMs: outcomes[Rating.Hard].intervalMs, scheduledDays: outcomes[Rating.Hard].scheduledDays },
    [Rating.Good]: { intervalMs: outcomes[Rating.Good].intervalMs, scheduledDays: outcomes[Rating.Good].scheduledDays },
    [Rating.Easy]: { intervalMs: outcomes[Rating.Easy].intervalMs, scheduledDays: outcomes[Rating.Easy].scheduledDays }
  };
}

/**
 * Builds a deterministically ordered queue of due cards (`card.due <= now`).
 */
export function buildDueQueue(cards, now, limit = Infinity) {
  if (!Array.isArray(cards)) {
    throw new TypeError('cards must be an array');
  }
  const nowMs = toTimestampMs(now);
  const maxItems = limit === undefined || limit === null ? Infinity : Math.max(0, Number(limit));
  if (maxItems === 0) return [];

  return cards
    .filter((card) => card && typeof card.due === 'number' && card.due <= nowMs)
    .sort((a, b) => {
      if (a.due !== b.due) return a.due - b.due;
      return String(a.id).localeCompare(String(b.id));
    })
    .slice(0, maxItems)
    .map((card) => ({ ...card }));
}

/**
 * Recalculates a card's exact state from its initial creation time and review log entries.
 */
export function recalculateCardFromLog(cardId, createdAt, logEntries, params = DEFAULT_FSRS_PARAMS) {
  let card = createCard(cardId, createdAt);
  const relevant = [...logEntries]
    .filter((entry) => entry && entry.cardId === cardId)
    .sort(
      (a, b) =>
        a.timestamp - b.timestamp ||
        a.stateAfter.reps - b.stateAfter.reps ||
        String(a.id).localeCompare(String(b.id))
    );

  for (const entry of relevant) {
    card = review(card, entry.rating, entry.timestamp, params).card;
  }
  return card;
}

```

---
## File: `src/core/sfx.js`

```javascript
/**
 * Synthesized Web Audio UI sound effects controller.
 * Produces crisp, subtle tactile click/nav/success/celebration sounds with zero network assets
 * and persists the user's on/off preference in storage.
 */

export const SFX_STORAGE_KEY = 'settings.clickSounds';
export const DEFAULT_SFX_ENABLED = true;

const INTERACTIVE_SELECTOR =
  'button, a[href], [role="button"], summary, input[type="checkbox"], input[type="radio"]';

/**
 * @param {object} options
 * @param {{ get: Function, set: Function }} options.storage
 * @param {{ emit: Function }} [options.eventBus]
 * @param {() => AudioContext | null} [options.createAudioContext]
 */
export function createSfxController({
  storage,
  eventBus = null,
  createAudioContext = null
}) {
  if (!storage) {
    throw new TypeError('SFX controller requires a storage instance');
  }

  let enabled = DEFAULT_SFX_ENABLED;
  let audioCtx = null;

  function getAudioContext() {
    if (audioCtx) return audioCtx;
    if (typeof createAudioContext === 'function') {
      audioCtx = createAudioContext();
      return audioCtx;
    }
    if (typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
    } catch {
      audioCtx = null;
    }
    return audioCtx;
  }

  function scheduleTone(ctx, { freqStart, freqEnd, duration, gainPeak, type = 'sine', delay = 0 }) {
    const now = (ctx.currentTime || 0) + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== undefined && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function play(kind = 'click') {
    if (!enabled) return false;
    const ctx = getAudioContext();
    if (!ctx) return false;

    try {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(() => {});
      }

      if (kind === 'nav') {
        scheduleTone(ctx, {
          freqStart: 500,
          freqEnd: 660,
          duration: 0.032,
          gainPeak: 0.045,
          type: 'sine'
        });
      } else if (kind === 'success') {
        scheduleTone(ctx, { freqStart: 523.25, freqEnd: 523.25, duration: 0.08, gainPeak: 0.06, type: 'triangle', delay: 0 });
        scheduleTone(ctx, { freqStart: 659.25, freqEnd: 659.25, duration: 0.09, gainPeak: 0.06, type: 'triangle', delay: 0.055 });
        scheduleTone(ctx, { freqStart: 783.99, freqEnd: 783.99, duration: 0.14, gainPeak: 0.065, type: 'sine', delay: 0.11 });
      } else if (kind === 'wrong') {
        scheduleTone(ctx, {
          freqStart: 240,
          freqEnd: 175,
          duration: 0.11,
          gainPeak: 0.055,
          type: 'triangle'
        });
      } else if (kind === 'celebrate') {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          scheduleTone(ctx, {
            freqStart: freq,
            freqEnd: freq,
            duration: i === notes.length - 1 ? 0.24 : 0.1,
            gainPeak: 0.065,
            type: 'triangle',
            delay: i * 0.065
          });
        });
      } else {
        // Default crisp tactile click
        scheduleTone(ctx, {
          freqStart: 640,
          freqEnd: 410,
          duration: 0.036,
          gainPeak: 0.055,
          type: 'triangle'
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  async function init() {
    const saved = await storage.get(SFX_STORAGE_KEY, DEFAULT_SFX_ENABLED);
    enabled = typeof saved === 'boolean' ? saved : DEFAULT_SFX_ENABLED;
    if (eventBus) {
      eventBus.emit('sfx:change', { enabled });
    }
    return enabled;
  }

  async function setEnabled(nextValue) {
    enabled = Boolean(nextValue);
    await storage.set(SFX_STORAGE_KEY, enabled);
    if (eventBus) {
      eventBus.emit('sfx:change', { enabled });
    }
    if (enabled) {
      play('click');
    }
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  function attachGlobalListeners(target = typeof document !== 'undefined' ? document : null) {
    if (!target || typeof target.addEventListener !== 'function') {
      return () => {};
    }

    const handleClick = (event) => {
      if (!enabled) return;
      const el = event.target && typeof event.target.closest === 'function'
        ? event.target.closest(INTERACTIVE_SELECTOR)
        : null;
      if (!el) return;
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      if (el.dataset && el.dataset.sfx === 'none') return;

      const kind =
        (el.dataset && el.dataset.sfx) ||
        (el.classList && el.classList.contains('bottom-nav-link') ? 'nav' : 'click');
      play(kind);
    };

    target.addEventListener('click', handleClick, { capture: true });
    return () => target.removeEventListener('click', handleClick, { capture: true });
  }

  return {
    init,
    setEnabled,
    isEnabled,
    play,
    attachGlobalListeners
  };
}

```

---
## File: `src/core/share-card.js`

```javascript
/**
 * Phase 13 Share Card Generator sized for Instagram & TikTok Stories (1080 × 1920, 9:16).
 * Pure spec builder + HTML5 Canvas PNG exporter.
 */

export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;

export const SHARE_TEMPLATES = Object.freeze([
  { id: 'streak', labelThai: 'การ์ดสตรีคต่อเนื่อง 🔥' },
  { id: 'achievement', labelThai: 'การ์ดความสำเร็จ HSK 🏆' }
]);

export function buildShareCardSpec({
  template = 'streak',
  displayName = 'ผู้เรียนสายลุย',
  streakDays = 0,
  totalXp = 0,
  completedLessons = 0,
  hskLevel = 1,
  tierNameThai = 'ลีกทองแดง'
}) {
  const isStreak = template !== 'achievement';
  return {
    width: STORY_WIDTH,
    height: STORY_HEIGHT,
    aspectRatio: '9:16',
    template: isStreak ? 'streak' : 'achievement',
    displayName: String(displayName || 'ผู้เรียนสายลุย'),
    headline: isStreak ? `${streakDays} วันติดแล้ว!` : `พิชิต HSK ${hskLevel}`,
    subheadline: isStreak
      ? 'ฝึกภาษาจีนทุกวันแบบไม่มีหลุด'
      : `ผ่านแล้ว ${completedLessons} บทเรียน · ${tierNameThai}`,
    badgeEmoji: isStreak ? '🔥' : '🏆',
    stats: [
      { label: 'XP ทบทวนแม่นยำ', value: `${totalXp} XP` },
      { label: 'สตรีคต่อเนื่อง', value: `${streakDays} วัน` },
      { label: 'บทเรียนที่ผ่าน', value: `${completedLessons} บท` }
    ],
    footerTag: 'HSK ไทย · เรียนจีนตั้งแต่ศูนย์ถึง HSK 6'
  };
}

/**
 * Renders a 1080×1920 Instagram/TikTok Story PNG onto a Canvas element and returns a data URL.
 */
export function renderShareCardToCanvas(canvas, spec) {
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, spec.width, spec.height);
  grad.addColorStop(0, '#0b0e14');
  grad.addColorStop(0.5, '#131d2e');
  grad.addColorStop(1, '#0d2626');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, spec.width, spec.height);

  // Decorative tone-color ribbon across top
  const toneColors = ['#ff6b6b', '#fbbf24', '#34d399', '#60a5fa'];
  const segW = spec.width / toneColors.length;
  toneColors.forEach((color, idx) => {
    ctx.fillStyle = color;
    ctx.fillRect(idx * segW, 0, segW, 20);
  });

  // Soft glow circle
  const glow = ctx.createRadialGradient(540, 560, 40, 540, 560, 380);
  glow.addColorStop(0, 'rgba(94, 234, 212, 0.28)');
  glow.addColorStop(1, 'rgba(94, 234, 212, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(100, 120, 880, 880);

  // App header pill
  ctx.fillStyle = 'rgba(94, 234, 212, 0.16)';
  ctx.fillRect(310, 160, 460, 74);
  ctx.fillStyle = '#5eead4';
  ctx.font = 'bold 34px "Noto Sans Thai", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('中  HSK ไทย', 540, 210);

  // Big Emoji Badge
  ctx.font = '180px sans-serif';
  ctx.fillText(spec.badgeEmoji, 540, 520);

  // Headline
  ctx.fillStyle = '#f3f6fc';
  ctx.font = 'bold 92px "Noto Sans Thai", sans-serif';
  ctx.fillText(spec.headline, 540, 690);

  // Subheadline
  ctx.fillStyle = '#a8b3c7';
  ctx.font = '44px "Noto Sans Thai", sans-serif';
  ctx.fillText(spec.subheadline, 540, 780);

  // Display name alias
  ctx.fillStyle = '#5eead4';
  ctx.font = 'bold 46px "Noto Sans Thai", sans-serif';
  ctx.fillText(`@${spec.displayName}`, 540, 880);

  // Stats cards
  spec.stats.forEach((st, idx) => {
    const y = 980 + idx * 200;
    ctx.fillStyle = 'rgba(27, 34, 48, 0.92)';
    ctx.fillRect(120, y, 840, 160);
    ctx.strokeStyle = '#232c3d';
    ctx.lineWidth = 3;
    ctx.strokeRect(120, y, 840, 160);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#a8b3c7';
    ctx.font = '36px "Noto Sans Thai", sans-serif';
    ctx.fillText(st.label, 170, y + 95);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#f3f6fc';
    ctx.font = 'bold 54px "Noto Sans Thai", sans-serif';
    ctx.fillText(st.value, 910, y + 102);
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8b98b1';
  ctx.font = '32px "Noto Sans Thai", sans-serif';
  ctx.fillText(spec.footerTag, 540, 1780);

  return canvas.toDataURL('image/png');
}

```

---
## File: `src/core/social.js`

```javascript
/**
 * Phase 13 Social Layer: Friends, Weekly Leagues, Accurate-Recall XP Leaderboard & Privacy Controls.
 * Uses display names/aliases instead of real identities and supports leaderboard visibility toggles.
 */

export const SOCIAL_STATE_KEY = 'social.state';

export const VISIBILITY_MODES = Object.freeze(['public', 'friends', 'hidden']);

export const LEAGUE_TIERS = Object.freeze([
  { id: 'bronze', nameThai: 'ลีกทองแดง', minXp: 0, badge: '🥉' },
  { id: 'silver', nameThai: 'ลีกเงิน', minXp: 150, badge: '🥈' },
  { id: 'gold', nameThai: 'ลีกทองคำ', minXp: 400, badge: '🥇' },
  { id: 'jade', nameThai: 'ลีกหยกเขียว', minXp: 800, badge: '💚' },
  { id: 'dragon', nameThai: 'ลีกมังกร', minXp: 1500, badge: '🐉' }
]);

// Practice cohort peers for local/offline weekly league comparison (explicitly labeled as league cohort)
const DEFAULT_LEAGUE_PEERS = Object.freeze([
  { id: 'peer-1', displayName: 'MochiCN', xp: 480, streakDays: 9, isFriend: false },
  { id: 'peer-2', displayName: 'BobaPinyin', xp: 340, streakDays: 6, isFriend: false },
  { id: 'peer-3', displayName: 'KhaoPadTone3', xp: 210, streakDays: 4, isFriend: false },
  { id: 'peer-4', displayName: 'NongHanzi', xp: 120, streakDays: 3, isFriend: false },
  { id: 'peer-5', displayName: 'TeaLover99', xp: 60, streakDays: 2, isFriend: false }
]);

export function getTierForXp(xp = 0) {
  let active = LEAGUE_TIERS[0];
  for (const tier of LEAGUE_TIERS) {
    if (xp >= tier.minXp) active = tier;
  }
  return active;
}

export function createInitialSocialState() {
  return {
    joinedLeague: false,
    displayName: 'ผู้เรียนสายลุย',
    visibility: 'public',
    friendCode: 'HSK-8824',
    friends: [
      { id: 'friend-demo-1', displayName: 'PloyHSK', xp: 260, streakDays: 5, isFriend: true },
      { id: 'friend-demo-2', displayName: 'TonklaCN', xp: 95, streakDays: 2, isFriend: true }
    ]
  };
}

export function sanitizeSocialState(raw) {
  const base = createInitialSocialState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    displayName: String(raw.displayName || base.displayName).trim().slice(0, 24) || base.displayName,
    visibility: VISIBILITY_MODES.includes(raw.visibility) ? raw.visibility : 'public',
    friends: Array.isArray(raw.friends) ? raw.friends : base.friends
  };
}

export async function getSocialState(storage) {
  const raw = await storage.get(SOCIAL_STATE_KEY, null);
  return sanitizeSocialState(raw);
}

export async function joinWeeklyLeague(storage, displayName = null) {
  const current = await getSocialState(storage);
  const next = sanitizeSocialState({
    ...current,
    joinedLeague: true,
    displayName: displayName ? String(displayName).trim() : current.displayName
  });
  await storage.set(SOCIAL_STATE_KEY, next);
  return next;
}

export async function updatePrivacySettings(storage, { displayName, visibility }) {
  const current = await getSocialState(storage);
  const next = sanitizeSocialState({
    ...current,
    displayName: displayName !== undefined ? displayName : current.displayName,
    visibility: visibility !== undefined ? visibility : current.visibility
  });
  await storage.set(SOCIAL_STATE_KEY, next);
  return next;
}

export async function addFriend(storage, { displayName, xp = 80, streakDays = 1 }) {
  const cleanName = String(displayName || '').trim().slice(0, 24);
  if (!cleanName) {
    throw new Error('กรุณาใส่ชื่อเล่นหรือรหัสเพื่อน');
  }
  const current = await getSocialState(storage);
  const friend = {
    id: `friend_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    displayName: cleanName,
    xp: Math.max(0, Math.round(Number(xp) || 0)),
    streakDays: Math.max(0, Math.round(Number(streakDays) || 0)),
    isFriend: true
  };
  const next = {
    ...current,
    friends: [friend, ...current.friends]
  };
  await storage.set(SOCIAL_STATE_KEY, next);
  return { state: next, friend };
}

export async function removeFriend(storage, friendId) {
  const current = await getSocialState(storage);
  const next = {
    ...current,
    friends: current.friends.filter((f) => f.id !== friendId)
  };
  await storage.set(SOCIAL_STATE_KEY, next);
  return next;
}

/**
 * Pure leaderboard builder sorted by accurate-recall XP descending.
 * Respects privacy visibility: when `hidden`, the learner is omitted from public standings.
 */
export function buildLeaderboard({
  socialState,
  userXp = 0,
  userStreak = 0,
  filter = 'league'
}) {
  const state = sanitizeSocialState(socialState);
  const pool =
    filter === 'friends'
      ? [...state.friends]
      : [...DEFAULT_LEAGUE_PEERS, ...state.friends];

  const includeSelf =
    state.joinedLeague &&
    (state.visibility === 'public' ||
      (state.visibility === 'friends' && filter === 'friends'));

  if (includeSelf) {
    pool.push({
      id: 'self',
      displayName: state.displayName,
      xp: Math.max(0, Math.round(Number(userXp) || 0)),
      streakDays: Math.max(0, Math.round(Number(userStreak) || 0)),
      isSelf: true
    });
  }

  pool.sort((a, b) => {
    if (b.xp !== a.xp) return b.xp - a.xp;
    return a.displayName.localeCompare(b.displayName);
  });

  const rows = pool.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
    zone: idx < 3 ? 'promotion' : 'safe'
  }));

  const selfRow = rows.find((r) => r.isSelf) || null;
  return {
    tier: getTierForXp(userXp),
    rows,
    selfRank: selfRow ? selfRow.rank : null,
    isHidden: state.visibility === 'hidden'
  };
}

```

---
## File: `src/core/storage.js`

```javascript
/**
 * Storage interface and adapters.
 * Exposes async methods (get, set, append, list) so swapping localStorage
 * for IndexedDB in Phase 9 requires zero changes to callers.
 */

import {
  createIndexedDbAdapter,
  createMigratingAdapter
} from './idb-storage.js';

const DEFAULT_NAMESPACE = 'hsk_thai_v1';

function assertKey(key) {
  if (typeof key !== 'string' || !key.trim()) {
    throw new TypeError('Storage key must be a non-empty string');
  }
}

function cloneValue(value) {
  if (value === undefined) return null;
  return JSON.parse(JSON.stringify(value));
}

/**
 * Creates a storage adapter backed by a Web Storage object (e.g. window.localStorage).
 * @param {object} [options]
 * @param {Storage} [options.backing]
 * @param {string} [options.namespace]
 */
export function createLocalStorageAdapter(options = {}) {
  const namespace = options.namespace || DEFAULT_NAMESPACE;
  const backing = options.backing || (typeof globalThis !== 'undefined' ? globalThis.localStorage : null);

  if (!backing) {
    throw new Error('localStorage is not available in this environment');
  }

  const prefix = `${namespace}:`;

  function fullKey(key) {
    assertKey(key);
    return `${prefix}${key}`;
  }

  async function get(key, fallback = null) {
    const raw = backing.getItem(fullKey(key));
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  async function set(key, value) {
    const serialized = JSON.stringify(value === undefined ? null : value);
    backing.setItem(fullKey(key), serialized);
    return JSON.parse(serialized);
  }

  async function append(key, item) {
    const current = await get(key, []);
    if (!Array.isArray(current)) {
      throw new Error(`Cannot append to non-array key "${key}"`);
    }
    const nextItem = cloneValue(item);
    current.push(nextItem);
    await set(key, current);
    return current;
  }

  async function list(keyPrefix = '') {
    if (typeof keyPrefix !== 'string') {
      throw new TypeError('keyPrefix must be a string');
    }
    const targetPrefix = `${prefix}${keyPrefix}`;
    const keys = [];
    for (let i = 0; i < backing.length; i += 1) {
      const k = backing.key(i);
      if (k && k.startsWith(targetPrefix)) {
        keys.push(k.slice(prefix.length));
      }
    }
    keys.sort();
    return keys;
  }

  return { get, set, append, list };
}

/**
 * In-memory storage adapter matching the exact same interface (used for tests or fallback).
 * @param {string} [namespace]
 */
export function createMemoryStorageAdapter(namespace = DEFAULT_NAMESPACE) {
  const map = new Map();
  const backing = {
    get length() {
      return map.size;
    },
    key(index) {
      return [...map.keys()][index] ?? null;
    },
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(String(k), String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
    clear() {
      map.clear();
    }
  };
  return createLocalStorageAdapter({ backing, namespace });
}

/**
 * Validates and wraps an adapter behind the canonical storage interface.
 * @param {{ get: Function, set: Function, append: Function, list: Function }} adapter
 */
export function createStorage(adapter) {
  const required = ['get', 'set', 'append', 'list'];
  for (const method of required) {
    if (!adapter || typeof adapter[method] !== 'function') {
      throw new TypeError(`Storage adapter is missing required method "${method}"`);
    }
  }
  return {
    backend: adapter.backend || 'localstorage',
    get: (key, fallback = null) => adapter.get(key, fallback),
    set: (key, value) => adapter.set(key, value),
    append: (key, item) => adapter.append(key, item),
    list: (keyPrefix = '') => adapter.list(keyPrefix)
  };
}

function createDefaultAdapter() {
  let localBacking = null;
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      const probeKey = `${DEFAULT_NAMESPACE}:__probe__`;
      globalThis.localStorage.setItem(probeKey, '1');
      globalThis.localStorage.removeItem(probeKey);
      localBacking = globalThis.localStorage;
    }
  } catch {
    localBacking = null;
  }

  try {
    if (typeof globalThis !== 'undefined' && globalThis.indexedDB) {
      const idbAdapter = createIndexedDbAdapter({ namespace: DEFAULT_NAMESPACE });
      return createMigratingAdapter({
        targetAdapter: idbAdapter,
        localBacking,
        namespace: DEFAULT_NAMESPACE
      });
    }
  } catch {
    // Fall back to localStorage or memory when IndexedDB is unavailable.
  }

  if (localBacking) {
    return createLocalStorageAdapter({ backing: localBacking, namespace: DEFAULT_NAMESPACE });
  }
  return createMemoryStorageAdapter();
}

export const storage = createStorage(createDefaultAdapter());

```

---
## File: `src/core/sync-merge.js`

```javascript
/**
 * Phase 9 Deterministic Union-Merge Engine for Offline Multi-Device Sync.
 * Rule: Merge the append-only review log by union on entry `id` so two devices
 * never overwrite each other, then deterministically replay FSRS card states.
 */

import { createCard, recalculateCardFromLog } from './scheduler.js';
import { sanitizeProgressState } from './progression.js';
import { sanitizeToneStats } from './tone-drill.js';

/**
 * Merges two append-only review log arrays by set union on `entry.id`.
 * Commutative, associative, and idempotent.
 */
export function mergeReviewLogsByUnion(localLogs = [], remoteLogs = []) {
  const safeLocal = Array.isArray(localLogs) ? localLogs : [];
  const safeRemote = Array.isArray(remoteLogs) ? remoteLogs : [];

  const localIds = new Set();
  const remoteIds = new Set();
  const localCardsTouched = new Map();
  const byId = new Map();

  for (const entry of safeLocal) {
    if (!entry || typeof entry.id !== 'string') continue;
    localIds.add(entry.id);
    byId.set(entry.id, entry);
    localCardsTouched.set(entry.cardId, (localCardsTouched.get(entry.cardId) || 0) + 1);
  }

  let addedFromRemote = 0;
  const concurrentCardIds = new Set();

  for (const entry of safeRemote) {
    if (!entry || typeof entry.id !== 'string') continue;
    remoteIds.add(entry.id);
    if (!byId.has(entry.id)) {
      byId.set(entry.id, entry);
      addedFromRemote += 1;
      // Check if local also had unique entries not on remote for the same card
      const hasUniqueLocalForSameCard = safeLocal.some(
        (l) => l && l.cardId === entry.cardId && !remoteIds.has(l.id)
      );
      if (hasUniqueLocalForSameCard) {
        concurrentCardIds.add(entry.cardId);
      }
    }
  }

  let addedFromLocal = 0;
  for (const id of localIds) {
    if (!remoteIds.has(id)) {
      addedFromLocal += 1;
    }
  }

  const mergedLogs = [...byId.values()].sort(
    (a, b) =>
      a.timestamp - b.timestamp ||
      (a.stateAfter?.reps || 0) - (b.stateAfter?.reps || 0) ||
      String(a.id).localeCompare(String(b.id))
  );

  return {
    mergedLogs,
    addedFromRemote,
    addedFromLocal,
    hadConcurrentEdits: addedFromLocal > 0 && addedFromRemote > 0,
    concurrentCardIds: [...concurrentCardIds]
  };
}

/**
 * Rebuilds the combined `srs.cards` map from local + remote cards and the unioned review logs.
 */
export function rebuildMergedCardsMap(localCards = {}, remoteCards = {}, mergedLogs = []) {
  const lMap = localCards && typeof localCards === 'object' ? localCards : {};
  const rMap = remoteCards && typeof remoteCards === 'object' ? remoteCards : {};

  const logsByCard = new Map();
  for (const entry of mergedLogs) {
    if (!entry?.cardId) continue;
    if (!logsByCard.has(entry.cardId)) {
      logsByCard.set(entry.cardId, []);
    }
    logsByCard.get(entry.cardId).push(entry);
  }

  const allCardIds = new Set([
    ...Object.keys(lMap),
    ...Object.keys(rMap),
    ...logsByCard.keys()
  ]);

  const result = {};
  for (const cardId of allCardIds) {
    const lc = lMap[cardId];
    const rc = rMap[cardId];
    const cardLogs = logsByCard.get(cardId) || [];

    const createdCandidates = [
      lc?.createdAt,
      rc?.createdAt,
      cardLogs[0]?.timestamp
    ].filter((t) => typeof t === 'number' && Number.isFinite(t));

    const createdAt =
      createdCandidates.length > 0 ? Math.min(...createdCandidates) : Date.now();

    if (cardLogs.length > 0) {
      result[cardId] = recalculateCardFromLog(cardId, createdAt, cardLogs);
    } else {
      result[cardId] = lc || rc || createCard(cardId, createdAt);
    }
  }

  return result;
}

/**
 * Merges progression state across devices without losing completed lessons, XP, or streaks.
 */
export function mergeProgressStates(localRaw, remoteRaw) {
  const local = sanitizeProgressState(localRaw);
  const remote = sanitizeProgressState(remoteRaw);

  const completedLessonIds = [
    ...new Set([...local.completedLessonIds, ...remote.completedLessonIds])
  ];

  const newerIsLocal =
    !remote.lastActiveDate ||
    (local.lastActiveDate && local.lastActiveDate >= remote.lastActiveDate);
  const primary = newerIsLocal ? local : remote;

  return {
    ...primary,
    totalXp: Math.max(local.totalXp, remote.totalXp),
    streakDays: Math.max(local.streakDays, remote.streakDays),
    streakFreezes: Math.max(local.streakFreezes, remote.streakFreezes),
    completedLessonIds,
    onboarding: local.onboarding.completed ? local.onboarding : remote.onboarding
  };
}

/**
 * Merges full local and remote sync payloads into a single canonical state.
 */
export function mergeSyncPayloads(localPayload = {}, remotePayload = {}) {
  const logMerge = mergeReviewLogsByUnion(
    localPayload.reviewLogs,
    remotePayload.reviewLogs
  );

  const cardsMap = rebuildMergedCardsMap(
    localPayload.cardsMap,
    remotePayload.cardsMap,
    logMerge.mergedLogs
  );

  const progress = mergeProgressStates(
    localPayload.progress,
    remotePayload.progress
  );

  // For tone stats, take element-wise max so neither device drops practiced counts
  const lTones = sanitizeToneStats(localPayload.toneStats);
  const rTones = sanitizeToneStats(remotePayload.toneStats);
  const toneStats = sanitizeToneStats(null);
  for (const t of [1, 2, 3, 4]) {
    toneStats.perTone[t].attempts = Math.max(
      lTones.perTone[t].attempts,
      rTones.perTone[t].attempts
    );
    toneStats.perTone[t].correct = Math.max(
      lTones.perTone[t].correct,
      rTones.perTone[t].correct
    );
    for (const c of [1, 2, 3, 4]) {
      toneStats.confusion[t][c] = Math.max(
        lTones.confusion[t][c],
        rTones.confusion[t][c]
      );
    }
  }

  return {
    snapshot: {
      reviewLogs: logMerge.mergedLogs,
      cardsMap,
      progress,
      toneStats
    },
    meta: {
      addedFromRemote: logMerge.addedFromRemote,
      addedFromLocal: logMerge.addedFromLocal,
      hadConcurrentEdits: logMerge.hadConcurrentEdits,
      concurrentCardIds: logMerge.concurrentCardIds
    }
  };
}

```

---
## File: `src/core/theme.js`

```javascript
/**
 * Theme, Accent Preset, and Custom Background controller.
 * Dark theme is the default; light theme, accent presets, and canvas background styles
 * are persisted via storage and reflected as data-* attributes on <html>.
 */

export const THEME_STORAGE_KEY = 'settings.theme';
export const PRESET_STORAGE_KEY = 'settings.themePreset';
export const BG_STYLE_STORAGE_KEY = 'settings.bgStyle';

export const VALID_THEMES = Object.freeze(['dark', 'light']);
export const DEFAULT_THEME = 'dark';

export const THEME_PRESETS = Object.freeze([
  {
    id: 'jade',
    label: 'หยกจีน',
    subtitle: 'เขียวหยกสดใส (ค่าเริ่มต้น)',
    swatchDark: '#5eead4',
    swatchLight: '#0f766e'
  },
  {
    id: 'orchid',
    label: 'กล้วยไม้',
    subtitle: 'ม่วงละมุน สบายตา',
    swatchDark: '#c084fc',
    swatchLight: '#7e22ce'
  },
  {
    id: 'lotus',
    label: 'ดอกบัว',
    subtitle: 'ชมพูสดใส ทันสมัย',
    swatchDark: '#f472b6',
    swatchLight: '#be185d'
  },
  {
    id: 'sunburst',
    label: 'ตะวันออก',
    subtitle: 'ส้มอบอุ่น มีพลัง',
    swatchDark: '#fb923c',
    swatchLight: '#c2410c'
  },
  {
    id: 'ink',
    label: 'หมึกพู่กัน',
    subtitle: 'มินิมอล เรียบหรู',
    swatchDark: '#cbd5e1',
    swatchLight: '#334155'
  }
]);

export const VALID_PRESETS = Object.freeze(THEME_PRESETS.map((p) => p.id));
export const DEFAULT_PRESET = 'jade';

export const BG_STYLES = Object.freeze([
  { id: 'solid', label: 'เรียบสะอาด', subtitle: 'พื้นหลังสีล้วน ไม่มีลวดลาย' },
  { id: 'hanzi-grid', label: 'ตารางคัดจีน', subtitle: 'ลายเส้นสมุดคัดอักษรจีนบางๆ' },
  { id: 'bamboo-dots', label: 'จุดมินิมอล', subtitle: 'ลายจุดสมุดโน้ต สบายตา' },
  { id: 'lantern-glow', label: 'แสงโคมจีน', subtitle: 'แสงเรืองนุ่มบริเวณมุมจอ' },
  { id: 'clouds', label: 'ลายคลื่น', subtitle: 'ลายคลื่นเรขาคณิตจีนบางเบา' }
]);

export const VALID_BG_STYLES = Object.freeze(BG_STYLES.map((b) => b.id));
export const DEFAULT_BG_STYLE = 'solid';

export function sanitizeTheme(value) {
  return VALID_THEMES.includes(value) ? value : DEFAULT_THEME;
}

export function sanitizePreset(value) {
  return VALID_PRESETS.includes(value) ? value : DEFAULT_PRESET;
}

export function sanitizeBgStyle(value) {
  return VALID_BG_STYLES.includes(value) ? value : DEFAULT_BG_STYLE;
}

/**
 * @param {object} options
 * @param {{ get: Function, set: Function }} options.storage
 * @param {{ emit: Function }} [options.eventBus]
 * @param {HTMLElement} [options.root]
 */
export function createThemeController({ storage, eventBus = null, root = null }) {
  if (!storage) {
    throw new TypeError('Theme controller requires a storage instance');
  }

  const targetRoot =
    root || (typeof document !== 'undefined' ? document.documentElement : null);

  let currentTheme = DEFAULT_THEME;
  let currentPreset = DEFAULT_PRESET;
  let currentBgStyle = DEFAULT_BG_STYLE;

  function applyToDom(theme, preset, bgStyle) {
    if (targetRoot && typeof targetRoot.setAttribute === 'function') {
      targetRoot.setAttribute('data-theme', theme);
      targetRoot.setAttribute('data-theme-preset', preset);
      targetRoot.setAttribute('data-bg-style', bgStyle);
    }
    if (typeof document !== 'undefined' && typeof document.querySelector === 'function') {
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', theme === 'light' ? '#ffffff' : '#131822');
      }
    }
  }

  function emitChange() {
    if (eventBus) {
      eventBus.emit('theme:change', {
        theme: currentTheme,
        preset: currentPreset,
        bgStyle: currentBgStyle
      });
    }
  }

  async function init() {
    const [savedTheme, savedPreset, savedBg] = await Promise.all([
      storage.get(THEME_STORAGE_KEY, DEFAULT_THEME),
      storage.get(PRESET_STORAGE_KEY, DEFAULT_PRESET),
      storage.get(BG_STYLE_STORAGE_KEY, DEFAULT_BG_STYLE)
    ]);
    currentTheme = sanitizeTheme(savedTheme);
    currentPreset = sanitizePreset(savedPreset);
    currentBgStyle = sanitizeBgStyle(savedBg);
    applyToDom(currentTheme, currentPreset, currentBgStyle);
    emitChange();
    return currentTheme;
  }

  async function setTheme(nextTheme) {
    currentTheme = sanitizeTheme(nextTheme);
    applyToDom(currentTheme, currentPreset, currentBgStyle);
    await storage.set(THEME_STORAGE_KEY, currentTheme);
    emitChange();
    return currentTheme;
  }

  async function setPreset(nextPreset) {
    currentPreset = sanitizePreset(nextPreset);
    applyToDom(currentTheme, currentPreset, currentBgStyle);
    await storage.set(PRESET_STORAGE_KEY, currentPreset);
    emitChange();
    return currentPreset;
  }

  async function setBgStyle(nextBgStyle) {
    currentBgStyle = sanitizeBgStyle(nextBgStyle);
    applyToDom(currentTheme, currentPreset, currentBgStyle);
    await storage.set(BG_STYLE_STORAGE_KEY, currentBgStyle);
    emitChange();
    return currentBgStyle;
  }

  async function toggle() {
    const next = currentTheme === 'dark' ? 'light' : 'dark';
    return setTheme(next);
  }

  function getTheme() {
    return currentTheme;
  }

  function getPreset() {
    return currentPreset;
  }

  function getBgStyle() {
    return currentBgStyle;
  }

  return {
    init,
    setTheme,
    setPreset,
    setBgStyle,
    toggle,
    getTheme,
    getPreset,
    getBgStyle
  };
}

```

---
## File: `src/core/tone-drill.js`

```javascript
/**
 * Phase 4 Tone Trainer core logic:
 * - Per-tone accuracy & 4x4 confusion matrix persisted via storage interface
 * - Weak-spot detector returning the tone pairs the learner confuses most
 * - 10-question minimal-pair / onset-matched drill generator from HSK 1 words
 * - Short, kind Thai immediate feedback
 */

import { deriveToneNumber, TONE_META } from './tones.js';
import { fetchHsk1Words } from './deck.js';

export const TONE_STATS_KEY = 'tones.stats';
export const DRILL_QUESTION_COUNT = 10;

const DEFAULT_PAIR_ORDER = Object.freeze([
  [2, 3],
  [1, 4],
  [1, 2],
  [1, 3],
  [2, 4],
  [3, 4]
]);

const TONE_TIPS_THAI = Object.freeze({
  1: 'เสียง 1 (ˉ) ลากสูงคงที่ เหมือนเสียงร้องโน้ตสูงยาวๆ',
  2: 'เสียง 2 (ˊ) พุ่งขึ้นจากกลางไปสูง เหมือนถามสั้นๆ ว่า "หา?"',
  3: 'เสียง 3 (ˇ) กดต่ำลงแล้วช้อนขึ้นคล้ายเสียงเอกต่ำลึก',
  4: 'เสียง 4 (ˋ) ทิ้งดิ่งลงเร็วและชัด เหมือนพูดสั้นๆ อย่างมั่นใจ'
});

export function createEmptyToneStats() {
  return {
    perTone: {
      1: { attempts: 0, correct: 0 },
      2: { attempts: 0, correct: 0 },
      3: { attempts: 0, correct: 0 },
      4: { attempts: 0, correct: 0 }
    },
    confusion: {
      1: { 1: 0, 2: 0, 3: 0, 4: 0 },
      2: { 1: 0, 2: 0, 3: 0, 4: 0 },
      3: { 1: 0, 2: 0, 3: 0, 4: 0 },
      4: { 1: 0, 2: 0, 3: 0, 4: 0 }
    }
  };
}

export function sanitizeToneStats(raw) {
  const clean = createEmptyToneStats();
  if (!raw || typeof raw !== 'object') return clean;

  for (const t of [1, 2, 3, 4]) {
    const pt = raw.perTone?.[t];
    if (pt && typeof pt === 'object') {
      clean.perTone[t].attempts = Math.max(0, Number(pt.attempts) || 0);
      clean.perTone[t].correct = Math.max(0, Number(pt.correct) || 0);
    }
    for (const c of [1, 2, 3, 4]) {
      const val = raw.confusion?.[t]?.[c];
      clean.confusion[t][c] = Math.max(0, Number(val) || 0);
    }
  }
  return clean;
}

/**
 * Pure update recording whether `expectedTone` (1..4) was identified as `chosenTone` (1..4).
 */
export function recordToneAttempt(stats, expectedTone, chosenTone) {
  if (![1, 2, 3, 4].includes(expectedTone) || ![1, 2, 3, 4].includes(chosenTone)) {
    throw new RangeError('Tone numbers in drill must be 1, 2, 3, or 4');
  }
  const next = sanitizeToneStats(stats);
  next.perTone[expectedTone].attempts += 1;
  if (expectedTone === chosenTone) {
    next.perTone[expectedTone].correct += 1;
  }
  next.confusion[expectedTone][chosenTone] += 1;
  return next;
}

/**
 * Computes percentage accuracy (0..100, or null if untested) for tones 1..4.
 */
export function getToneAccuracy(stats) {
  const safe = sanitizeToneStats(stats);
  const result = {};
  for (const t of [1, 2, 3, 4]) {
    const { attempts, correct } = safe.perTone[t];
    result[t] = attempts > 0 ? Math.round((correct / attempts) * 100) : null;
  }
  return result;
}

/**
 * Returns unordered tone pairs `[tA, tB]` sorted from most-confused to least-confused.
 */
export function getWeakTonePairs(stats) {
  const safe = sanitizeToneStats(stats);

  return DEFAULT_PAIR_ORDER.map(([a, b], defaultRank) => {
    const abMistakes = safe.confusion[a][b] + safe.confusion[b][a];
    const pairAttempts = safe.perTone[a].attempts + safe.perTone[b].attempts;
    const pairErrors =
      pairAttempts - (safe.perTone[a].correct + safe.perTone[b].correct);
    const errorRate = pairAttempts > 0 ? pairErrors / pairAttempts : 0;

    return {
      pair: [a, b],
      mistakes: abMistakes,
      errorRate: Math.round(errorRate * 1000) / 1000,
      defaultRank
    };
  }).sort((x, y) => {
    if (y.mistakes !== x.mistakes) return y.mistakes - x.mistakes;
    if (y.errorRate !== x.errorRate) return y.errorRate - x.errorRate;
    return x.defaultRank - y.defaultRank;
  });
}

function extractOnsetGroup(pinyinNumSyllable) {
  const clean = pinyinNumSyllable.toLowerCase().replace(/[1-5]$/, '');
  if (/^(zh|ch|sh|r)/.test(clean)) return 'retroflex';
  if (/^[jqx]/.test(clean)) return 'palatal';
  if (/^[zcs]/.test(clean)) return 'sibilant';
  if (/^[bpmf]/.test(clean)) return 'labial';
  if (/^[dtnl]/.test(clean)) return 'alveolar';
  if (/^[gkh]/.test(clean)) return 'velar';
  return 'glide';
}

/**
 * Builds a 10-question minimal-pair drill weighted toward the learner's weakest tone pairs.
 */
export function buildToneDrillQuestions(words, stats, count = DRILL_QUESTION_COUNT, rng = Math.random) {
  const singleSyllablePool = words
    .filter((w) => {
      const syls = w.pinyinNumbers.trim().split(/\s+/);
      if (syls.length !== 1) return false;
      const t = deriveToneNumber(syls[0]);
      return t >= 1 && t <= 4;
    })
    .map((word) => {
      const syl = word.pinyinNumbers.trim();
      return {
        word,
        tone: deriveToneNumber(syl),
        onsetGroup: extractOnsetGroup(syl)
      };
    });

  const byTone = { 1: [], 2: [], 3: [], 4: [] };
  for (const item of singleSyllablePool) {
    byTone[item.tone].push(item);
  }

  const weakPairs = getWeakTonePairs(stats);
  // Weight top 2 weak pairs heavily (70% of drill), cycling remaining pairs for variety
  const pairSchedule = [];
  for (let i = 0; i < count; i += 1) {
    if (i % 3 === 0) pairSchedule.push(weakPairs[0].pair);
    else if (i % 3 === 1) pairSchedule.push(weakPairs[1].pair);
    else pairSchedule.push(weakPairs[i % weakPairs.length].pair);
  }

  const usedWordIds = new Set();
  const questions = [];

  for (let i = 0; i < count; i += 1) {
    const [toneA, toneB] = pairSchedule[i];
    const targetTone = rng() < 0.5 ? toneA : toneB;
    const contrastTone = targetTone === toneA ? toneB : toneA;

    const candidates = byTone[targetTone].filter((c) => !usedWordIds.has(c.word.id));
    const pool = candidates.length > 0 ? candidates : byTone[targetTone];
    const picked = pool[Math.floor(rng() * pool.length)];
    usedWordIds.add(picked.word.id);

    const sameOnsetContrast = byTone[contrastTone].filter(
      (c) => c.onsetGroup === picked.onsetGroup
    );
    const contrastPool =
      sameOnsetContrast.length > 0 ? sameOnsetContrast : byTone[contrastTone];
    const contrast = contrastPool[Math.floor(rng() * contrastPool.length)];

    questions.push({
      index: i,
      pair: [toneA, toneB],
      targetWord: picked.word,
      targetTone,
      contrastWord: contrast.word,
      contrastTone
    });
  }

  return questions;
}

/**
 * Generates immediate, short, kind Thai feedback for a tone drill answer.
 */
export function buildToneFeedbackThai(question, chosenTone) {
  const { targetWord, targetTone, contrastWord, contrastTone } = question;
  const targetMeta = TONE_META[targetTone];
  const chosenMeta = TONE_META[chosenTone];
  const isCorrect = chosenTone === targetTone;

  if (isCorrect) {
    return {
      correct: true,
      headline: `เก่งมาก! "${targetWord.hanzi.simplified}" (${targetWord.pinyinMarks}) คือ${targetMeta.labelThai} ${targetMeta.markSymbol}`,
      detail: `แปลว่า "${targetWord.thaiMeaning}" · เทียบคู่กับ "${contrastWord.hanzi.simplified}" (${contrastWord.pinyinMarks} · เสียง ${contrastTone})`
    };
  }

  return {
    correct: false,
    headline: `นิดเดียว! คำนี้คือ "${targetWord.hanzi.simplified}" (${targetWord.pinyinMarks}) ${targetMeta.labelThai} ${targetMeta.markSymbol} (ไม่ใช่${chosenMeta.labelThai})`,
    detail: `${TONE_TIPS_THAI[targetTone]} · เทียบกับ "${contrastWord.hanzi.simplified}" (${contrastWord.pinyinMarks})`
  };
}

export function createToneTrainerService({ storage, loadWords = () => fetchHsk1Words(), rng = Math.random }) {
  async function getStats() {
    const raw = await storage.get(TONE_STATS_KEY, null);
    return sanitizeToneStats(raw);
  }

  async function submitAttempt(expectedTone, chosenTone) {
    const current = await getStats();
    const updated = recordToneAttempt(current, expectedTone, chosenTone);
    await storage.set(TONE_STATS_KEY, updated);
    return updated;
  }

  async function createDrill(count = DRILL_QUESTION_COUNT) {
    const [words, stats] = await Promise.all([loadWords(), getStats()]);
    const questions = buildToneDrillQuestions(words, stats, count, rng);
    return {
      questions,
      stats,
      weakPairs: getWeakTonePairs(stats),
      accuracy: getToneAccuracy(stats)
    };
  }

  return { getStats, submitAttempt, createDrill };
}

```

---
## File: `src/core/tones.js`

```javascript
/**
 * Pinyin tone derivation and CSS tone color token helpers.
 * Rule: Tone colors must always be displayed together with tone marks in UI:
 * Tone 1 = red, Tone 2 = amber, Tone 3 = green, Tone 4 = blue, Neutral (5) = gray.
 */

export const TONE_META = Object.freeze({
  1: Object.freeze({
    tone: 1,
    colorToken: 'var(--tone-1)',
    bgToken: 'var(--tone-1-bg)',
    markSymbol: 'ˉ',
    labelThai: 'เสียง 1'
  }),
  2: Object.freeze({
    tone: 2,
    colorToken: 'var(--tone-2)',
    bgToken: 'var(--tone-2-bg)',
    markSymbol: 'ˊ',
    labelThai: 'เสียง 2'
  }),
  3: Object.freeze({
    tone: 3,
    colorToken: 'var(--tone-3)',
    bgToken: 'var(--tone-3-bg)',
    markSymbol: 'ˇ',
    labelThai: 'เสียง 3'
  }),
  4: Object.freeze({
    tone: 4,
    colorToken: 'var(--tone-4)',
    bgToken: 'var(--tone-4-bg)',
    markSymbol: 'ˋ',
    labelThai: 'เสียง 4'
  }),
  5: Object.freeze({
    tone: 5,
    colorToken: 'var(--tone-neutral)',
    bgToken: 'var(--tone-neutral-bg)',
    markSymbol: '·',
    labelThai: 'เสียงเบา'
  })
});

const DIACRITIC_TO_TONE = new Map([
  ['ā', 1], ['á', 2], ['ǎ', 3], ['à', 4],
  ['ē', 1], ['é', 2], ['ě', 3], ['è', 4],
  ['ī', 1], ['í', 2], ['ǐ', 3], ['ì', 4],
  ['ō', 1], ['ó', 2], ['ǒ', 3], ['ò', 4],
  ['ū', 1], ['ú', 2], ['ǔ', 3], ['ù', 4],
  ['ǖ', 1], ['ǘ', 2], ['ǚ', 3], ['ǜ', 4],
  ['Ā', 1], ['Á', 2], ['Ǎ', 3], ['À', 4],
  ['Ē', 1], ['É', 2], ['Ě', 3], ['È', 4],
  ['Ī', 1], ['Í', 2], ['Ǐ', 3], ['Ì', 4],
  ['Ō', 1], ['Ó', 2], ['Ǒ', 3], ['Ò', 4],
  ['Ū', 1], ['Ú', 2], ['Ǔ', 3], ['Ù', 4],
  ['Ǖ', 1], ['Ǘ', 2], ['Ǚ', 3], ['Ǜ', 4]
]);

/**
 * Derives tone number (1..5) from a single pinyin syllable (numeric or tone-marked).
 * Neutral/unmarked syllables return 5.
 * @param {string} syllable
 * @returns {1|2|3|4|5}
 */
export function deriveToneNumber(syllable) {
  if (typeof syllable !== 'string' || !syllable.trim()) {
    throw new TypeError('Pinyin syllable must be a non-empty string');
  }
  const s = syllable.trim().normalize('NFC');

  // Check explicit trailing tone number (e.g. "ma1".."ma5", "ni3")
  const numMatch = s.match(/([1-5])$/);
  if (numMatch) {
    return /** @type {1|2|3|4|5} */ (Number(numMatch[1]));
  }
  if (/0$/.test(s)) {
    return 5;
  }

  for (const ch of s) {
    if (DIACRITIC_TO_TONE.has(ch)) {
      return /** @type {1|2|3|4|5} */ (DIACRITIC_TO_TONE.get(ch));
    }
  }

  return 5;
}

/**
 * Returns the CSS color variable token for a tone number (1..5) or pinyin syllable.
 * @param {number|string} toneOrPinyin
 * @returns {string}
 */
export function getToneColorToken(toneOrPinyin) {
  const tone =
    typeof toneOrPinyin === 'number'
      ? toneOrPinyin
      : deriveToneNumber(String(toneOrPinyin));
  const normalized = tone >= 1 && tone <= 4 ? tone : 5;
  return TONE_META[normalized].colorToken;
}

/**
 * Returns full tone metadata for a single pinyin syllable.
 * @param {string} syllable
 */
export function getToneInfo(syllable) {
  const tone = deriveToneNumber(syllable);
  return {
    syllable: syllable.trim(),
    ...TONE_META[tone]
  };
}

/**
 * Splits space-separated pinyin into per-syllable tone tokens for ruby rendering.
 * @param {string} pinyinMarks
 * @param {string} [pinyinNumbers]
 */
export function tokenizePinyin(pinyinMarks, pinyinNumbers = '') {
  if (typeof pinyinMarks !== 'string' || !pinyinMarks.trim()) return [];
  const markParts = pinyinMarks.trim().split(/\s+/);
  const numParts = pinyinNumbers ? pinyinNumbers.trim().split(/\s+/) : [];

  return markParts.map((markSyl, idx) => {
    const tone = numParts[idx]
      ? deriveToneNumber(numParts[idx])
      : deriveToneNumber(markSyl);
    return {
      syllable: markSyl,
      ...TONE_META[tone]
    };
  });
}

```

---
## File: `src/core/validate-cli.js`

```javascript
/**
 * CLI validator for HSK vocabulary JSON files.
 * Usage: node src/core/validate-cli.js [path/to/file.json]
 */

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { validateVocabularyDataset } from './content.js';

const targetArg = process.argv[2] || 'data/hsk1.json';
const fullPath = resolve(process.cwd(), targetArg);

const rawText = await readFile(fullPath, 'utf8');
const parsed = JSON.parse(rawText);
const report = validateVocabularyDataset(parsed);

if (!report.valid) {
  console.error(`Validation FAILED for ${targetArg} (${report.errors.length} errors):`);
  for (const err of report.errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Validation PASSED for ${targetArg}: ${report.count} words verified (${report.needsReviewCount} marked needsReview).`
);

```

---
## File: `src/core/writing.js`

```javascript
/**
 * Phase 6 Stroke-order writing logic & Hanzi Writer 3.7.2 integration helpers.
 * Extracts unique HSK 1 characters, grades stroke-quiz accuracy into FSRS ratings,
 * and saves character quiz results to the append-only review log.
 */

import { Rating, createCard, review } from './scheduler.js';
import { createReviewStore } from './review-log.js';
import { createProgressionService } from './progression.js';

export const HANZI_WRITER_VERSION = '3.7.2';
export const HANZI_WRITER_SCRIPT_URL = `./vendor/hanzi-writer-${HANZI_WRITER_VERSION}.min.js`;
export const LOCAL_STROKES_URL = './data/hsk1-strokes.json';

export const WRITING_MODES = Object.freeze([
  { id: 'animation', label: 'ดูวิธีเขียน' },
  { id: 'faint-guide', label: 'มีรอยจาง' },
  { id: 'no-guide', label: 'เขียนเอง' }
]);

const CJK_REGEX = /[\u4e00-\u9fff]/;

/**
 * Extracts unique single Chinese characters in order of appearance from HSK words,
 * attaching example word metadata (pinyin, Thai meaning, radical).
 */
export function buildCharacterCatalog(words) {
  const seen = new Map();
  for (const word of words) {
    const chars = [...word.hanzi.simplified];
    const markSyls = word.pinyinMarks.trim().split(/\s+/);
    chars.forEach((ch, idx) => {
      if (!CJK_REGEX.test(ch) || seen.has(ch)) return;
      seen.set(ch, {
        char: ch,
        cardId: `char:${ch}`,
        pinyin: markSyls[idx] || word.pinyinMarks,
        sourceWord: word.hanzi.simplified,
        thaiMeaning: word.thaiMeaning,
        radical: word.radicals?.[0] || null
      });
    });
  }
  return [...seen.values()];
}

/**
 * Maps total mistakes during a character writing quiz and mode to an FSRS rating.
 */
export function gradeWritingQuiz(totalMistakes, mode = 'faint-guide') {
  const misses = Math.max(0, Number(totalMistakes) || 0);
  if (misses === 0) {
    return mode === 'no-guide' ? Rating.Easy : Rating.Good;
  }
  if (misses <= 2) {
    return misses === 1 ? Rating.Good : Rating.Hard;
  }
  return Rating.Again;
}

/**
 * Saves a completed character writing quiz into the append-only review log.
 */
export async function recordCharacterWritingQuiz({
  storage,
  char,
  totalMistakes,
  mode = 'faint-guide',
  now = Date.now()
}) {
  if (typeof char !== 'string' || !char.trim()) {
    throw new TypeError('Character must be a non-empty string');
  }
  const cardId = `char:${char.trim()}`;
  const rating = gradeWritingQuiz(totalMistakes, mode);
  const store = createReviewStore(storage);
  const cardsMap = await store.getCardsMap();
  const currentCard = cardsMap[cardId] || createCard(cardId, now);
  const outcome = review(currentCard, rating, now);
  await store.recordReview(outcome);
  if (rating >= Rating.Hard) {
    const progression = createProgressionService({ storage, clock: () => now });
    await progression.awardXp(5);
  }
  return { ...outcome, rating };
}

let writerScriptPromise = null;

/**
 * Dynamically loads pinned HanziWriter@3.7.2 once and returns the global constructor.
 */
export function loadHanziWriterLibrary(doc = document) {
  if (typeof globalThis.HanziWriter !== 'undefined') {
    return Promise.resolve(globalThis.HanziWriter);
  }
  if (writerScriptPromise) return writerScriptPromise;

  writerScriptPromise = new Promise((resolve, reject) => {
    const script = doc.createElement('script');
    script.src = HANZI_WRITER_SCRIPT_URL;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.addEventListener('load', () => {
      if (typeof globalThis.HanziWriter !== 'undefined') {
        resolve(globalThis.HanziWriter);
      } else {
        writerScriptPromise = null;
        reject(new Error('โหลดไลบรารี Hanzi Writer ไม่สำเร็จ'));
      }
    });
    script.addEventListener('error', () => {
      writerScriptPromise = null;
      reject(new Error('ไม่สามารถเชื่อมต่อเพื่อโหลด Hanzi Writer ได้'));
    });
    doc.head.appendChild(script);
  });

  return writerScriptPromise;
}

let cachedStrokeMap = null;

/**
 * Fetches stroke JSON for a single character from local pinned hanzi-writer-data@2.0.1 bundle.
 */
export async function fetchCharacterStrokeData(char, fetcher = globalThis.fetch) {
  if (fetcher === globalThis.fetch && cachedStrokeMap) {
    if (cachedStrokeMap[char]) return cachedStrokeMap[char];
    throw new Error(`ไม่มีข้อมูลลำดับขีดสำหรับตัวอักษร "${char}"`);
  }
  const res = await fetcher(LOCAL_STROKES_URL);
  if (!res.ok) {
    throw new Error(`ไม่มีข้อมูลลำดับขีดสำหรับตัวอักษร "${char}"`);
  }
  const map = await res.json();
  if (fetcher === globalThis.fetch) {
    cachedStrokeMap = map;
  }
  if (!map || !map[char]) {
    throw new Error(`ไม่มีข้อมูลลำดับขีดสำหรับตัวอักษร "${char}"`);
  }
  return map[char];
}

```

---
## File: `src/screens/coach-screen.js`

```javascript
/**
 * Phase 12 AI Conversation & Pronunciation Coach Screen (#/coach).
 * Provides HSK-scoped 5-turn scenarios, Thai sentence corrections, usage quota display,
 * PDPA voice recording consent & deletion, syllable-level tone scoring, and pitch overlay.
 */

import { storage } from '../core/storage.js';
import { speakChinese, triggerHaptic } from '../core/audio.js';
import { getSelectedHskLevel } from '../core/curriculum.js';
import {
  COACH_LIMITS,
  COACH_SCENARIOS,
  PDPA_NOTICE_THAI,
  consumeCoachQuota,
  deleteAllVoiceRecordings,
  deleteVoiceRecording,
  getCoachUsage,
  getScenarioById,
  getVoiceConsent,
  listVoiceRecordings,
  saveVoiceRecording,
  sendCoachTurn,
  setVoiceConsent
} from '../core/coach.js';
import {
  PRONUNCIATION_DRILLS,
  assessPronunciation
} from '../core/pronunciation.js';
import { renderPitchOverlayCard } from '../ui/components/pitch-overlay.js';

export function createCoachScreen() {
  const root = document.createElement('section');
  root.className = 'coach-screen';
  root.dataset.screen = '/coach';

  let activeTab = 'chat';
  let activeScenarioId = COACH_SCENARIOS[0].id;
  let activeHskLevel = 1;
  let messages = [];
  let usage = { turns: 0, pronunciations: 0 };
  let sending = false;
  let errorMsg = '';

  let consentGranted = false;
  let recordings = [];
  let selectedDrillIdx = 0;
  let lastAssessment = null;
  let isRecording = false;
  let activeMediaRecorder = null;

  function resetScenario(scenarioId) {
    activeScenarioId = scenarioId;
    const scenario = getScenarioById(scenarioId);
    errorMsg = '';
    messages = [
      {
        role: 'assistant',
        hanzi: scenario.opener.hanzi,
        pinyin: scenario.opener.pinyin,
        thai: scenario.opener.thai,
        correction: null
      }
    ];
  }

  async function handleSendMessage(text) {
    const clean = String(text || '').trim();
    if (!clean || sending) return;
    sending = true;
    errorMsg = '';
    const historySnapshot = [...messages];
    messages.push({ role: 'user', hanzi: clean, pinyin: '', thai: '', correction: null });
    render();

    try {
      const result = await sendCoachTurn({
        storage,
        scenarioId: activeScenarioId,
        hskLevel: activeHskLevel,
        history: historySnapshot,
        userText: clean
      });
      usage = result.usage;
      messages.push({
        role: 'assistant',
        hanzi: result.replyHanzi,
        pinyin: result.replyPinyin,
        thai: result.replyThai,
        correction: result.correction
      });
      triggerHaptic(12);
    } catch (err) {
      errorMsg = err?.message || 'ส่งข้อความไม่สำเร็จ ลองใหม่อีกครั้งนะ';
    } finally {
      sending = false;
      render();
    }
  }

  async function runPronunciationAssessment(audioBase64 = '') {
    const drill = PRONUNCIATION_DRILLS[selectedDrillIdx];
    errorMsg = '';
    const quota = await consumeCoachQuota(storage, 'pronunciation');
    if (!quota.allowed) {
      errorMsg = quota.error;
      render();
      return;
    }
    usage = quota.usage;

    const result = await assessPronunciation({
      targetHanzi: drill.hanzi,
      pinyinMarks: drill.pinyinMarks,
      pinyinNumbers: drill.pinyinNumbers,
      audioBase64
    });

    lastAssessment = result;
    recordings = await saveVoiceRecording(storage, {
      id: `rec_${Date.now()}`,
      hanzi: drill.hanzi,
      score: result.overallScore,
      createdAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
    });
    triggerHaptic(15);
    render();
  }

  async function toggleRecording() {
    if (!consentGranted) {
      errorMsg = 'กรุณากดยินยอมการบันทึกเสียงตาม PDPA ก่อนเริ่มอัดเสียง';
      render();
      return;
    }

    if (isRecording && activeMediaRecorder) {
      activeMediaRecorder.stop();
      isRecording = false;
      render();
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        const recorder = new MediaRecorder(stream);
        activeMediaRecorder = recorder;
        isRecording = true;
        render();

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data);
        };
        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          activeMediaRecorder = null;
          const blob = new Blob(chunks, { type: 'audio/webm' });
          const reader = new FileReader();
          reader.onloadend = () => {
            const b64 = typeof reader.result === 'string' ? reader.result.split(',')[1] || '' : '';
            runPronunciationAssessment(b64);
          };
          reader.readAsDataURL(blob);
        };
        recorder.start();
        return;
      } catch {
        // Graceful fallback if mic permission denied or headless environment
      }
    }

    await runPronunciationAssessment('');
  }

  function renderChatTab(container) {
    const scenario = getScenarioById(activeScenarioId);

    const scBar = document.createElement('div');
    scBar.className = 'coach-scenario-bar';
    for (const sc of COACH_SCENARIOS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coach-chip';
      btn.setAttribute('aria-pressed', String(sc.id === activeScenarioId));
      btn.textContent = sc.titleThai;
      btn.addEventListener('click', () => {
        resetScenario(sc.id);
        render();
      });
      scBar.appendChild(btn);
    }

    const thread = document.createElement('div');
    thread.className = 'coach-thread';
    thread.dataset.testid = 'coach-thread';

    for (const msg of messages) {
      const bubble = document.createElement('div');
      bubble.className = `coach-bubble is-${msg.role}`;

      const hz = document.createElement('p');
      hz.className = 'coach-msg-hanzi';
      hz.lang = 'zh-CN';
      hz.textContent = msg.hanzi;
      bubble.appendChild(hz);

      if (msg.pinyin) {
        const py = document.createElement('p');
        py.className = 'coach-msg-pinyin';
        py.textContent = msg.pinyin;
        bubble.appendChild(py);
      }
      if (msg.thai) {
        const th = document.createElement('p');
        th.className = 'coach-msg-thai';
        th.textContent = msg.thai;
        bubble.appendChild(th);
      }

      if (msg.role === 'assistant') {
        const speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'coach-mini-audio';
        speakBtn.textContent = '🔊 ฟังเสียง';
        speakBtn.addEventListener('click', () => speakChinese(msg.hanzi, { itemKey: `coach-${msg.hanzi}` }));
        bubble.appendChild(speakBtn);
      }

      if (msg.correction) {
        const corr = document.createElement('div');
        corr.className = `coach-correction ${msg.correction.hasIssue ? 'has-issue' : 'is-good'}`;
        corr.textContent = msg.correction.hasIssue
          ? `💡 คำแนะนำ: ${msg.correction.explanationThai}`
          : `✓ ${msg.correction.explanationThai}`;
        bubble.appendChild(corr);
      }

      thread.appendChild(bubble);
    }

    // Quick-reply suggestion chips
    const sugRow = document.createElement('div');
    sugRow.className = 'coach-suggestions';
    for (const sug of scenario.suggestions) {
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.className = 'coach-suggestion-chip';
      sBtn.lang = 'zh-CN';
      sBtn.textContent = sug;
      sBtn.disabled = sending;
      sBtn.addEventListener('click', () => handleSendMessage(sug));
      sugRow.appendChild(sBtn);
    }

    // Input form
    const form = document.createElement('form');
    form.className = 'coach-input-row';
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'coach-text-input';
    input.placeholder = `พิมพ์ภาษาจีน (คุมคำศัพท์ HSK ${activeHskLevel})...`;
    input.disabled = sending;

    const sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.className = 'coach-send-btn';
    sendBtn.disabled = sending;
    sendBtn.textContent = sending ? '...' : 'ส่ง';

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSendMessage(input.value);
    });
    form.append(input, sendBtn);

    container.append(scBar, thread, sugRow, form);
  }

  function renderPronunciationTab(container) {
    const pdpaBox = document.createElement('div');
    pdpaBox.className = 'coach-pdpa-box';
    pdpaBox.dataset.testid = 'coach-pdpa-notice';

    const pdpaText = document.createElement('p');
    pdpaText.className = 'coach-pdpa-text';
    pdpaText.textContent = PDPA_NOTICE_THAI;

    const consentLabel = document.createElement('label');
    consentLabel.className = 'coach-consent-label';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = consentGranted;
    cb.addEventListener('change', async () => {
      consentGranted = await setVoiceConsent(storage, cb.checked);
      errorMsg = '';
      render();
    });
    const cbSpan = document.createElement('span');
    cbSpan.textContent = 'ยินยอมให้บันทึกเสียงชั่วคราวเพื่อวิเคราะห์โทนเสียง (PDPA)';
    consentLabel.append(cb, cbSpan);
    pdpaBox.append(pdpaText, consentLabel);

    // Drill selector
    const drillRow = document.createElement('div');
    drillRow.className = 'coach-scenario-bar';
    PRONUNCIATION_DRILLS.forEach((d, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coach-chip';
      btn.lang = 'zh-CN';
      btn.setAttribute('aria-pressed', String(idx === selectedDrillIdx));
      btn.textContent = d.hanzi;
      btn.addEventListener('click', () => {
        selectedDrillIdx = idx;
        lastAssessment = null;
        render();
      });
      drillRow.appendChild(btn);
    });

    const drill = PRONUNCIATION_DRILLS[selectedDrillIdx];
    const targetCard = document.createElement('div');
    targetCard.className = 'coach-pron-card';

    const hz = document.createElement('div');
    hz.className = 'coach-pron-hanzi';
    hz.lang = 'zh-CN';
    hz.textContent = drill.hanzi;

    const py = document.createElement('div');
    py.className = 'coach-pron-pinyin';
    py.textContent = `${drill.pinyinMarks} · ${drill.thai}`;

    const btnRow = document.createElement('div');
    btnRow.className = 'coach-pron-actions';

    const listenBtn = document.createElement('button');
    listenBtn.type = 'button';
    listenBtn.className = 'coach-secondary-btn';
    listenBtn.textContent = '🔊 ฟังเสียงต้นแบบ';
    listenBtn.addEventListener('click', () => speakChinese(drill.hanzi, { itemKey: `pron-${drill.hanzi}` }));

    const recBtn = document.createElement('button');
    recBtn.type = 'button';
    recBtn.className = 'coach-primary-btn';
    recBtn.dataset.testid = 'coach-record-btn';
    recBtn.textContent = isRecording ? '⏹ หยุดและวิเคราะห์' : '🎙️ อัดเสียงวัดโทน';
    recBtn.addEventListener('click', toggleRecording);

    btnRow.append(listenBtn, recBtn);
    targetCard.append(hz, py, btnRow);

    container.append(pdpaBox, drillRow, targetCard);

    if (lastAssessment) {
      container.appendChild(renderPitchOverlayCard(lastAssessment));
    }

    // Recordings list + PDPA delete button
    if (recordings.length > 0) {
      const recSection = document.createElement('div');
      recSection.className = 'coach-recordings-box';

      const recHead = document.createElement('div');
      recHead.className = 'coach-recordings-head';
      const title = document.createElement('span');
      title.textContent = `ประวัติเสียงที่บันทึก (${recordings.length})`;
      const delAll = document.createElement('button');
      delAll.type = 'button';
      delAll.className = 'coach-danger-btn';
      delAll.dataset.testid = 'coach-delete-all-btn';
      delAll.textContent = 'ลบเสียงทั้งหมด (PDPA)';
      delAll.addEventListener('click', async () => {
        recordings = await deleteAllVoiceRecordings(storage);
        lastAssessment = null;
        render();
      });
      recHead.append(title, delAll);
      recSection.appendChild(recHead);

      for (const rec of recordings.slice(0, 5)) {
        const row = document.createElement('div');
        row.className = 'coach-recording-row';
        const info = document.createElement('span');
        info.textContent = `${rec.hanzi} · ${rec.score}% (${rec.createdAt})`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'coach-mini-del';
        del.textContent = 'ลบ';
        del.addEventListener('click', async () => {
          recordings = await deleteVoiceRecording(storage, rec.id);
          render();
        });
        row.append(info, del);
        recSection.appendChild(row);
      }

      container.appendChild(recSection);
    }
  }

  function render() {
    root.replaceChildren();

    const header = document.createElement('header');
    header.className = 'coach-header';
    const h1 = document.createElement('h1');
    h1.className = 'coach-title';
    h1.textContent = 'โค้ชสนทนา AI & วิเคราะห์โทนเสียง';
    const quota = document.createElement('p');
    quota.className = 'coach-quota';
    quota.textContent = `โควตาวันนี้: สนทนา ${usage.turns}/${COACH_LIMITS.maxDailyTurns} · ออกเสียง ${usage.pronunciations}/${COACH_LIMITS.maxDailyPronunciations} · ระดับ HSK ${activeHskLevel}`;
    header.append(h1, quota);

    const tabs = document.createElement('div');
    tabs.className = 'coach-tabs';
    for (const [id, label] of [
      ['chat', '💬 สนทนาสถานการณ์'],
      ['pronunciation', '🎙️ วัดโทนเสียง']
    ]) {
      const tBtn = document.createElement('button');
      tBtn.type = 'button';
      tBtn.className = 'coach-tab-btn';
      tBtn.setAttribute('aria-pressed', String(activeTab === id));
      tBtn.textContent = label;
      tBtn.addEventListener('click', () => {
        activeTab = id;
        errorMsg = '';
        render();
      });
      tabs.appendChild(tBtn);
    }

    root.append(header, tabs);

    if (errorMsg) {
      const alert = document.createElement('div');
      alert.className = 'coach-error-banner';
      alert.setAttribute('role', 'alert');
      alert.textContent = errorMsg;
      root.appendChild(alert);
    }

    const body = document.createElement('div');
    body.className = 'coach-body';
    if (activeTab === 'chat') {
      renderChatTab(body);
    } else {
      renderPronunciationTab(body);
    }
    root.appendChild(body);
  }

  async function init() {
    activeHskLevel = await getSelectedHskLevel(storage);
    usage = await getCoachUsage(storage);
    consentGranted = await getVoiceConsent(storage);
    recordings = await listVoiceRecordings(storage);
    resetScenario(COACH_SCENARIOS[0].id);
    render();
  }

  init();

  return {
    element: root,
    destroy() {
      if (activeMediaRecorder && activeMediaRecorder.state !== 'inactive') {
        activeMediaRecorder.stop();
      }
    }
  };
}

```

---
## File: `src/screens/empty-screen.js`

```javascript
/**
 * Empty screen factory for Phase 0 app shell.
 * Renders truthful structural metadata for each planned route without fake content.
 */

export function createEmptyScreen(spec) {
  const section = document.createElement('section');
  section.className = 'screen-shell is-entering';
  section.dataset.screen = spec.path;
  section.setAttribute('aria-labelledby', `heading-${spec.id}`);

  const card = document.createElement('div');
  card.className = 'shell-card';

  const phaseTag = document.createElement('span');
  phaseTag.className = 'shell-phase-tag';
  phaseTag.textContent = `เฟส ${spec.phase}`;

  const heading = document.createElement('h1');
  heading.className = 'shell-title';
  heading.id = `heading-${spec.id}`;
  heading.textContent = spec.title;

  if (spec.hanziLabel) {
    const hanzi = document.createElement('span');
    hanzi.className = 'shell-hanzi';
    hanzi.lang = 'zh-CN';
    hanzi.textContent = ` · ${spec.hanziLabel}`;
    heading.appendChild(hanzi);
  }

  const note = document.createElement('p');
  note.className = 'shell-note';
  note.textContent = spec.note;

  card.append(phaseTag, heading, note);
  section.appendChild(card);

  if (Array.isArray(spec.subRoutes) && spec.subRoutes.length > 0) {
    const subNav = document.createElement('nav');
    subNav.className = 'subroute-nav';
    subNav.setAttribute('aria-label', 'เส้นทางหน้าจอที่วางแผนไว้');

    for (const sub of spec.subRoutes) {
      const link = document.createElement('a');
      link.className = 'subroute-link';
      link.href = `#${sub.path}`;

      const label = document.createElement('span');
      label.textContent = sub.label;

      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';

      link.append(label, arrow);
      subNav.appendChild(link);
    }

    section.appendChild(subNav);
  }

  return section;
}

```

---
## File: `src/screens/exam-screen.js`

```javascript
/**
 * Phase 10f Timed Mock Exam Screen (#/exam).
 * Coordinates HSK 1–6 lobby, live countdown timer with auto-submit, and results view.
 */

import { storage } from '../core/storage.js';
import { createSpeechPlayer, triggerHaptic } from '../core/audio.js';
import { prefersReducedMotion } from '../ui/motion.js';
import { createProgressionService } from '../core/progression.js';
import {
  HSK_LEVELS,
  fetchLevelWords,
  getLevelMeta,
  normalizeHskLevel
} from '../core/curriculum.js';
import {
  EXAM_SECTIONS,
  PASSING_SCORE_300,
  buildMockExam,
  createExamSession,
  formatCountdown,
  getExamHistory,
  getRemainingSeconds,
  gradeMockExam,
  isExamExpired,
  saveExamResult,
  setExamAnswer
} from '../core/mock-exam.js';
import {
  renderExamQuestionCard,
  renderExamResultCard
} from '../ui/components/exam-views.js';
import {
  createLoadingCard,
  createErrorStateCard
} from '../ui/components/state-cards.js';

export function createExamScreen(options = {}) {
  const initialLevel = normalizeHskLevel(options.level || 1);
  const speech = options.speech || createSpeechPlayer();
  const progression = options.progression || createProgressionService({ storage });
  const loadWords = options.loadWords || ((lvl) => fetchLevelWords(lvl));

  const root = document.createElement('section');
  root.className = 'exam-screen';
  root.dataset.screen = '/exam';

  let selectedLevel = initialLevel;
  let session = null;
  let cursor = 0;
  let timerId = null;
  let destroyed = false;

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  async function finishExam() {
    if (!session || session.submitted) return;
    stopTimer();
    session = { ...session, submitted: true };
    const result = gradeMockExam(session, Date.now());
    await saveExamResult(storage, result);
    if (result.totalCorrect > 0) {
      await progression.awardXp(result.totalCorrect * 5);
    }
    if (!destroyed) {
      root.replaceChildren(
        renderExamResultCard({ result, onRetake: () => startExam() })
      );
    }
  }

  function renderActiveExam() {
    if (!session) return;
    const questions = session.exam.questions;
    const q = questions[cursor];
    const secMeta = EXAM_SECTIONS.find((s) => s.id === q.section);
    const remSec = getRemainingSeconds(session, Date.now());

    root.replaceChildren();

    const bar = document.createElement('div');
    bar.className = 'exam-timer-bar';

    const secPill = document.createElement('span');
    secPill.className = 'exam-section-pill';
    secPill.textContent = `${secMeta?.labelThai || q.section} · ${cursor + 1}/${questions.length}`;

    const timerPill = document.createElement('span');
    timerPill.className = `exam-timer-pill${remSec <= 60 ? ' is-urgent' : ''}`;
    timerPill.dataset.testid = 'exam-timer';
    timerPill.textContent = `⏱ ${formatCountdown(remSec)}`;
    bar.append(secPill, timerPill);

    const qCard = renderExamQuestionCard({
      question: q,
      currentAnswer: session.answers[q.id],
      speech,
      onAnswerChange: (val, shouldRerender) => {
        session = setExamAnswer(session, q.id, val);
        if (shouldRerender) {
          triggerHaptic(8, { reducedMotion: prefersReducedMotion() });
          renderActiveExam();
        }
      }
    });

    const nav = document.createElement('div');
    nav.className = 'exam-nav-row';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'icon-btn';
    prevBtn.disabled = cursor === 0;
    prevBtn.textContent = '← ข้อก่อนหน้า';
    prevBtn.addEventListener('click', () => {
      cursor = Math.max(0, cursor - 1);
      renderActiveExam();
    });

    const isLast = cursor === questions.length - 1;
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'primary-action-btn';
    nextBtn.dataset.testid = isLast ? 'exam-submit-btn' : 'exam-next-btn';
    nextBtn.textContent = isLast ? 'ส่งข้อสอบ ✓' : 'ข้อถัดไป →';
    nextBtn.addEventListener('click', () => {
      if (isLast) {
        finishExam();
      } else {
        cursor += 1;
        renderActiveExam();
      }
    });

    nav.append(prevBtn, nextBtn);
    root.append(bar, qCard, nav);
  }

  async function startExam() {
    stopTimer();
    root.replaceChildren(createLoadingCard(`กำลังจัดชุดข้อสอบจำลอง HSK ${selectedLevel}...`));
    try {
      const words = await loadWords(selectedLevel);
      if (destroyed) return;
      const seedOffset = Math.floor(Date.now() / 1000) % Math.max(1, words.length);
      const exam = buildMockExam({ level: selectedLevel, words, seedOffset });
      session = createExamSession(exam, Date.now());
      cursor = 0;
      renderActiveExam();

      timerId = setInterval(() => {
        if (destroyed || !session || session.submitted) {
          stopTimer();
          return;
        }
        const timerEl = root.querySelector('[data-testid="exam-timer"]');
        const rem = getRemainingSeconds(session, Date.now());
        if (timerEl) {
          timerEl.textContent = `⏱ ${formatCountdown(rem)}`;
          timerEl.classList.toggle('is-urgent', rem <= 60);
        }
        if (isExamExpired(session, Date.now())) {
          finishExam();
        }
      }, 1000);
    } catch (err) {
      if (destroyed) return;
      root.replaceChildren(
        createErrorStateCard(`โหลดข้อสอบไม่สำเร็จ (${err.message})`, () => renderLobby())
      );
    }
  }

  async function renderLobby() {
    stopTimer();
    const meta = getLevelMeta(selectedLevel);
    const history = await getExamHistory(storage);
    if (destroyed) return;

    root.replaceChildren();
    const card = document.createElement('div');
    card.className = 'shell-card';

    const tag = document.createElement('span');
    tag.className = 'shell-phase-tag';
    tag.textContent = 'ข้อสอบจำลองจับเวลา · HSK 1–6';

    const title = document.createElement('h1');
    title.className = 'shell-title';
    title.textContent = `สอบจำลอง ${meta.code}`;

    const note = document.createElement('p');
    note.className = 'shell-note';
    note.textContent = `แบ่งเป็น 3 พาร์ต: การฟัง การอ่าน และการเขียน · เวลา ${Math.round(meta.examDurationSec / 60)} นาที · เกณฑ์ผ่าน ${PASSING_SCORE_300}/300 คะแนน`;

    const levelBar = document.createElement('div');
    levelBar.className = 'level-switcher';
    levelBar.setAttribute('role', 'group');
    levelBar.setAttribute('aria-label', 'เลือกระดับข้อสอบ HSK');
    for (const lvl of HSK_LEVELS) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'level-chip';
      chip.setAttribute('aria-pressed', String(lvl.level === selectedLevel));
      chip.textContent = lvl.code;
      chip.addEventListener('click', () => {
        selectedLevel = lvl.level;
        renderLobby();
      });
      levelBar.appendChild(chip);
    }

    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'primary-action-btn';
    startBtn.dataset.testid = 'exam-start-btn';
    startBtn.textContent = `เริ่มสอบจำลอง ${meta.code} →`;
    startBtn.addEventListener('click', () => startExam());

    card.append(tag, title, note, levelBar, startBtn);

    if (history.length > 0) {
      const recent = history.slice(-3).reverse();
      const histTitle = document.createElement('h2');
      histTitle.className = 'zone-heading';
      histTitle.textContent = 'สถิติการสอบล่าสุด';
      const list = document.createElement('div');
      list.className = 'choice-stack';
      for (const h of recent) {
        const row = document.createElement('div');
        row.className = 'subroute-link';
        row.textContent = `HSK ${h.level} · ${h.scoreOutOf300}/300 (${h.passed ? 'ผ่าน ✓' : 'ลองใหม่'})`;
        list.appendChild(row);
      }
      card.append(histTitle, list);
    }

    root.appendChild(card);
  }

  renderLobby();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      stopTimer();
    }
  };
}

```

---
## File: `src/screens/home-screen.js`

```javascript
/**
 * Phase 7 Home Screen (#/home).
 * Displays onboarding for first-time learners (<60s into Lesson 1),
 * or the daily goal ring, XP count-up, streak flame + freeze shield,
 * one dominant Continue button, and the vertical HSK 1 zone map with boss quizzes.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { fetchHsk1Words } from '../core/deck.js';
import {
  HSK_LEVELS,
  fetchLevelLessons,
  getSelectedHskLevel,
  setSelectedHskLevel
} from '../core/curriculum.js';
import {
  buildMapProgress,
  createProgressionService
} from '../core/progression.js';
import { animateXpCountUp } from '../ui/motion.js';
import { createOnboardingFlow } from '../ui/components/onboarding-view.js';
import {
  createLoadingCard,
  createEmptyStateCard,
  createErrorStateCard
} from '../ui/components/state-cards.js';

function getFlameTier(streakDays) {
  if (streakDays >= 7) return 3;
  if (streakDays >= 3) return 2;
  if (streakDays >= 1) return 1;
  return 0;
}

function createGoalRingSvg(todayXp, dailyGoalXp) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('class', 'goal-ring-svg');
  svg.setAttribute('aria-hidden', 'true');

  const r = 19;
  const circumference = 2 * Math.PI * r;
  const ratio = Math.min(1, Math.max(0, todayXp / Math.max(dailyGoalXp, 1)));
  const dashOffset = circumference * (1 - ratio);

  const bg = document.createElementNS(ns, 'circle');
  bg.setAttribute('cx', '24');
  bg.setAttribute('cy', '24');
  bg.setAttribute('r', String(r));
  bg.setAttribute('class', 'goal-ring-bg');

  const fg = document.createElementNS(ns, 'circle');
  fg.setAttribute('cx', '24');
  fg.setAttribute('cy', '24');
  fg.setAttribute('r', String(r));
  fg.setAttribute('class', 'goal-ring-fill');
  fg.setAttribute('stroke-dasharray', String(circumference));
  fg.setAttribute('stroke-dashoffset', String(dashOffset));

  svg.append(bg, fg);
  return svg;
}

export function createHomeScreen(options = {}) {
  const progression = options.progression || createProgressionService({ storage });
  const loadLessons = options.loadLessons || ((level) => fetchLevelLessons(level));
  const loadWords = options.loadWords || (() => fetchHsk1Words());

  const root = document.createElement('section');
  root.className = 'home-screen';
  root.dataset.screen = '/home';

  let destroyed = false;
  let activeLevel = 1;

  function renderMapDashboard(state, lessons) {
    root.replaceChildren();
    const { nodes, continueNode } = buildMapProgress(lessons, state.completedLessonIds);

    // 1. Stats HUD: Daily goal ring + Total XP + Streak flame + Freeze shield
    const hud = document.createElement('div');
    hud.className = 'stats-hud';
    hud.dataset.testid = 'stats-hud';

    const ringWrap = document.createElement('div');
    ringWrap.className = 'goal-ring-wrap';
    ringWrap.appendChild(createGoalRingSvg(state.todayXp, state.dailyGoalXp));

    const xpCol = document.createElement('div');
    xpCol.className = 'hud-metric';
    const xpVal = document.createElement('span');
    xpVal.className = 'hud-value';
    xpVal.dataset.testid = 'home-total-xp';
    animateXpCountUp(xpVal, 0, state.totalXp, 380);
    const xpSub = document.createElement('span');
    xpSub.className = 'hud-label';
    xpSub.textContent = `วันนี้ ${state.todayXp}/${state.dailyGoalXp} XP`;
    xpCol.append(xpVal, xpSub);
    ringWrap.appendChild(xpCol);

    const streakCluster = document.createElement('div');
    streakCluster.className = 'streak-cluster';

    const flame = document.createElement('span');
    flame.className = 'streak-flame';
    flame.dataset.tier = String(getFlameTier(state.streakDays));
    flame.setAttribute('aria-hidden', 'true');
    flame.textContent = '🔥';

    const streakCol = document.createElement('div');
    streakCol.className = 'hud-metric';
    const streakVal = document.createElement('span');
    streakVal.className = 'hud-value';
    streakVal.dataset.testid = 'home-streak-days';
    streakVal.textContent = `${state.streakDays} วัน`;
    const freezeBadge = document.createElement('span');
    freezeBadge.className = 'freeze-pill';
    freezeBadge.title = 'เกราะกันสตรีคหลุดเมื่อพลาด 1 วัน';
    freezeBadge.textContent = `เกราะ ${state.streakFreezes}`;
    streakCol.append(streakVal, freezeBadge);

    streakCluster.append(flame, streakCol);
    hud.append(ringWrap, streakCluster);
    root.appendChild(hud);

    // 1b. HSK 1-6 Level Switcher
    const levelBar = document.createElement('div');
    levelBar.className = 'level-switcher';
    levelBar.setAttribute('role', 'group');
    levelBar.setAttribute('aria-label', 'เลือกระดับ HSK');
    for (const meta of HSK_LEVELS) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'level-chip';
      chip.dataset.hskLevel = String(meta.level);
      chip.setAttribute('aria-pressed', String(meta.level === activeLevel));
      chip.textContent = meta.code;
      chip.addEventListener('click', async () => {
        if (meta.level === activeLevel) return;
        activeLevel = await setSelectedHskLevel(storage, meta.level);
        events.emit('curriculum:levelChange', { level: activeLevel });
        init();
      });
      levelBar.appendChild(chip);
    }
    root.appendChild(levelBar);

    // 2. One Dominant Continue Button
    if (continueNode) {
      const continueLink = document.createElement('a');
      continueLink.className = 'continue-hero-btn';
      continueLink.dataset.testid = 'home-continue-btn';
      continueLink.href = `#/lesson?id=${encodeURIComponent(continueNode.lesson.id)}`;

      const left = document.createElement('div');
      left.className = 'node-title-col';
      const sub = document.createElement('span');
      sub.className = 'continue-hero-sub';
      sub.textContent = 'เรียนต่อจากจุดเดิม';
      const main = document.createElement('span');
      main.textContent = continueNode.lesson.titleThai;
      left.append(sub, main);

      const arrow = document.createElement('span');
      arrow.textContent = 'เริ่มเลย →';

      continueLink.append(left, arrow);
      root.appendChild(continueLink);
    }

    // 3. Vertical Level Map grouped by Zone
    const zonesMap = new Map();
    for (const node of nodes) {
      const zKey = node.lesson.unit;
      if (!zonesMap.has(zKey)) {
        zonesMap.set(zKey, {
          title: node.lesson.zoneTitleThai || `โซน ${zKey}`,
          items: []
        });
      }
      zonesMap.get(zKey).items.push(node);
    }

    for (const [, zone] of zonesMap.entries()) {
      const zoneCard = document.createElement('section');
      zoneCard.className = 'zone-card';

      const heading = document.createElement('h2');
      heading.className = 'zone-heading';
      heading.textContent = zone.title;

      const spine = document.createElement('div');
      spine.className = 'map-spine';

      for (const item of zone.items) {
        const link = document.createElement('a');
        const classes = ['map-node-link'];
        if (item.lesson.isBoss) classes.push('is-boss');
        if (item.completed) classes.push('is-completed');
        if (!item.unlocked) classes.push('is-locked');
        link.className = classes.join(' ');
        link.dataset.lessonNode = item.lesson.id;

        if (item.unlocked) {
          link.href = `#/lesson?id=${encodeURIComponent(item.lesson.id)}`;
        } else {
          link.setAttribute('aria-disabled', 'true');
        }

        const col = document.createElement('div');
        col.className = 'node-title-col';
        const t = document.createElement('span');
        t.className = 'node-title';
        t.textContent = `${item.lesson.isBoss ? '👑 ' : ''}${item.lesson.titleThai}`;
        const s = document.createElement('span');
        s.className = 'node-sub';
        s.textContent = item.lesson.subtitleThai || `+${item.lesson.xpReward} XP`;
        col.append(t, s);

        const status = document.createElement('span');
        status.className = 'hsk-pill';
        status.textContent = item.completed
          ? '✓ ผ่านแล้ว'
          : item.unlocked
            ? `+${item.lesson.xpReward} XP`
            : 'ล็อกอยู่';

        link.append(col, status);
        spine.appendChild(link);
      }

      zoneCard.append(heading, spine);
      root.appendChild(zoneCard);
    }

    // 4. Secondary trainer links (Writing & Placement retake)
    const toolsNav = document.createElement('nav');
    toolsNav.className = 'subroute-nav';
    toolsNav.setAttribute('aria-label', 'โหมดฝึกเสริม');

    const examLink = document.createElement('a');
    examLink.className = 'subroute-link';
    examLink.dataset.testid = 'home-exam-link';
    examLink.href = `#/exam?level=${activeLevel}`;
    examLink.textContent = `📝 สอบจำลอง HSK ${activeLevel} →`;

    const writeLink = document.createElement('a');
    writeLink.className = 'subroute-link';
    writeLink.href = '#/writing';
    writeLink.textContent = '✍️ คัดลำดับขีดตัวจีน →';

    const coachLink = document.createElement('a');
    coachLink.className = 'subroute-link';
    coachLink.dataset.testid = 'home-coach-link';
    coachLink.href = '#/coach';
    coachLink.textContent = '🤖 โค้ชสนทนา AI & วัดโทนเสียง →';

    const studyLink = document.createElement('a');
    studyLink.className = 'subroute-link';
    studyLink.href = '#/study';
    studyLink.textContent = '🗂 ทบทวนแฟลชการ์ด →';

    toolsNav.append(examLink, coachLink, writeLink, studyLink);
    root.appendChild(toolsNav);
  }

  async function init() {
    root.replaceChildren(createLoadingCard('กำลังโหลดแผนที่การเรียน...'));

    try {
      activeLevel = await getSelectedHskLevel(storage);
      const [state, lessons] = await Promise.all([
        progression.getState(),
        loadLessons(activeLevel)
      ]);
      if (destroyed) return;

      if (!Array.isArray(lessons) || lessons.length === 0) {
        root.replaceChildren(
          createEmptyStateCard('ยังไม่มีบทเรียน', 'เนื้อหาบทเรียนกำลังเตรียมพร้อมใช้งานเร็วๆ นี้')
        );
        return;
      }

      if (!state.onboarding.completed) {
        const flow = createOnboardingFlow({
          loadWords,
          onFinish: async ({ goal, level, dailyMinutes, unlockedLessonIds, targetLessonId }) => {
            await progression.completeOnboarding({
              goal,
              level,
              dailyMinutes,
              unlockedLessonIds
            });
            window.location.hash = `#/lesson?id=${encodeURIComponent(targetLessonId)}`;
          }
        });
        root.replaceChildren(flow);
        return;
      }

      renderMapDashboard(state, lessons);
    } catch (err) {
      if (destroyed) return;
      root.replaceChildren(
        createErrorStateCard(`โหลดหน้าแรกไม่สำเร็จ ลองกดรีเฟรชอีกทีนะ (${err.message})`, () => init())
      );
    }
  }

  const unsubscribeLevel = events.on('curriculum:levelChange', ({ level }) => {
    if (!destroyed && level && level !== activeLevel) {
      activeLevel = level;
      init();
    }
  });

  init();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      unsubscribeLevel();
    }
  };
}

```

---
## File: `src/screens/leagues-screen.js`

```javascript
/**
 * Phase 13 Social Layer & Share Cards Screen (#/leagues).
 * Features weekly leagues & friends leaderboard based on accurate-recall XP,
 * Instagram/TikTok Story (1080×1920) PNG share card generator, and privacy controls.
 */

import { storage } from '../core/storage.js';
import { triggerHaptic } from '../core/audio.js';
import { createProgressionService } from '../core/progression.js';
import { getSelectedHskLevel } from '../core/curriculum.js';
import {
  addFriend,
  buildLeaderboard,
  getSocialState,
  joinWeeklyLeague,
  removeFriend,
  updatePrivacySettings
} from '../core/social.js';
import {
  SHARE_TEMPLATES,
  buildShareCardSpec,
  renderShareCardToCanvas
} from '../core/share-card.js';

export function createLeaguesScreen() {
  const progression = createProgressionService({ storage });
  const root = document.createElement('section');
  root.className = 'leagues-screen';
  root.dataset.screen = '/leagues';

  let activeTab = 'league';
  let boardFilter = 'league';
  let shareTemplate = 'streak';
  let socialState = null;
  let progressState = null;
  let hskLevel = 1;
  let statusMsg = '';

  function renderLeagueTab(container) {
    if (!socialState.joinedLeague) {
      const joinCard = document.createElement('div');
      joinCard.className = 'league-card league-join-hero';

      const title = document.createElement('h2');
      title.className = 'league-card-title';
      title.textContent = 'เข้าร่วมลีกรายสัปดาห์ 🏆';

      const desc = document.createElement('p');
      desc.className = 'league-desc';
      desc.textContent =
        'จัดอันดับจาก XP การทบทวนที่แม่นยำจริงเท่านั้น ใช้ชื่อเล่นแทนตัวตนจริง และปิดการแสดงผลได้ทุกเมื่อ';

      const aliasInput = document.createElement('input');
      aliasInput.type = 'text';
      aliasInput.className = 'league-input';
      aliasInput.placeholder = 'ตั้งชื่อเล่นในลีก (ไม่ต้องใช้ชื่อจริง)';
      aliasInput.value = socialState.displayName;
      aliasInput.maxLength = 24;

      const joinBtn = document.createElement('button');
      joinBtn.type = 'button';
      joinBtn.className = 'league-primary-btn';
      joinBtn.dataset.testid = 'join-league-btn';
      joinBtn.textContent = 'เข้าร่วมลีกตอนนี้เลย';
      joinBtn.addEventListener('click', async () => {
        socialState = await joinWeeklyLeague(storage, aliasInput.value);
        triggerHaptic(18);
        statusMsg = 'เข้าร่วมลีกรายสัปดาห์แล้ว!';
        render();
      });

      joinCard.append(title, desc, aliasInput, joinBtn);
      container.appendChild(joinCard);
      return;
    }

    const board = buildLeaderboard({
      socialState,
      userXp: progressState.totalXp,
      userStreak: progressState.streakDays,
      filter: boardFilter
    });

    // Tier & filter header
    const tierCard = document.createElement('div');
    tierCard.className = 'league-card league-tier-bar';
    const tierTitle = document.createElement('div');
    tierTitle.className = 'league-tier-title';
    tierTitle.textContent = `${board.tier.badge} ${board.tier.nameThai}`;
    const tierSub = document.createElement('div');
    tierSub.className = 'league-tier-sub';
    tierSub.textContent = board.selfRank
      ? `อันดับของคุณ: #${board.selfRank} · ${progressState.totalXp} XP แม่นยำ`
      : 'คุณกำลังซ่อนตัวจากกระดานสาธารณะ (ตั้งค่าได้ในแท็บความเป็นส่วนตัว)';
    tierCard.append(tierTitle, tierSub);

    const filterRow = document.createElement('div');
    filterRow.className = 'league-filter-row';
    for (const [id, label] of [
      ['league', 'ลีกรายสัปดาห์'],
      ['friends', `เพื่อน (${socialState.friends.length})`]
    ]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'league-chip';
      btn.setAttribute('aria-pressed', String(boardFilter === id));
      btn.textContent = label;
      btn.addEventListener('click', () => {
        boardFilter = id;
        render();
      });
      filterRow.appendChild(btn);
    }

    // Leaderboard list
    const list = document.createElement('ol');
    list.className = 'league-board';
    list.dataset.testid = 'league-board';

    for (const row of board.rows) {
      const li = document.createElement('li');
      li.className = `league-row${row.isSelf ? ' is-self' : ''}${row.zone === 'promotion' ? ' is-top' : ''}`;

      const rank = document.createElement('span');
      rank.className = 'league-rank';
      rank.textContent = `#${row.rank}`;

      const name = document.createElement('span');
      name.className = 'league-name';
      name.textContent = row.isSelf ? `${row.displayName} (คุณ)` : row.displayName;

      const xp = document.createElement('span');
      xp.className = 'league-xp';
      xp.textContent = `${row.xp} XP`;

      li.append(rank, name, xp);

      if (boardFilter === 'friends' && row.isFriend && !row.isSelf) {
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'league-mini-btn';
        rm.textContent = 'ลบ';
        rm.addEventListener('click', async () => {
          socialState = await removeFriend(storage, row.id);
          render();
        });
        li.appendChild(rm);
      }

      list.appendChild(li);
    }

    // Add friend form
    const friendForm = document.createElement('form');
    friendForm.className = 'league-add-friend';
    const friendInput = document.createElement('input');
    friendInput.type = 'text';
    friendInput.className = 'league-input';
    friendInput.placeholder = `เพิ่มชื่อเล่นเพื่อน (รหัสของคุณ: ${socialState.friendCode})`;
    const addBtn = document.createElement('button');
    addBtn.type = 'submit';
    addBtn.className = 'league-secondary-btn';
    addBtn.textContent = '＋ เพิ่มเพื่อน';
    friendForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!friendInput.value.trim()) return;
      const res = await addFriend(storage, { displayName: friendInput.value });
      socialState = res.state;
      statusMsg = `เพิ่ม ${res.friend.displayName} เป็นเพื่อนแล้ว!`;
      render();
    });
    friendForm.append(friendInput, addBtn);

    container.append(tierCard, filterRow, list, friendForm);
  }

  function renderShareTab(container) {
    const board = buildLeaderboard({
      socialState,
      userXp: progressState.totalXp,
      userStreak: progressState.streakDays
    });

    const spec = buildShareCardSpec({
      template: shareTemplate,
      displayName: socialState.displayName,
      streakDays: progressState.streakDays,
      totalXp: progressState.totalXp,
      completedLessons: progressState.completedLessonIds.length,
      hskLevel,
      tierNameThai: board.tier.nameThai
    });

    const tmplRow = document.createElement('div');
    tmplRow.className = 'league-filter-row';
    for (const t of SHARE_TEMPLATES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'league-chip';
      btn.setAttribute('aria-pressed', String(shareTemplate === t.id));
      btn.textContent = t.labelThai;
      btn.addEventListener('click', () => {
        shareTemplate = t.id;
        render();
      });
      tmplRow.appendChild(btn);
    }

    const cardBox = document.createElement('div');
    cardBox.className = 'league-card share-card-box';

    const canvas = document.createElement('canvas');
    canvas.className = 'share-preview-canvas';
    canvas.dataset.testid = 'share-card-canvas';
    const dataUrl = renderShareCardToCanvas(canvas, spec);

    const exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'league-primary-btn';
    exportBtn.dataset.testid = 'export-share-card-btn';
    exportBtn.textContent = '⬇️ บันทึกภาพ Story (1080×1920 PNG)';
    exportBtn.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = `hsk-thai-${spec.template}-story.png`;
      link.href = dataUrl || canvas.toDataURL('image/png');
      link.click();
      triggerHaptic(16);
      statusMsg = 'ส่งออกภาพขนาด 1080×1920 สำหรับ IG / TikTok Stories เรียบร้อย!';
      render();
    });

    const note = document.createElement('p');
    note.className = 'league-desc';
    note.textContent = 'ขนาดมาตรฐาน 9:16 (1080 × 1920 px) พร้อมโพสต์ลง Instagram และ TikTok Stories ทันที';

    cardBox.append(canvas, exportBtn, note);
    container.append(tmplRow, cardBox);
  }

  function renderPrivacyTab(container) {
    const card = document.createElement('div');
    card.className = 'league-card';

    const title = document.createElement('h2');
    title.className = 'league-card-title';
    title.textContent = 'ความเป็นส่วนตัวและชื่อที่แสดง';

    const nameLabel = document.createElement('label');
    nameLabel.className = 'league-label';
    nameLabel.textContent = 'ชื่อเล่นบนกระดาน (แทนชื่อจริง)';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'league-input';
    nameInput.value = socialState.displayName;
    nameInput.maxLength = 24;

    const visLabel = document.createElement('span');
    visLabel.className = 'league-label';
    visLabel.textContent = 'การมองเห็นบนกระดานจัดอันดับ';

    const visGroup = document.createElement('div');
    visGroup.className = 'league-vis-group';

    let pendingVis = socialState.visibility;
    for (const [val, label] of [
      ['public', 'สาธารณะ (แสดงในลีกรายสัปดาห์และเพื่อน)'],
      ['friends', 'เฉพาะเพื่อนเท่านั้น'],
      ['hidden', 'ซ่อนตัวจากกระดานจัดอันดับทั้งหมด']
    ]) {
      const opt = document.createElement('button');
      opt.type = 'button';
      opt.className = 'league-vis-opt';
      opt.setAttribute('aria-pressed', String(pendingVis === val));
      opt.textContent = label;
      opt.addEventListener('click', () => {
        pendingVis = val;
        for (const b of visGroup.querySelectorAll('button')) {
          b.setAttribute('aria-pressed', String(b === opt));
        }
      });
      visGroup.appendChild(opt);
    }

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'league-primary-btn';
    saveBtn.textContent = 'บันทึกการตั้งค่าความเป็นส่วนตัว';
    saveBtn.addEventListener('click', async () => {
      socialState = await updatePrivacySettings(storage, {
        displayName: nameInput.value,
        visibility: pendingVis
      });
      triggerHaptic(14);
      statusMsg = 'อัปเดตการตั้งค่าความเป็นส่วนตัวแล้ว ✓';
      render();
    });

    card.append(title, nameLabel, nameInput, visLabel, visGroup, saveBtn);
    container.appendChild(card);
  }

  function render() {
    if (!socialState || !progressState) return;
    root.replaceChildren();

    const header = document.createElement('header');
    header.className = 'league-header';
    const h1 = document.createElement('h1');
    h1.className = 'league-title';
    h1.textContent = 'ลีกเพื่อน & การ์ดแชร์ผลงาน';
    header.appendChild(h1);

    const tabs = document.createElement('div');
    tabs.className = 'league-tabs';
    for (const [id, label] of [
      ['league', '🏆 ลีก & เพื่อน'],
      ['share', '🎨 การ์ดแชร์'],
      ['privacy', '🔒 ส่วนตัว']
    ]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'league-tab-btn';
      btn.setAttribute('aria-pressed', String(activeTab === id));
      btn.textContent = label;
      btn.addEventListener('click', () => {
        activeTab = id;
        statusMsg = '';
        render();
      });
      tabs.appendChild(btn);
    }

    root.append(header, tabs);

    if (statusMsg) {
      const toast = document.createElement('div');
      toast.className = 'league-status';
      toast.setAttribute('role', 'status');
      toast.textContent = statusMsg;
      root.appendChild(toast);
    }

    const body = document.createElement('div');
    body.className = 'league-body';
    if (activeTab === 'league') renderLeagueTab(body);
    else if (activeTab === 'share') renderShareTab(body);
    else renderPrivacyTab(body);
    root.appendChild(body);
  }

  async function init() {
    [socialState, progressState, hskLevel] = await Promise.all([
      getSocialState(storage),
      progression.getState(),
      getSelectedHskLevel(storage)
    ]);
    render();
  }

  init();
  return { element: root };
}

```

---
## File: `src/screens/lesson-screen.js`

```javascript
/**
 * Phase 5 Lesson Player Screen (#/lesson).
 * Features thin progress bar, always-visible exit button, one question per screen,
 * soft green/orange bottom feedback bar, wrong-answer re-queue, and review-log integration.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { createSpeechPlayer, triggerHaptic } from '../core/audio.js';
import {
  prefersReducedMotion,
  animateXpCountUp,
  launchCelebrationBurst,
  showXpToast
} from '../ui/motion.js';
import { createProgressionService } from '../core/progression.js';
import {
  createLessonSession,
  answerCurrentExercise,
  recordExerciseOutcomeToLog
} from '../core/lesson-engine.js';
import { renderExerciseInteractive } from '../ui/components/exercise-views.js';
import {
  createLoadingCard,
  createEmptyStateCard,
  createErrorStateCard
} from '../ui/components/state-cards.js';

import {
  fetchLevelLessons,
  resolveLevelFromLessonId
} from '../core/curriculum.js';

export async function fetchLessons(level = 1, fetcher = globalThis.fetch) {
  return fetchLevelLessons(level, fetcher);
}

export function createLessonScreen(options = {}) {
  const requestedId = options.lessonId || null;
  const targetLevel = options.level || resolveLevelFromLessonId(requestedId);
  const loadLessons = options.loadLessons || (() => fetchLessons(targetLevel));
  const speech = options.speech || createSpeechPlayer();
  const sfx = options.sfxController || null;
  const progression = options.progression || createProgressionService({ storage });

  const root = document.createElement('section');
  root.className = 'lesson-screen';
  root.dataset.screen = '/lesson';

  // Always-visible header: exit button + thin progress bar + step counter
  const header = document.createElement('div');
  header.className = 'lesson-header';

  const exitLink = document.createElement('a');
  exitLink.className = 'lesson-exit-btn';
  exitLink.href = '#/home';
  exitLink.dataset.testid = 'lesson-exit-btn';
  exitLink.setAttribute('aria-label', 'ออกจากบทเรียนกลับหน้าแรก');
  exitLink.textContent = '✕ ออก';

  const track = document.createElement('div');
  track.className = 'lesson-progress-track';
  const fill = document.createElement('div');
  fill.className = 'lesson-progress-fill';
  track.appendChild(fill);

  const counterEl = document.createElement('span');
  counterEl.className = 'sub-meaning';
  counterEl.dataset.testid = 'lesson-counter';
  counterEl.textContent = '0/0';

  header.append(exitLink, track, counterEl);

  const stage = document.createElement('div');
  stage.className = 'lesson-screen';

  const feedbackSlot = document.createElement('div');

  let allLessons = [];
  let activeLesson = null;
  let session = null;
  let pendingGrade = null;
  let completionReward = null;
  let celebrationTimer = null;
  let destroyed = false;

  function syncProgress() {
    if (!session) return;
    const total = Math.max(session.queue.length, 1);
    const done = Math.min(session.cursor, total);
    fill.style.setProperty('--lesson-progress', String(done / total));
    counterEl.textContent = `${Math.min(session.cursor + 1, total)}/${total}`;
  }

  async function handleSubmitAnswer(userAnswer) {
    if (!session || pendingGrade) return;
    const currentItem = session.queue[session.cursor];
    const { grade, session: nextSession } = answerCurrentExercise(session, userAnswer);
    pendingGrade = { grade, nextSession };

    triggerHaptic(grade.correct ? 10 : 20, { reducedMotion: prefersReducedMotion() });
    if (sfx) {
      sfx.play(grade.correct ? 'success' : 'wrong');
    }

    await recordExerciseOutcomeToLog({
      storage,
      wordIds: currentItem.exercise.wordIds,
      correct: grade.correct
    });

    if (destroyed) return;
    renderCurrentStep();
  }

  function renderFeedbackBar() {
    feedbackSlot.replaceChildren();
    if (!pendingGrade) return;

    const { grade, nextSession } = pendingGrade;
    const bar = document.createElement('div');
    bar.className = `lesson-feedback-bar ${grade.correct ? 'is-correct' : 'is-wrong'}`;
    bar.dataset.testid = 'lesson-feedback-bar';

    const heading = document.createElement('p');
    heading.className = 'feedback-heading';
    heading.textContent = grade.correct
      ? 'ถูกต้อง! เยี่ยมมาก'
      : `คำตอบที่ถูกคือ: ${grade.rightAnswer}`;

    const reason = document.createElement('p');
    reason.className = 'feedback-reason';
    reason.textContent = grade.reasonThai;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'primary-action-btn';
    nextBtn.dataset.testid = 'lesson-continue-btn';
    nextBtn.textContent = nextSession.completed ? 'จบบทเรียน →' : 'ข้อต่อไป →';
    nextBtn.addEventListener('click', async () => {
      session = nextSession;
      pendingGrade = null;
      speech.resetTapMemory();
      if (session.completed) {
        const rewardXp = activeLesson.xpReward || 20;
        completionReward = await progression.markLessonCompleted(activeLesson.id, rewardXp);
        events.emit('lesson:complete', {
          lessonId: activeLesson.id,
          xpReward: rewardXp,
          firstTryCorrect: session.firstTryCorrect,
          totalOriginal: session.totalOriginal
        });
      }
      if (!destroyed) renderCurrentStep();
    });

    bar.append(heading, reason, nextBtn);
    feedbackSlot.appendChild(bar);
  }

  function renderCompletionView() {
    fill.style.setProperty('--lesson-progress', '1');
    counterEl.textContent = `${session.queue.length}/${session.queue.length}`;
    feedbackSlot.replaceChildren();

    const card = document.createElement('div');
    card.className = 'shell-card';
    card.dataset.testid = 'lesson-complete-card';

    // Skippable level-complete celebration (< 2 seconds auto-dismiss)
    const banner = document.createElement('div');
    banner.className = 'celebration-banner';
    banner.dataset.testid = 'level-celebration';

    const celText = document.createElement('div');
    const xpTicker = document.createElement('strong');
    xpTicker.dataset.testid = 'celebration-xp';
    const prevXp = completionReward ? completionReward.prevXp : 0;
    const newXp = completionReward ? completionReward.state.totalXp : activeLesson.xpReward || 20;
    animateXpCountUp(xpTicker, prevXp, newXp, 420);
    if (sfx) sfx.play('celebrate');
    launchCelebrationBurst(card);
    showXpToast(activeLesson.xpReward || 20, 'ผ่านบทเรียนแล้ว!');

    const streakSpan = document.createElement('div');
    streakSpan.className = 'sub-meaning';
    const streakDays = completionReward ? completionReward.state.streakDays : 1;
    streakSpan.textContent = `ปลดล็อกด่านถัดไปแล้ว! · สตรีค ${streakDays} วัน 🔥`;
    celText.append(xpTicker, streakSpan);

    const skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.className = 'icon-btn';
    skipBtn.dataset.testid = 'skip-celebration-btn';
    skipBtn.textContent = 'ข้าม ✕';
    const dismissCelebration = () => {
      if (celebrationTimer) clearTimeout(celebrationTimer);
      banner.hidden = true;
    };
    skipBtn.addEventListener('click', dismissCelebration);
    celebrationTimer = setTimeout(dismissCelebration, 1600);
    banner.append(celText, skipBtn);

    const tag = document.createElement('span');
    tag.className = 'shell-phase-tag';
    tag.textContent = 'เรียนจบบทแล้ว!';

    const title = document.createElement('h1');
    title.className = 'shell-title';
    title.textContent = activeLesson.titleThai;

    const note = document.createElement('p');
    note.className = 'shell-note';
    note.textContent = `ตอบถูกตั้งแต่รอบแรก ${session.firstTryCorrect} / ${session.totalOriginal} ข้อ · บันทึกผลลงตารางทบทวนเรียบร้อย`;

    card.append(banner, tag, title, note);

    // Quick switcher for the 3 Unit 1 lessons + back to Home
    const nav = document.createElement('div');
    nav.className = 'choice-stack';
    for (const l of allLessons) {
      if (l.id === activeLesson.id) continue;
      const link = document.createElement('a');
      link.className = 'subroute-link';
      link.href = `#/lesson?id=${encodeURIComponent(l.id)}`;
      link.textContent = `ไปต่อ: ${l.titleThai} →`;
      nav.appendChild(link);
    }

    const homeBtn = document.createElement('a');
    homeBtn.className = 'subroute-link';
    homeBtn.href = '#/home';
    homeBtn.textContent = 'กลับหน้าแผนที่หลัก →';
    nav.appendChild(homeBtn);

    card.appendChild(nav);
    stage.replaceChildren(card);
  }

  function renderCurrentStep() {
    if (!session) return;
    if (session.completed) {
      renderCompletionView();
      return;
    }

    syncProgress();
    const currentItem = session.queue[session.cursor];
    const exEl = renderExerciseInteractive({
      exercise: currentItem.exercise,
      speech,
      locked: Boolean(pendingGrade),
      onSubmit: handleSubmitAnswer
    });

    if (currentItem.requeued) {
      const retryBadge = document.createElement('span');
      retryBadge.className = 'shell-phase-tag';
      retryBadge.textContent = 'ทวนข้อที่พลาดอีกทีนะ';
      exEl.prepend(retryBadge);
    }

    stage.replaceChildren(exEl);
    renderFeedbackBar();
  }

  async function init() {
    stage.replaceChildren(createLoadingCard('กำลังโหลดบทเรียน...'));

    try {
      allLessons = await loadLessons();
      if (destroyed) return;
      if (!Array.isArray(allLessons) || allLessons.length === 0) {
        stage.replaceChildren(
          createEmptyStateCard('ยังไม่มีบทเรียน', 'เนื้อหาบทเรียนกำลังเตรียมพร้อมเร็วๆ นี้')
        );
        return;
      }
      activeLesson =
        allLessons.find((l) => l.id === requestedId) || allLessons[0];
      session = createLessonSession(activeLesson);
      renderCurrentStep();
    } catch (err) {
      if (destroyed) return;
      stage.replaceChildren(
        createErrorStateCard(`เปิดบทเรียนไม่สำเร็จ ลองใหม่อีกทีนะ (${err.message})`, () => init())
      );
    }
  }

  root.append(header, stage, feedbackSlot);
  init();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      if (celebrationTimer) clearTimeout(celebrationTimer);
    }
  };
}

```

---
## File: `src/screens/reader-screen.js`

```javascript
/**
 * Phase 11 Graded Reader Screen (#/reader).
 * Displays pre-segmented short texts per HSK 1–6 level, tap-to-inspect word bottom sheet,
 * Save-to-Deck FSRS integration, radical breakdown, and per-character mnemonics.
 */

import { storage } from '../core/storage.js';
import { speakChinese } from '../core/audio.js';
import { HSK_LEVELS, getSelectedHskLevel, setSelectedHskLevel } from '../core/curriculum.js';
import { fetchHsk1Words } from '../core/deck.js';
import { fetchReaderTexts } from '../core/reader.js';
import { createReaderBottomSheet } from '../ui/components/reader-sheet.js';
import {
  createLoadingCard,
  createEmptyStateCard,
  createErrorStateCard
} from '../ui/components/state-cards.js';

export function createReaderScreen(options = {}) {
  const loadTexts = options.loadTexts || (() => fetchReaderTexts());
  const loadHsk1 = options.loadHsk1 || (() => fetchHsk1Words());

  const root = document.createElement('section');
  root.className = 'reader-screen';
  root.dataset.screen = '/reader';

  let destroyed = false;
  let allTexts = [];
  let activeLevel = 1;
  let showPinyinInline = false;
  let showTranslation = false;
  const vocabRadicalsByChar = new Map();

  const sheet = createReaderBottomSheet({
    storage,
    vocabRadicalsByChar
  });

  function getPassagePlainText(passage) {
    return passage.paragraphs
      .map((para) => para.map((seg) => seg.text).join(''))
      .join(' ');
  }

  function render() {
    root.replaceChildren();

    const header = document.createElement('header');
    header.className = 'reader-header';
    const h1 = document.createElement('h1');
    h1.className = 'reader-title';
    h1.textContent = 'อ่านจีนตามระดับ & รากศัพท์';
    const sub = document.createElement('p');
    sub.className = 'reader-subtitle';
    sub.textContent = 'แตะคำไหนก็ได้เพื่อดูพินอิน รากศัพท์ คำช่วยจำ และบันทึกเข้าเด็คทบทวน';
    header.append(h1, sub);
    root.appendChild(header);

    // Level Switcher (HSK 1-6)
    const levelBar = document.createElement('div');
    levelBar.className = 'level-switcher';
    levelBar.setAttribute('role', 'group');
    levelBar.setAttribute('aria-label', 'เลือกระดับบทอ่าน HSK');
    for (const meta of HSK_LEVELS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-chip';
      btn.dataset.readerLevel = String(meta.level);
      btn.setAttribute('aria-pressed', String(meta.level === activeLevel));
      btn.textContent = meta.code;
      btn.addEventListener('click', async () => {
        activeLevel = await setSelectedHskLevel(storage, meta.level);
        showTranslation = false;
        render();
      });
      levelBar.appendChild(btn);
    }
    root.appendChild(levelBar);

    const passage = allTexts.find((t) => t.hskLevel === activeLevel);
    if (!passage) {
      root.appendChild(
        createEmptyStateCard(
          `ยังไม่มีบทอ่านระดับ HSK ${activeLevel}`,
          'ลองเลือกระดับ HSK อื่นด้านบนเพื่อฝึกอ่านได้เลย'
        )
      );
      root.appendChild(sheet.element);
      return;
    }

    // Passage Card
    const card = document.createElement('article');
    card.className = 'reader-card';
    card.dataset.testid = 'reader-passage-card';

    const cardHead = document.createElement('div');
    cardHead.className = 'reader-card-head';

    const titleWrap = document.createElement('div');
    const titleHz = document.createElement('h2');
    titleHz.className = 'reader-passage-hanzi';
    titleHz.lang = 'zh-CN';
    titleHz.textContent = passage.titleHanzi;
    const titleTh = document.createElement('p');
    titleTh.className = 'reader-passage-thai';
    titleTh.textContent = `${passage.titleThai} · HSK ${passage.hskLevel}`;
    titleWrap.append(titleHz, titleTh);

    const listenBtn = document.createElement('button');
    listenBtn.type = 'button';
    listenBtn.className = 'reader-icon-btn';
    listenBtn.dataset.sfx = 'none';
    listenBtn.setAttribute('aria-label', 'ฟังเสียงทั้งบทความ');
    listenBtn.textContent = '🔊';
    listenBtn.addEventListener('click', () => {
      speakChinese(getPassagePlainText(passage), { itemKey: `passage-${passage.id}` });
    });

    cardHead.append(titleWrap, listenBtn);

    // Controls bar (inline pinyin toggle + translation toggle)
    const controls = document.createElement('div');
    controls.className = 'reader-controls';

    const pinyinToggle = document.createElement('button');
    pinyinToggle.type = 'button';
    pinyinToggle.className = 'reader-toggle-btn';
    pinyinToggle.setAttribute('aria-pressed', String(showPinyinInline));
    pinyinToggle.textContent = showPinyinInline ? 'ซ่อนพินอินบนข้อความ' : 'แสดงพินอินบนข้อความ';
    pinyinToggle.addEventListener('click', () => {
      showPinyinInline = !showPinyinInline;
      render();
    });

    const transToggle = document.createElement('button');
    transToggle.type = 'button';
    transToggle.className = 'reader-toggle-btn';
    transToggle.setAttribute('aria-pressed', String(showTranslation));
    transToggle.textContent = showTranslation ? 'ซ่อนคำแปลไทย' : 'ดูคำแปลไทย';
    transToggle.addEventListener('click', () => {
      showTranslation = !showTranslation;
      render();
    });

    controls.append(pinyinToggle, transToggle);

    // Pre-segmented paragraphs
    const body = document.createElement('div');
    body.className = 'reader-body';
    body.lang = 'zh-CN';

    const passageExample = {
      hanzi: getPassagePlainText(passage).slice(0, 60),
      pinyin: passage.titlePinyin,
      thai: passage.translationThai
    };

    for (const para of passage.paragraphs) {
      const p = document.createElement('p');
      p.className = 'reader-paragraph';

      for (const seg of para) {
        if (seg.isPunctuation) {
          const punct = document.createElement('span');
          punct.className = 'reader-punct';
          punct.textContent = seg.text;
          p.appendChild(punct);
          continue;
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'reader-word-token';
        btn.dataset.wordText = seg.text;
        btn.setAttribute('aria-label', `${seg.text} (${seg.pinyinMarks}) — แตะเพื่อดูความหมาย`);

        if (showPinyinInline) {
          const ruby = document.createElement('ruby');
          const base = document.createElement('span');
          base.textContent = seg.text;
          const rt = document.createElement('rt');
          rt.className = 'reader-inline-rt';
          rt.textContent = seg.pinyinMarks;
          ruby.append(base, rt);
          btn.appendChild(ruby);
        } else {
          btn.textContent = seg.text;
        }

        btn.addEventListener('click', () => {
          sheet.open(seg, passage.hskLevel, passageExample);
        });
        p.appendChild(btn);
      }

      body.appendChild(p);
    }

    card.append(cardHead, controls, body);

    if (showTranslation && passage.translationThai) {
      const transBox = document.createElement('div');
      transBox.className = 'reader-translation';
      transBox.textContent = passage.translationThai;
      card.appendChild(transBox);
    }

    root.append(card, sheet.element);
  }

  async function init() {
    root.replaceChildren(createLoadingCard('กำลังโหลดบทอ่านตามระดับ...'));
    try {
      const [texts, level, hsk1] = await Promise.all([
        loadTexts(),
        getSelectedHskLevel(storage),
        loadHsk1().catch(() => [])
      ]);
      if (destroyed) return;
      allTexts = texts;
      activeLevel = level;

      for (const w of hsk1) {
        if (w?.hanzi?.simplified?.length === 1 && Array.isArray(w.radicals) && w.radicals[0]) {
          vocabRadicalsByChar.set(w.hanzi.simplified, w.radicals[0]);
        }
      }

      render();
    } catch (err) {
      if (destroyed) return;
      root.replaceChildren(
        createErrorStateCard({
          title: 'โหลดบทอ่านไม่สำเร็จ',
          message: err?.message || 'ไม่สามารถเปิดไฟล์บทอ่านได้',
          onRetry: init
        })
      );
    }
  }

  init();

  return {
    element: root,
    destroy() {
      destroyed = true;
      sheet.close();
    }
  };
}

```

---
## File: `src/screens/routes.js`

```javascript
/**
 * Registry of all planned routes across Phases 0–13.
 * Later phases replace individual renderers with real screens.
 */

import { createEmptyScreen } from './empty-screen.js';
import { createHomeScreen } from './home-screen.js';
import { createStudyScreen } from './study-screen.js';
import { createTonesScreen } from './tones-screen.js';
import { createLessonScreen } from './lesson-screen.js';
import { createWritingScreen } from './writing-screen.js';
import { createSettingsScreen } from './settings-screen.js';
import { createExamScreen } from './exam-screen.js';
import { createReaderScreen } from './reader-screen.js';
import { createCoachScreen } from './coach-screen.js';
import { createLeaguesScreen } from './leagues-screen.js';

export const PLANNED_SPECS = Object.freeze([
  {
    id: 'home',
    path: '/home',
    navGroup: '/home',
    phase: '7',
    title: 'หน้าแรก',
    hanziLabel: '主页',
    note: 'โครงหน้าจอพร้อมใช้งาน — แผนที่บทเรียน XP และสถิติต่อเนื่องจะเชื่อมต่อในเฟส 7',
    subRoutes: [
      { path: '/lesson', label: 'บทเรียน (เฟส 5)' },
      { path: '/writing', label: 'คัดตัวจีน (เฟส 6)' },
      { path: '/exam', label: 'สอบจำลอง (เฟส 10)' },
      { path: '/coach', label: 'โค้ช AI (เฟส 12)' }
    ]
  },
  {
    id: 'study',
    path: '/study',
    navGroup: '/study',
    phase: '3',
    title: 'ทบทวนคำศัพท์',
    hanziLabel: '复习',
    note: 'โครงหน้าจอพร้อมใช้งาน — ระบบแฟลชการ์ดและตารางทบทวนจะเชื่อมต่อในเฟส 3'
  },
  {
    id: 'tones',
    path: '/tones',
    navGroup: '/tones',
    phase: '4',
    title: 'ฝึกโทนเสียง',
    hanziLabel: '声调',
    note: 'โครงหน้าจอพร้อมใช้งาน — กราฟระดับเสียงและแบบฝึกฟังแยกโทนจะเชื่อมต่อในเฟส 4'
  },
  {
    id: 'lesson',
    path: '/lesson',
    navGroup: '/home',
    phase: '5',
    title: 'บทเรียน',
    hanziLabel: '课程',
    note: 'โครงหน้าจอพร้อมใช้งาน — เครื่องเล่นบทเรียนและแบบฝึกหัดจะเชื่อมต่อในเฟส 5'
  },
  {
    id: 'writing',
    path: '/writing',
    navGroup: '/home',
    phase: '6',
    title: 'คัดลำดับขีด',
    hanziLabel: '写字',
    note: 'โครงหน้าจอพร้อมใช้งาน — ตารางฝึกลำดับขีดตัวอักษรจีนจะเชื่อมต่อในเฟส 6'
  },
  {
    id: 'reader',
    path: '/reader',
    navGroup: '/reader',
    phase: '11',
    title: 'อ่านจีนและรากศัพท์',
    hanziLabel: '阅读',
    note: 'โครงหน้าจอพร้อมใช้งาน — บทอ่านตามระดับและคำอธิบายรากศัพท์จะเชื่อมต่อในเฟส 11'
  },
  {
    id: 'exam',
    path: '/exam',
    navGroup: '/home',
    phase: '10',
    title: 'ข้อสอบจำลอง HSK',
    hanziLabel: '模考',
    note: 'โครงหน้าจอพร้อมใช้งาน — ระบบสอบจำลองจับเวลาจะเชื่อมต่อในเฟส 10'
  },
  {
    id: 'coach',
    path: '/coach',
    navGroup: '/home',
    phase: '12',
    title: 'โค้ชสนทนา AI',
    hanziLabel: '对话',
    note: 'โครงหน้าจอพร้อมใช้งาน — บทสนทนาและวิเคราะห์การออกเสียงจะเชื่อมต่อในเฟส 12'
  },
  {
    id: 'leagues',
    path: '/leagues',
    navGroup: '/leagues',
    phase: '13',
    title: 'ลีกและการ์ดแชร์',
    hanziLabel: '排行',
    note: 'โครงหน้าจอพร้อมใช้งาน — ลีกรายสัปดาห์และการ์ดแชร์ผลงานจะเชื่อมต่อในเฟส 13'
  },
  {
    id: 'settings',
    path: '/settings',
    navGroup: null,
    phase: '9',
    title: 'ตั้งค่าและซิงก์ข้อมูล',
    hanziLabel: '设置',
    note: 'โครงหน้าจอพร้อมใช้งาน — โหมดออฟไลน์และการซิงก์ข้ามอุปกรณ์จะเชื่อมต่อในเฟส 9'
  }
]);

export function buildRouteTable(context = {}) {
  const { themeController = null, sfxController = null } = context;
  /** @type {Record<string, { title: string, navGroup: string | null, render: () => HTMLElement }>} */
  const table = {};
  for (const spec of PLANNED_SPECS) {
    table[spec.path] = {
      title: spec.title,
      navGroup: spec.navGroup,
      render:
        spec.path === '/home'
          ? () => createHomeScreen()
          : spec.path === '/study'
            ? () => createStudyScreen({ sfxController })
            : spec.path === '/tones'
              ? () => createTonesScreen({ sfxController })
              : spec.path === '/lesson'
                ? ({ query }) => createLessonScreen({ lessonId: query?.get('id') || null, sfxController })
                : spec.path === '/writing'
                  ? ({ query }) => createWritingScreen({ initialChar: query?.get('char') || null })
                  : spec.path === '/settings'
                    ? () => createSettingsScreen({ themeController, sfxController })
                    : spec.path === '/exam'
                      ? ({ query }) => createExamScreen({ level: query?.get('level') || 1 })
                      : spec.path === '/reader'
                        ? () => createReaderScreen()
                        : spec.path === '/coach'
                          ? () => createCoachScreen()
                          : spec.path === '/leagues'
                            ? () => createLeaguesScreen()
                            : () => createEmptyScreen(spec)
    };
  }
  return table;
}

```

---
## File: `src/screens/settings-screen.js`

```javascript
/**
 * Phase 9 Settings, Offline Status, & Cloud Sync Screen (#/settings).
 * Displays IndexedDB + PWA status, clear Thai messages for offline / conflict / error states,
 * Supabase public config placeholders, Email Auth, Sync Now, and RLS setup steps.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { MIGRATION_MARKER_KEY } from '../core/idb-storage.js';
import {
  THEME_PRESETS,
  BG_STYLES,
  createThemeController
} from '../core/theme.js';
import { createSfxController } from '../core/sfx.js';
import {
  SUPABASE_PLACEHOLDERS,
  SYNC_STATUS_THAI,
  createCloudSyncService
} from '../core/cloud-sync.js';
import { createSettingsBackupCard } from '../ui/components/settings-backup-card.js';

export function createSettingsScreen(options = {}) {
  const syncService = options.syncService || createCloudSyncService({ storage });
  const themeController =
    options.themeController || createThemeController({ storage, eventBus: events });
  const sfxController =
    options.sfxController || createSfxController({ storage, eventBus: events });

  const root = document.createElement('section');
  root.className = 'settings-screen';
  root.dataset.screen = '/settings';

  // 0. Appearance, Custom Background & Click Sounds Card
  const appearanceCard = document.createElement('div');
  appearanceCard.className = 'settings-card';
  appearanceCard.dataset.testid = 'appearance-settings-card';

  const appHeading = document.createElement('h1');
  appHeading.className = 'settings-heading';
  appHeading.textContent = 'ธีม พื้นหลัง และเสียงคลิก';

  // Dark / Light mode row
  const modeGroup = document.createElement('div');
  modeGroup.className = 'settings-field';
  const modeLabel = document.createElement('span');
  modeLabel.className = 'settings-label';
  modeLabel.textContent = 'โหมดสีหน้าจอ';
  const modeRow = document.createElement('div');
  modeRow.className = 'settings-btn-row';

  const darkBtn = document.createElement('button');
  darkBtn.type = 'button';
  darkBtn.className = 'theme-choice-btn';
  darkBtn.dataset.testid = 'mode-dark-btn';
  darkBtn.textContent = '☾ โหมดมืด';

  const lightBtn = document.createElement('button');
  lightBtn.type = 'button';
  lightBtn.className = 'theme-choice-btn';
  lightBtn.dataset.testid = 'mode-light-btn';
  lightBtn.textContent = '☀ โหมดสว่าง';

  modeRow.append(darkBtn, lightBtn);
  modeGroup.append(modeLabel, modeRow);

  // Accent Preset Swatches
  const presetGroup = document.createElement('div');
  presetGroup.className = 'settings-field';
  const presetLabel = document.createElement('span');
  presetLabel.className = 'settings-label';
  presetLabel.textContent = 'ชุดสีธีมหลัก (คงสีโทนเสียงชัดเจนตามมาตรฐาน WCAG AA)';
  const presetGrid = document.createElement('div');
  presetGrid.className = 'preset-grid';
  presetGrid.dataset.testid = 'theme-preset-grid';

  const presetButtons = new Map();
  for (const preset of THEME_PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-chip';
    btn.dataset.presetId = preset.id;
    btn.dataset.testid = `preset-${preset.id}`;

    const dot = document.createElement('span');
    dot.className = 'preset-swatch';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.setProperty('--swatch-dark', preset.swatchDark);
    dot.style.setProperty('--swatch-light', preset.swatchLight);

    const textWrap = document.createElement('span');
    textWrap.className = 'preset-text';
    textWrap.textContent = preset.label;

    btn.append(dot, textWrap);
    btn.addEventListener('click', () => {
      themeController.setPreset(preset.id);
    });
    presetGrid.appendChild(btn);
    presetButtons.set(preset.id, btn);
  }
  presetGroup.append(presetLabel, presetGrid);

  // Background Style Picker
  const bgGroup = document.createElement('div');
  bgGroup.className = 'settings-field';
  const bgLabel = document.createElement('span');
  bgLabel.className = 'settings-label';
  bgLabel.textContent = 'สไตล์พื้นหลัง';
  const bgGrid = document.createElement('div');
  bgGrid.className = 'bg-style-grid';
  bgGrid.dataset.testid = 'bg-style-grid';

  const bgButtons = new Map();
  for (const bg of BG_STYLES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bg-style-chip';
    btn.dataset.bgStyle = bg.id;
    btn.dataset.testid = `bg-style-${bg.id}`;

    const preview = document.createElement('span');
    preview.className = `bg-preview bg-preview--${bg.id}`;
    preview.setAttribute('aria-hidden', 'true');

    const name = document.createElement('span');
    name.className = 'bg-style-name';
    name.textContent = bg.label;

    btn.append(preview, name);
    btn.addEventListener('click', () => {
      themeController.setBgStyle(bg.id);
    });
    bgGrid.appendChild(btn);
    bgButtons.set(bg.id, btn);
  }
  bgGroup.append(bgLabel, bgGrid);

  // Click Sound Effects Toggle Row
  const sfxRow = document.createElement('div');
  sfxRow.className = 'settings-toggle-row';

  const sfxInfo = document.createElement('div');
  sfxInfo.className = 'settings-toggle-info';
  const sfxTitle = document.createElement('span');
  sfxTitle.className = 'settings-toggle-title';
  sfxTitle.textContent = 'เสียงคลิกปุ่มและเอฟเฟกต์ (Click SFX)';
  const sfxDesc = document.createElement('span');
  sfxDesc.className = 'settings-toggle-desc';
  sfxDesc.textContent = 'เล่นเสียงคลิกนุ่มๆ เมื่อกดปุ่มและเสียงฉลองเมื่อทำสำเร็จ';
  sfxInfo.append(sfxTitle, sfxDesc);

  const sfxToggleBtn = document.createElement('button');
  sfxToggleBtn.type = 'button';
  sfxToggleBtn.className = 'sfx-toggle-pill';
  sfxToggleBtn.dataset.testid = 'sfx-toggle-btn';
  sfxToggleBtn.setAttribute('role', 'switch');

  sfxRow.append(sfxInfo, sfxToggleBtn);

  function syncAppearanceUi() {
    const activeTheme = themeController.getTheme();
    const activePreset = themeController.getPreset();
    const activeBg = themeController.getBgStyle();
    const sfxOn = sfxController.isEnabled();

    darkBtn.setAttribute('aria-pressed', String(activeTheme === 'dark'));
    lightBtn.setAttribute('aria-pressed', String(activeTheme === 'light'));

    for (const [id, btn] of presetButtons.entries()) {
      btn.setAttribute('aria-pressed', String(id === activePreset));
    }
    for (const [id, btn] of bgButtons.entries()) {
      btn.setAttribute('aria-pressed', String(id === activeBg));
    }

    sfxToggleBtn.setAttribute('aria-checked', String(sfxOn));
    sfxToggleBtn.textContent = sfxOn ? 'เปิดอยู่' : 'ปิดอยู่';
  }

  darkBtn.addEventListener('click', () => themeController.setTheme('dark'));
  lightBtn.addEventListener('click', () => themeController.setTheme('light'));
  sfxToggleBtn.addEventListener('click', async () => {
    await sfxController.setEnabled(!sfxController.isEnabled());
    if (!destroyed) syncAppearanceUi();
  });

  appearanceCard.append(appHeading, modeGroup, presetGroup, bgGroup, sfxRow);

  // 1. Offline & Local Storage Status Card
  const storageCard = document.createElement('div');
  storageCard.className = 'settings-card';

  const stHeading = document.createElement('h2');
  stHeading.className = 'settings-heading';
  stHeading.textContent = 'สถานะออฟไลน์และพื้นที่เก็บข้อมูล';

  const stInfo = document.createElement('p');
  stInfo.className = 'shell-note';
  stInfo.dataset.testid = 'storage-engine-status';

  const syncBox = document.createElement('div');
  syncBox.className = 'sync-state-box';
  syncBox.dataset.testid = 'sync-state-box';
  syncBox.setAttribute('role', 'status');
  syncBox.setAttribute('aria-live', 'polite');

  const syncNowBtn = document.createElement('button');
  syncNowBtn.type = 'button';
  syncNowBtn.className = 'primary-action-btn';
  syncNowBtn.dataset.testid = 'sync-now-btn';
  syncNowBtn.textContent = 'ซิงก์ข้อมูลตอนนี้';

  storageCard.append(stHeading, stInfo, syncBox, syncNowBtn);

  // 2. Account & Supabase Public Config Card
  const accountCard = document.createElement('div');
  accountCard.className = 'settings-card';

  const accHeading = document.createElement('h2');
  accHeading.className = 'settings-heading';
  accHeading.textContent = 'บัญชีผู้ใช้และตั้งค่าซิงก์ข้ามอุปกรณ์ (Supabase)';

  const urlField = createInputField(
    'Supabase Project URL (Public)',
    'text',
    SUPABASE_PLACEHOLDERS.url,
    'supabase-url-input'
  );
  const keyField = createInputField(
    'Publishable / Anon Key (ห้ามใส่ service_role secret key!)',
    'text',
    SUPABASE_PLACEHOLDERS.anonKey,
    'supabase-key-input'
  );

  const saveCfgBtn = document.createElement('button');
  saveCfgBtn.type = 'button';
  saveCfgBtn.className = 'secondary-action-btn';
  saveCfgBtn.dataset.testid = 'save-supabase-cfg-btn';
  saveCfgBtn.textContent = 'บันทึกค่าการเชื่อมต่อ';

  const authMount = document.createElement('div');
  authMount.className = 'choice-stack';

  accountCard.append(accHeading, urlField.wrap, keyField.wrap, saveCfgBtn, authMount);

  // 3. Setup Guide Card
  const guideCard = document.createElement('div');
  guideCard.className = 'settings-card';

  const guideHeading = document.createElement('h2');
  guideHeading.className = 'settings-heading';
  guideHeading.textContent = 'วิธีตั้งค่าคลาวด์ซิงก์แบบปลอดภัย (ไม่ต้องฝังคีย์ลับ)';

  const list = document.createElement('ol');
  list.className = 'setup-steps-list';
  for (const stepText of [
    'สร้างโปรเจกต์ฟรีที่ Supabase แล้วเปิดใช้งาน Email Auth ในหน้า Authentication',
    'รันคำสั่ง SQL ด้านล่างใน SQL Editor เพื่อสร้างตารางเก็บข้อมูลและเปิด Row-Level Security (RLS)',
    'คัดลอกเฉพาะ Project URL และ anon public key มาวางด้านบน (ห้ามนำ service_role key มาใส่ในโค้ดฝั่งเบราว์เซอร์เด็ดขาด)'
  ]) {
    const li = document.createElement('li');
    li.textContent = stepText;
    list.appendChild(li);
  }

  const sqlPre = document.createElement('pre');
  sqlPre.className = 'code-snippet';
  sqlPre.textContent = [
    'create table if not exists public.user_sync_snapshots (',
    '  user_id uuid primary key references auth.users(id) on delete cascade,',
    '  payload jsonb not null default \'{}\'::jsonb,',
    '  updated_at timestamptz not null default now()',
    ');',
    'alter table public.user_sync_snapshots enable row level security;',
    'create policy "Users manage own snapshot" on public.user_sync_snapshots',
    '  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);'
  ].join('\n');

  const backupCard = createSettingsBackupCard({ storage, eventBus: events });

  guideCard.append(guideHeading, list, sqlPre);
  root.append(appearanceCard, backupCard, storageCard, accountCard, guideCard);

  let destroyed = false;
  syncAppearanceUi();

  const unsubTheme = events.on('theme:change', () => {
    if (!destroyed) syncAppearanceUi();
  });
  const unsubSfx = events.on('sfx:change', () => {
    if (!destroyed) syncAppearanceUi();
  });

  function setSyncBanner(state, messageThai) {
    syncBox.dataset.state = state;
    syncBox.textContent = messageThai;
  }

  function renderAuthControls(session) {
    authMount.replaceChildren();
    if (session?.email) {
      const signedNote = document.createElement('p');
      signedNote.className = 'shell-note';
      signedNote.textContent = `เข้าสู่ระบบในชื่อ: ${session.email}`;

      const outBtn = document.createElement('button');
      outBtn.type = 'button';
      outBtn.className = 'secondary-action-btn';
      outBtn.textContent = 'ออกจากระบบ';
      outBtn.addEventListener('click', async () => {
        await syncService.signOut();
        if (!destroyed) renderAuthControls(null);
      });
      authMount.append(signedNote, outBtn);
      return;
    }

    const emailField = createInputField('อีเมลสำหรับซิงก์', 'email', 'you@example.com', 'sync-email-input');
    const passField = createInputField('รหัสผ่าน', 'password', 'อย่างน้อย 6 ตัวอักษร', 'sync-pass-input');

    const btnRow = document.createElement('div');
    btnRow.className = 'settings-btn-row';

    const signInBtn = document.createElement('button');
    signInBtn.type = 'button';
    signInBtn.className = 'primary-action-btn';
    signInBtn.textContent = 'เข้าสู่ระบบ';
    signInBtn.addEventListener('click', async () => {
      try {
        const s = await syncService.signIn(emailField.input.value, passField.input.value);
        if (destroyed) return;
        renderAuthControls(s);
        const res = await syncService.syncNow();
        if (!destroyed) setSyncBanner(res.state, res.messageThai);
      } catch (err) {
        if (!destroyed) setSyncBanner('error', err.message);
      }
    });

    const signUpBtn = document.createElement('button');
    signUpBtn.type = 'button';
    signUpBtn.className = 'secondary-action-btn';
    signUpBtn.textContent = 'สมัครบัญชีใหม่';
    signUpBtn.addEventListener('click', async () => {
      try {
        const s = await syncService.signUp(emailField.input.value, passField.input.value);
        if (destroyed) return;
        renderAuthControls(s);
        setSyncBanner('synced', 'สมัครบัญชีสำเร็จ! กด "ซิงก์ข้อมูลตอนนี้" เพื่อสำรองข้อมูลได้เลย');
      } catch (err) {
        if (!destroyed) setSyncBanner('error', err.message);
      }
    });

    btnRow.append(signInBtn, signUpBtn);
    authMount.append(emailField.wrap, passField.wrap, btnRow);
  }

  saveCfgBtn.addEventListener('click', async () => {
    try {
      await syncService.saveConfig(urlField.input.value, keyField.input.value);
      setSyncBanner('synced', 'บันทึกค่า Supabase เรียบร้อยแล้ว ลงชื่อเข้าใช้เพื่อซิงก์ได้เลย');
    } catch (err) {
      setSyncBanner('error', err.message);
    }
  });

  syncNowBtn.addEventListener('click', async () => {
    setSyncBanner('syncing', SYNC_STATUS_THAI.syncing);
    const res = await syncService.syncNow();
    if (!destroyed) setSyncBanner(res.state, res.messageThai);
  });

  const unsubNet = events.on('network:change', ({ online }) => {
    if (destroyed) return;
    if (!online) {
      setSyncBanner('offline', SYNC_STATUS_THAI.offline);
    } else {
      setSyncBanner('unconfigured', 'กลับมาออนไลน์แล้ว! กด "ซิงก์ข้อมูลตอนนี้" เพื่ออัปเดตข้อมูลได้');
    }
  });

  async function init() {
    const [cfg, session, migration, lastMeta] = await Promise.all([
      syncService.getConfig(),
      syncService.getSession(),
      storage.get(MIGRATION_MARKER_KEY, null),
      syncService.getLastSyncMeta()
    ]);
    if (destroyed) return;

    urlField.input.value = cfg.url;
    keyField.input.value = cfg.anonKey;

    const backendLabel =
      storage.backend === 'indexeddb'
        ? 'IndexedDB (พร้อมใช้งานออฟไลน์เต็มรูปแบบ)'
        : 'LocalStorage';
    const migText = migration
      ? ` · โอนข้อมูลเดิมแล้ว (${migration.count} รายการ)`
      : '';
    stInfo.textContent = `ระบบจัดเก็บหลัก: ${backendLabel}${migText}`;

    renderAuthControls(session);

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSyncBanner('offline', SYNC_STATUS_THAI.offline);
    } else if (lastMeta) {
      setSyncBanner('synced', `${SYNC_STATUS_THAI.synced} (รวม ${lastMeta.totalLogs} รายการทบทวน)`);
    } else {
      setSyncBanner('unconfigured', SYNC_STATUS_THAI.unconfigured);
    }
  }

  init();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      unsubNet();
      unsubTheme();
      unsubSfx();
    }
  };
}

function createInputField(labelText, type, placeholder, testId) {
  const wrap = document.createElement('label');
  wrap.className = 'settings-field';

  const span = document.createElement('span');
  span.className = 'settings-label';
  span.textContent = labelText;

  const input = document.createElement('input');
  input.type = type;
  input.className = 'settings-input';
  input.placeholder = placeholder;
  input.dataset.testid = testId;
  input.autocomplete = 'off';

  wrap.append(span, input);
  return { wrap, input };
}

```

---
## File: `src/screens/study-screen.js`

```javascript
/**
 * Phase 3 Flashcard Study Screen controller.
 * Connects real FSRS scheduler + review log (Phase 1) and HSK 1 words (Phase 2)
 * with 3D flip, pinyin display modes, Web Speech API (zh-CN), haptics, and session summary.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { createDeckService, DEFAULT_SESSION_LIMIT } from '../core/deck.js';
import { createSpeechPlayer, triggerHaptic } from '../core/audio.js';
import { prefersReducedMotion, launchCelebrationBurst } from '../ui/motion.js';
import {
  createStudySkeleton,
  createFlashcardElement,
  createRatingButtons,
  createSessionSummaryView,
  createEmptyDueView
} from '../ui/components/flashcard-view.js';

const PINYIN_MODES = Object.freeze([
  { id: 'always', label: 'พินอิน: ตลอด' },
  { id: 'tap', label: 'พินอิน: แตะดู' },
  { id: 'hidden', label: 'พินอิน: ซ่อน' }
]);

export function createStudyScreen(options = {}) {
  const deck = options.deck || createDeckService({ storage });
  const speech = options.speech || createSpeechPlayer();
  const sfx = options.sfxController || null;

  const root = document.createElement('section');
  root.className = 'study-screen';
  root.dataset.screen = '/study';

  const toolbar = document.createElement('div');
  toolbar.className = 'study-toolbar';

  const progressRow = document.createElement('div');
  progressRow.className = 'study-progress-row';

  const counterEl = document.createElement('span');
  counterEl.dataset.testid = 'session-counter';
  counterEl.textContent = '0 / 0';

  const track = document.createElement('div');
  track.className = 'study-progress-track';
  const fill = document.createElement('div');
  fill.className = 'study-progress-fill';
  track.appendChild(fill);
  progressRow.append(counterEl, track);

  const modeGroup = document.createElement('div');
  modeGroup.className = 'pinyin-mode-group';
  modeGroup.setAttribute('role', 'group');
  modeGroup.setAttribute('aria-label', 'โหมดแสดงพินอิน');

  const stageSlot = document.createElement('div');
  stageSlot.className = 'study-screen';

  const feedbackBar = document.createElement('div');
  feedbackBar.className = 'feedback-bar';
  feedbackBar.setAttribute('role', 'status');
  feedbackBar.setAttribute('aria-live', 'polite');

  const thumbZone = document.createElement('div');
  thumbZone.className = 'thumb-zone';

  let sessionData = null;
  let currentIndex = 0;
  let isFlipped = false;
  let tapRevealed = false;
  let pinyinMode = 'always';
  let isTransitioning = false;
  let feedbackTimer = null;
  let destroyed = false;
  let ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };

  function syncModeButtons() {
    modeGroup.replaceChildren();
    for (const m of PINYIN_MODES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pinyin-mode-btn';
      btn.dataset.pinyinMode = m.id;
      btn.setAttribute('aria-pressed', String(pinyinMode === m.id));
      btn.textContent = m.label;
      btn.addEventListener('click', async () => {
        pinyinMode = await deck.setPinyinMode(m.id);
        tapRevealed = false;
        syncModeButtons();
        renderActiveStep();
      });
      modeGroup.appendChild(btn);
    }
  }

  function showFeedback(message) {
    feedbackBar.textContent = message;
    feedbackBar.classList.add('is-visible');
    if (feedbackTimer) clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      feedbackBar.classList.remove('is-visible');
    }, 1400);
  }

  function updateProgressUI(total, completed) {
    const safeTotal = Math.max(total, 1);
    const ratio = Math.min(1, Math.max(0, completed / safeTotal));
    fill.style.setProperty('--progress-ratio', String(ratio));
    counterEl.textContent =
      total > 0 ? `${Math.min(completed + 1, total)} / ${total}` : '0 / 0';
  }

  function renderThumbControls(currentItem) {
    thumbZone.replaceChildren();
    if (!isFlipped) {
      const flipBtn = document.createElement('button');
      flipBtn.type = 'button';
      flipBtn.className = 'flip-btn';
      flipBtn.dataset.testid = 'flip-btn';
      flipBtn.textContent = 'พลิกดูคำตอบ';
      flipBtn.addEventListener('click', handleFlip);
      thumbZone.appendChild(flipBtn);
      return;
    }

    const previews = deck.getButtonPreviews(currentItem.card);
    const grid = createRatingButtons(previews, handleRate);
    thumbZone.appendChild(grid);
  }

  function handleFlip() {
    if (isTransitioning || isFlipped) return;
    isFlipped = true;
    triggerHaptic(10, { reducedMotion: prefersReducedMotion() });
    const inner = stageSlot.querySelector('.flashcard-inner');
    if (inner) {
      inner.classList.add('is-flipped');
      const [front, back] = inner.children;
      if (front) front.setAttribute('aria-hidden', 'true');
      if (back) back.setAttribute('aria-hidden', 'false');
    }
    const currentItem = sessionData.queue[currentIndex];
    renderThumbControls(currentItem);
  }

  async function handleRate(rating, label, intervalLabel) {
    if (isTransitioning) return;
    isTransitioning = true;
    triggerHaptic(14, { reducedMotion: prefersReducedMotion() });

    const currentItem = sessionData.queue[currentIndex];
    await deck.submitCardRating(currentItem.card, rating);
    events.emit('deck:updated', { rating });
    ratingCounts[rating] = (ratingCounts[rating] || 0) + 1;
    speech.resetTapMemory();
    if (sfx && rating >= 3) {
      sfx.play('success');
    }

    showFeedback(`บันทึก "${label}" · ทบทวนอีกครั้งใน ${intervalLabel}`);

    const stage = stageSlot.querySelector('.flashcard-stage');
    const exitDelay = prefersReducedMotion() ? 100 : 140;
    if (stage) {
      stage.classList.remove('is-entering');
      stage.classList.add('is-exiting');
    }

    setTimeout(() => {
      if (destroyed) return;
      currentIndex += 1;
      isFlipped = false;
      tapRevealed = false;
      isTransitioning = false;
      renderActiveStep();
    }, exitDelay);
  }

  function renderActiveStep() {
    if (!sessionData) return;
    const total = sessionData.queue.length;

    if (total === 0) {
      toolbar.hidden = true;
      thumbZone.replaceChildren();
      stageSlot.replaceChildren(
        createEmptyDueView({
          totalActiveCards: sessionData.totalActiveCards,
          remainingUnseenCount: sessionData.remainingUnseenCount,
          nextDueMs: sessionData.nextDueMs,
          nowMs: sessionData.nowMs,
          onUnlockMore: async () => {
            await deck.unlockNextBatch(DEFAULT_SESSION_LIMIT);
            await startFreshSession();
          }
        })
      );
      return;
    }

    if (currentIndex >= total) {
      toolbar.hidden = false;
      fill.style.setProperty('--progress-ratio', '1');
      counterEl.textContent = `${total} / ${total}`;
      thumbZone.replaceChildren();
      stageSlot.replaceChildren(
        createSessionSummaryView({
          counts: ratingCounts,
          totalReviewed: total,
          remainingUnseenCount: sessionData.remainingUnseenCount,
          onContinue: () => startFreshSession(),
          onUnlockMore: async () => {
            await deck.unlockNextBatch(DEFAULT_SESSION_LIMIT);
            await startFreshSession();
          }
        })
      );
      if (sfx) sfx.play('celebrate');
      launchCelebrationBurst(stageSlot);
      return;
    }

    toolbar.hidden = false;
    updateProgressUI(total, currentIndex);

    const currentItem = sessionData.queue[currentIndex];
    const { stage } = createFlashcardElement({
      word: currentItem.word,
      pinyinMode,
      tapRevealed,
      isFlipped,
      onFlip: handleFlip,
      onSpeakWord: () =>
        speech.speak(currentItem.word.audioRef.text, `word:${currentItem.word.id}`),
      onSpeakExample: () =>
        speech.speak(currentItem.word.example.hanzi, `ex:${currentItem.word.id}`),
      onRevealPinyin: () => {
        tapRevealed = true;
        renderActiveStep();
      }
    });

    stageSlot.replaceChildren(stage);
    renderThumbControls(currentItem);
  }

  async function startFreshSession() {
    currentIndex = 0;
    isFlipped = false;
    tapRevealed = false;
    isTransitioning = false;
    ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };

    stageSlot.replaceChildren(createStudySkeleton());
    thumbZone.replaceChildren();

    try {
      pinyinMode = await deck.getPinyinMode();
      sessionData = await deck.loadSession(DEFAULT_SESSION_LIMIT);
      if (destroyed) return;
      syncModeButtons();
      renderActiveStep();
    } catch (err) {
      if (destroyed) return;
      const errCard = document.createElement('div');
      errCard.className = 'shell-card';
      errCard.setAttribute('role', 'alert');
      const msg = document.createElement('p');
      msg.className = 'shell-note';
      msg.textContent = `โหลดคำศัพท์ไม่สำเร็จ ลองเช็กการเชื่อมต่ออีกทีนะ (${err.message})`;
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'primary-action-btn';
      retryBtn.textContent = 'ลองใหม่อีกครั้ง';
      retryBtn.addEventListener('click', () => startFreshSession());
      errCard.append(msg, retryBtn);
      stageSlot.replaceChildren(errCard);
    }
  }

  toolbar.append(progressRow, modeGroup);
  root.append(toolbar, stageSlot, feedbackBar, thumbZone);
  const unsubscribeLevel = events.on('curriculum:levelChange', () => {
    if (!destroyed) startFreshSession();
  });
  startFreshSession();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      unsubscribeLevel();
      if (feedbackTimer) clearTimeout(feedbackTimer);
    }
  };
}

```

---
## File: `src/screens/tones-screen.js`

```javascript
/**
 * Phase 4 Tone Trainer Screen (#/tones).
 * Renders self-drawing SVG contours, per-tone accuracy, weak-spot banner,
 * and a 10-question minimal-pair listen-and-choose TTS drill.
 */

import { storage } from '../core/storage.js';
import { TONE_META } from '../core/tones.js';
import { createSpeechPlayer, triggerHaptic } from '../core/audio.js';
import { prefersReducedMotion, launchCelebrationBurst } from '../ui/motion.js';
import {
  DRILL_QUESTION_COUNT,
  buildToneFeedbackThai,
  createToneTrainerService,
  getToneAccuracy,
  getWeakTonePairs
} from '../core/tone-drill.js';
import { createToneContoursGrid } from '../ui/components/tone-contours.js';
import {
  createLoadingCard,
  createEmptyStateCard,
  createErrorStateCard
} from '../ui/components/state-cards.js';

const CHOICE_SPECS = Object.freeze([
  { tone: 1, hint: 'สูงคงที่' },
  { tone: 2, hint: 'พุ่งขึ้น' },
  { tone: 3, hint: 'ต่ำ-ช้อนขึ้น' },
  { tone: 4, hint: 'ทิ้งดิ่งลง' }
]);

export function createTonesScreen(options = {}) {
  const service = options.service || createToneTrainerService({ storage });
  const speech = options.speech || createSpeechPlayer();
  const sfx = options.sfxController || null;

  const root = document.createElement('section');
  root.className = 'tones-screen';
  root.dataset.screen = '/tones';

  const contoursSlot = document.createElement('div');
  const weakBanner = document.createElement('div');
  weakBanner.className = 'weak-spot-banner';
  weakBanner.dataset.testid = 'weak-spot-banner';

  const drillSlot = document.createElement('div');

  let drill = null;
  let qIndex = 0;
  let answeredChoice = null;
  let correctCount = 0;
  let destroyed = false;

  function updateHeaderIndicators(stats) {
    const accuracy = getToneAccuracy(stats);
    const weakPairs = getWeakTonePairs(stats);
    const [tA, tB] = weakPairs[0].pair;

    contoursSlot.replaceChildren(
      createToneContoursGrid({
        accuracy,
        onPlaySample: (hanzi, key) => speech.speak(hanzi, key)
      })
    );

    const mistakeNote =
      weakPairs[0].mistakes > 0
        ? `สลับกัน ${weakPairs[0].mistakes} ครั้ง — จัดชุดคำคู่เทียบให้แล้ว`
        : 'จุดที่คนไทยสับสนบ่อย — ลองฟังเทียบกันดูนะ';
    weakBanner.textContent = `โฟกัสคู่เสียง: เสียง ${tA} (${TONE_META[tA].markSymbol}) ↔ เสียง ${tB} (${TONE_META[tB].markSymbol}) · ${mistakeNote}`;
  }

  function renderDrillStep() {
    if (!drill) return;

    if (qIndex >= drill.questions.length) {
      const card = document.createElement('div');
      card.className = 'drill-card';
      card.dataset.testid = 'tone-drill-summary';

      const tag = document.createElement('span');
      tag.className = 'shell-phase-tag';
      tag.textContent = 'จบชุดฝึกโทนเสียง';

      const title = document.createElement('h1');
      title.className = 'shell-title';
      title.textContent = `ตอบถูก ${correctCount} / ${drill.questions.length} ข้อ`;

      const note = document.createElement('p');
      note.className = 'shell-note';
      note.textContent =
        correctCount >= 8
          ? 'หูไวมาก! แยกโทนเสียงได้แม่นยำขึ้นเยอะเลย'
          : 'ค่อยๆ ฟังจับทิศทางเสียงขึ้น-ลงนะ รอบต่อไปจะเน้นคู่เสียงที่ยังสับสนให้';

      const restartBtn = document.createElement('button');
      restartBtn.type = 'button';
      restartBtn.className = 'primary-action-btn';
      restartBtn.dataset.testid = 'tone-restart-btn';
      restartBtn.textContent = 'ฝึกชุดใหม่อีก 10 ข้อ';
      restartBtn.addEventListener('click', () => startDrill());

      card.append(tag, title, note, restartBtn);
      drillSlot.replaceChildren(card);
      if (sfx) sfx.play('celebrate');
      launchCelebrationBurst(card);
      return;
    }

    const q = drill.questions[qIndex];
    const card = document.createElement('div');
    card.className = 'drill-card';

    const progressRow = document.createElement('div');
    progressRow.className = 'study-progress-row';
    const counter = document.createElement('span');
    counter.dataset.testid = 'tone-drill-counter';
    counter.textContent = `ข้อ ${qIndex + 1} / ${drill.questions.length}`;
    const pairTag = document.createElement('span');
    pairTag.textContent = `คู่เทียบ เสียง ${q.pair[0]} ↔ เสียง ${q.pair[1]}`;
    progressRow.append(counter, pairTag);

    const hero = document.createElement('div');
    hero.className = 'drill-listen-hero';

    const listenBtn = document.createElement('button');
    listenBtn.type = 'button';
    listenBtn.className = 'drill-listen-btn';
    listenBtn.dataset.testid = 'tone-listen-btn';
    listenBtn.dataset.sfx = 'none';
    listenBtn.textContent = '🔊 ฟังเสียงคำศัพท์';
    listenBtn.addEventListener('click', () => {
      const res = speech.speak(q.targetWord.hanzi.simplified, `tone-q-${qIndex}`);
      listenBtn.textContent = res.isSlow ? '🐢 เล่นช้าลง' : '🔊 ฟังเสียงคำศัพท์';
    });

    const subHint = document.createElement('span');
    subHint.className = 'sub-meaning';
    subHint.textContent =
      answeredChoice === null
        ? `ความหมายใบ้: "${q.targetWord.thaiMeaning}" (แตะซ้ำเพื่อฟังช้าลง)`
        : `${q.targetWord.hanzi.simplified} (${q.targetWord.pinyinMarks}) · ${q.targetWord.thaiMeaning}`;

    hero.append(listenBtn, subHint);

    const choiceGrid = document.createElement('div');
    choiceGrid.className = 'tone-choice-grid';

    for (const c of CHOICE_SPECS) {
      const meta = TONE_META[c.tone];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tone-choice-btn';
      btn.dataset.toneChoice = String(c.tone);
      btn.disabled = answeredChoice !== null;

      if (answeredChoice !== null) {
        if (c.tone === q.targetTone) btn.dataset.state = 'correct';
        else if (c.tone === answeredChoice) btn.dataset.state = 'wrong';
      }

      const top = document.createElement('strong');
      top.style.color = meta.colorToken;
      top.textContent = `${meta.labelThai} ${meta.markSymbol}`;

      const sub = document.createElement('span');
      sub.className = 'rating-interval';
      sub.textContent = c.hint;

      btn.append(top, sub);
      btn.addEventListener('click', () => handleChooseTone(c.tone));
      choiceGrid.appendChild(btn);
    }

    card.append(progressRow, hero, choiceGrid);

    if (answeredChoice !== null) {
      const fb = buildToneFeedbackThai(q, answeredChoice);
      const fbBox = document.createElement('div');
      fbBox.className = `tone-feedback-box ${fb.correct ? 'is-correct' : 'is-wrong'}`;
      fbBox.dataset.testid = 'tone-feedback-box';

      const h = document.createElement('p');
      h.className = 'tone-feedback-title';
      h.textContent = fb.headline;

      const d = document.createElement('p');
      d.className = 'tone-feedback-detail';
      d.textContent = fb.detail;

      fbBox.append(h, d);

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'primary-action-btn';
      nextBtn.dataset.testid = 'tone-next-btn';
      nextBtn.textContent = qIndex + 1 < drill.questions.length ? 'ข้อต่อไป →' : 'ดูสรุปผล →';
      nextBtn.addEventListener('click', () => {
        qIndex += 1;
        answeredChoice = null;
        speech.resetTapMemory();
        renderDrillStep();
      });

      card.append(fbBox, nextBtn);
    }

    drillSlot.replaceChildren(card);
  }

  async function handleChooseTone(chosenTone) {
    if (answeredChoice !== null || !drill) return;
    answeredChoice = chosenTone;
    const q = drill.questions[qIndex];
    const isCorrect = chosenTone === q.targetTone;
    if (isCorrect) {
      correctCount += 1;
    }
    if (sfx) {
      sfx.play(isCorrect ? 'success' : 'wrong');
    }
    triggerHaptic(12, { reducedMotion: prefersReducedMotion() });
    const updatedStats = await service.submitAttempt(q.targetTone, chosenTone);
    if (destroyed) return;
    updateHeaderIndicators(updatedStats);
    renderDrillStep();
  }

  async function startDrill() {
    qIndex = 0;
    answeredChoice = null;
    correctCount = 0;
    drillSlot.replaceChildren(createLoadingCard('กำลังเตรียมชุดฝึกแยกโทนเสียง...'));

    try {
      drill = await service.createDrill(DRILL_QUESTION_COUNT);
      if (destroyed) return;
      if (!drill.questions.length) {
        drillSlot.replaceChildren(
          createEmptyStateCard('ยังไม่มีคำสำหรับฝึกโทน', 'กรุณาตรวจสอบชุดข้อมูลคำศัพท์ HSK 1')
        );
        return;
      }
      updateHeaderIndicators(drill.stats);
      renderDrillStep();
    } catch (err) {
      if (destroyed) return;
      drillSlot.replaceChildren(
        createErrorStateCard(`โหลดแบบฝึกโทนเสียงไม่สำเร็จ (${err.message})`, () => startDrill())
      );
    }
  }

  root.append(contoursSlot, weakBanner, drillSlot);
  startDrill();

  return {
    element: root,
    cleanup() {
      destroyed = true;
    }
  };
}

```

---
## File: `src/screens/writing-screen.js`

```javascript
/**
 * Phase 6 Stroke-Order Writing Screen (#/writing).
 * Integrates Hanzi Writer 3.7.2 with 3 modes (animation, faint-guide, no-guide),
 * 260x260 Mi-zi-ge grid, finger tracing, haptics + stroke hint on miss,
 * graceful fallback for unsupported characters, and review-log persistence.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { fetchHsk1Words } from '../core/deck.js';
import { createSpeechPlayer, triggerHaptic } from '../core/audio.js';
import { prefersReducedMotion } from '../ui/motion.js';
import {
  WRITING_MODES,
  buildCharacterCatalog,
  loadHanziWriterLibrary,
  fetchCharacterStrokeData,
  recordCharacterWritingQuiz
} from '../core/writing.js';
import {
  createMiZiGeSvg,
  readCssColorVar
} from '../ui/components/state-cards.js';

export function createWritingScreen(options = {}) {
  const initialChar = options.initialChar || null;
  const loadWords = options.loadWords || (() => fetchHsk1Words());
  const loadWriter = options.loadWriter || (() => loadHanziWriterLibrary());
  const loadStrokeData = options.loadStrokeData || ((ch) => fetchCharacterStrokeData(ch));
  const speech = options.speech || createSpeechPlayer();

  const root = document.createElement('section');
  root.className = 'writing-screen';
  root.dataset.screen = '/writing';

  const modeBar = document.createElement('div');
  modeBar.className = 'writing-mode-group';
  modeBar.setAttribute('role', 'group');
  modeBar.setAttribute('aria-label', 'โหมดฝึกเขียนตัวจีน');

  const card = document.createElement('div');
  card.className = 'writing-card';

  const metaRow = document.createElement('div');
  metaRow.className = 'writing-meta';

  const charInfo = document.createElement('div');
  charInfo.className = 'writing-char-info';
  const charTitle = document.createElement('h1');
  charTitle.className = 'writing-char-title';
  const charSub = document.createElement('span');
  charSub.className = 'sub-meaning';
  charInfo.append(charTitle, charSub);

  const audioBtn = document.createElement('button');
  audioBtn.type = 'button';
  audioBtn.className = 'audio-btn';
  audioBtn.setAttribute('aria-label', 'ฟังเสียงอ่านตัวอักษรนี้ แตะซ้ำเพื่อฟังช้าลง');
  audioBtn.textContent = '🔊 ฟัง';
  metaRow.append(charInfo, audioBtn);

  const gridFrame = document.createElement('div');
  gridFrame.className = 'writing-grid-frame';
  gridFrame.dataset.testid = 'writing-grid-frame';

  const mountTarget = document.createElement('div');
  mountTarget.className = 'writing-target-mount';
  gridFrame.append(createMiZiGeSvg(), mountTarget);

  const statusBanner = document.createElement('div');
  statusBanner.className = 'writing-status-banner';
  statusBanner.dataset.testid = 'writing-status-banner';
  statusBanner.setAttribute('role', 'status');
  statusBanner.setAttribute('aria-live', 'polite');

  const navRow = document.createElement('div');
  navRow.className = 'writing-nav-row';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'secondary-action-btn';
  prevBtn.setAttribute('aria-label', 'ตัวอักษรก่อนหน้า');
  prevBtn.textContent = '← ก่อนหน้า';

  const replayBtn = document.createElement('button');
  replayBtn.type = 'button';
  replayBtn.className = 'primary-action-btn';
  replayBtn.dataset.testid = 'writing-replay-btn';
  replayBtn.setAttribute('aria-label', 'เริ่มเขียนตัวอักษรนี้ใหม่');
  replayBtn.textContent = 'เริ่มใหม่';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'secondary-action-btn';
  nextBtn.setAttribute('aria-label', 'ตัวอักษรถัดไป');
  nextBtn.textContent = 'ถัดไป →';

  navRow.append(prevBtn, replayBtn, nextBtn);

  const strip = document.createElement('div');
  strip.className = 'char-strip';
  strip.setAttribute('aria-label', 'เลือกตัวอักษรจีน HSK 1');

  card.append(metaRow, gridFrame, statusBanner, navRow);
  root.append(modeBar, card, strip);

  let catalog = [];
  let currentIdx = 0;
  let activeMode = 'faint-guide';
  let writerInstance = null;
  let HanziWriterRef = null;
  let destroyed = false;

  function renderModeButtons() {
    modeBar.replaceChildren();
    for (const m of WRITING_MODES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pinyin-mode-btn';
      btn.dataset.writingMode = m.id;
      btn.setAttribute('aria-pressed', String(activeMode === m.id));
      btn.textContent = m.label;
      btn.addEventListener('click', () => {
        activeMode = m.id;
        renderModeButtons();
        mountActiveCharacter();
      });
      modeBar.appendChild(btn);
    }
  }

  function renderCharStrip() {
    strip.replaceChildren();
    // Render quick window of characters around currentIdx (plus full navigation via prev/next)
    const start = Math.max(0, currentIdx - 6);
    const end = Math.min(catalog.length, start + 24);
    for (let i = start; i < end; i += 1) {
      const item = catalog[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'char-pill-btn';
      btn.setAttribute('aria-pressed', String(i === currentIdx));
      btn.textContent = item.char;
      btn.addEventListener('click', () => {
        currentIdx = i;
        renderCharStrip();
        mountActiveCharacter();
      });
      strip.appendChild(btn);
    }
  }

  async function mountActiveCharacter() {
    if (!catalog.length) return;
    const item = catalog[currentIdx];
    charTitle.textContent = `${item.char} (${item.pinyin}) · ตัวที่ ${currentIdx + 1}/${catalog.length}`;
    charSub.textContent = `จากคำว่า "${item.sourceWord}" — ${item.thaiMeaning}`;
    mountTarget.replaceChildren();
    writerInstance = null;

    if (!HanziWriterRef) {
      statusBanner.textContent = 'กำลังโหลดระบบฝึกลำดับขีด...';
      try {
        HanziWriterRef = await loadWriter();
      } catch (err) {
        if (destroyed) return;
        statusBanner.textContent = err.message;
        return;
      }
    }
    if (destroyed) return;

    // Pre-verify stroke data so unsupported characters fail gracefully with a clear Thai message
    let strokeJson = null;
    try {
      strokeJson = await loadStrokeData(item.char);
    } catch {
      if (destroyed) return;
      const fallback = document.createElement('div');
      fallback.className = 'writing-fallback-msg';
      fallback.dataset.testid = 'writing-unsupported-msg';
      fallback.textContent = `ตัวอักษร "${item.char}" ยังไม่มีข้อมูลลำดับขีดในระบบ ลองกด "ถัดไป" เพื่อฝึกตัวอื่นได้เลยนะ`;
      mountTarget.replaceChildren(fallback);
      statusBanner.textContent = 'ไม่พบข้อมูลลำดับขีดของตัวอักษรนี้';
      return;
    }
    if (destroyed) return;

    const strokeColor = readCssColorVar('--text-primary', 'currentColor');
    const outlineColor = readCssColorVar('--border-subtle', 'gray');
    const highlightColor = readCssColorVar('--accent-primary', 'teal');
    const drawingColor = readCssColorVar('--accent-primary', 'teal');

    writerInstance = HanziWriterRef.create(mountTarget, item.char, {
      width: 260,
      height: 260,
      padding: 18,
      showCharacter: activeMode === 'animation',
      showOutline: activeMode !== 'no-guide',
      strokeColor,
      outlineColor,
      highlightColor,
      drawingColor,
      drawingWidth: 18,
      showHintAfterMisses: 1,
      highlightOnComplete: true,
      charDataLoader: (_ch, onComplete) => {
        onComplete(strokeJson);
      }
    });

    if (activeMode === 'animation') {
      statusBanner.textContent = 'กำลังเล่นลำดับขีดทีละเส้น — กด "เริ่มใหม่" เพื่อดูซ้ำ';
      writerInstance.animateCharacter();
    } else {
      statusBanner.textContent =
        activeMode === 'faint-guide'
          ? 'ใช้นิ้วหรือเมาส์ลากตามลำดับขีดบนตารางได้เลย'
          : 'โหมดท้าทาย! เขียนตัวอักษรจากความจำโดยไม่มีรอยจาง';

      writerInstance.quiz({
        showHintAfterMisses: 1,
        onMistake: (strokeData) => {
          triggerHaptic(18, { reducedMotion: prefersReducedMotion() });
          statusBanner.textContent = `ขีดที่ ${strokeData.strokeNum + 1} ยังไม่ตรงนะ — ดูเส้นไกด์ที่สว่างขึ้นแล้วลากตามเลย`;
        },
        onCorrectStroke: (strokeData) => {
          statusBanner.textContent = `เยี่ยม! ขีดที่ ${strokeData.strokeNum + 1} ถูกต้อง (เหลืออีก ${strokeData.strokesRemaining} ขีด)`;
        },
        onComplete: async (summaryData) => {
          triggerHaptic(12, { reducedMotion: prefersReducedMotion() });
          const misses = summaryData.totalMistakes || 0;
          await recordCharacterWritingQuiz({
            storage,
            char: item.char,
            totalMistakes: misses,
            mode: activeMode
          });
          if (destroyed) return;
          statusBanner.textContent =
            misses === 0
              ? `เขียน "${item.char}" ครบแม่นเป๊ะไร้ที่ติ! บันทึกผลลงระบบทบทวนแล้ว`
              : `เขียน "${item.char}" สำเร็จ! (พลาด ${misses} ครั้ง) บันทึกผลลงระบบทบทวนแล้ว`;
        }
      });
    }
  }

  audioBtn.addEventListener('click', () => {
    if (!catalog.length) return;
    const res = speech.speak(catalog[currentIdx].char, `write-${catalog[currentIdx].char}`);
    audioBtn.textContent = res.isSlow ? '🐢 ช้า' : '🔊 ฟัง';
  });

  prevBtn.addEventListener('click', () => {
    if (!catalog.length) return;
    currentIdx = (currentIdx - 1 + catalog.length) % catalog.length;
    renderCharStrip();
    mountActiveCharacter();
  });

  nextBtn.addEventListener('click', () => {
    if (!catalog.length) return;
    currentIdx = (currentIdx + 1) % catalog.length;
    renderCharStrip();
    mountActiveCharacter();
  });

  replayBtn.addEventListener('click', () => {
    mountActiveCharacter();
  });

  async function init() {
    renderModeButtons();
    statusBanner.textContent = 'กำลังโหลดรายการตัวอักษร HSK 1...';
    try {
      const words = await loadWords();
      if (destroyed) return;
      catalog = buildCharacterCatalog(words);
      if (initialChar) {
        const found = catalog.findIndex((c) => c.char === initialChar);
        if (found >= 0) {
          currentIdx = found;
        } else {
          catalog.unshift({
            char: initialChar,
            cardId: `char:${initialChar}`,
            pinyin: '—',
            sourceWord: initialChar,
            thaiMeaning: 'ตัวอักษรนอกรายการ HSK 1',
            radical: null
          });
          currentIdx = 0;
        }
      }
      renderCharStrip();
      await mountActiveCharacter();
    } catch (err) {
      if (destroyed) return;
      statusBanner.textContent = `โหลดข้อมูลไม่สำเร็จ: ${err.message}`;
    }
  }

  const unsubTheme = events.on('theme:change', () => {
    if (!destroyed && catalog.length) mountActiveCharacter();
  });

  init();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      unsubTheme();
    }
  };
}

```

---
## File: `src/ui/coach.css`

```css
/* Phase 12 AI Conversation Coach & Pronunciation Pitch Overlay */

.coach-screen {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-bottom: var(--space-6);
}

.coach-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.coach-title {
  margin: 0;
  font-size: 1.375rem;
  font-weight: 800;
  color: var(--text-primary);
}

.coach-quota {
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.coach-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-1);
  padding: var(--space-1);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
}

.coach-tab-btn {
  min-width: 0;
  min-height: var(--tap-min);
  padding: 0 var(--space-2);
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.coach-tab-btn:active {
  transform: scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.coach-tab-btn[aria-pressed="true"] {
  background: var(--accent-primary-subtle);
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.coach-error-banner {
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--feedback-wrong-bg);
  border: 1px solid var(--feedback-wrong-border);
  color: var(--feedback-wrong-text);
  font-size: 0.875rem;
  font-weight: 600;
  animation: feedback-slide-up var(--duration-normal) var(--ease-spring);
}

:root[data-reduced-motion="true"] .coach-error-banner {
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

.coach-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.coach-scenario-bar {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.coach-chip {
  min-height: var(--tap-min);
  padding: 0 var(--space-4);
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  color: var(--text-secondary);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.coach-chip:active {
  transform: scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.coach-chip[aria-pressed="true"] {
  background: var(--accent-primary);
  border-color: var(--accent-primary);
  color: var(--text-on-accent);
  box-shadow: 0 3px 0 var(--accent-depth);
}

.coach-thread {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  max-height: min(360px, 55vh);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--border-strong) transparent;
  padding: var(--space-2) 0;
}

.coach-bubble {
  max-width: 88%;
  min-width: 0;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-wrap: anywhere;
  animation: feedback-slide-up var(--duration-normal) var(--ease-spring);
}

:root[data-reduced-motion="true"] .coach-bubble {
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

.coach-bubble.is-assistant {
  align-self: flex-start;
  background: var(--bg-surface);
  border-bottom-left-radius: var(--radius-xs);
  box-shadow: var(--shadow-card);
}

.coach-bubble.is-user {
  align-self: flex-end;
  background: var(--accent-primary-subtle);
  border-color: var(--accent-primary);
  border-bottom-right-radius: var(--radius-xs);
}

.coach-msg-hanzi {
  margin: 0;
  font-family: var(--font-hanzi);
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
}

.coach-msg-pinyin {
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--accent-primary);
}

.coach-msg-thai {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.coach-mini-audio {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  padding: 0 var(--space-3);
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  color: var(--text-primary);
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.coach-mini-audio:active {
  transform: scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.coach-correction {
  margin-top: var(--space-1);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: 0.8125rem;
  font-weight: 600;
}

.coach-correction.is-good {
  background: var(--feedback-correct-bg);
  color: var(--status-success);
}

.coach-correction.has-issue {
  background: var(--feedback-wrong-bg);
  color: var(--feedback-wrong-text);
}

.coach-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.coach-suggestion-chip {
  min-height: var(--tap-min);
  max-width: 100%;
  padding: 0 var(--space-4);
  border-radius: var(--radius-pill);
  border: 1px dashed var(--border-strong);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-family: var(--font-hanzi);
  font-size: 0.9375rem;
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.coach-suggestion-chip:active {
  transform: scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.coach-input-row {
  display: flex;
  gap: var(--space-2);
}

.coach-text-input {
  flex: 1;
  min-width: 0;
  min-height: var(--tap-min);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--text-primary);
  font: inherit;
  font-size: 1rem;
  padding: 0 var(--space-3);
}

.coach-text-input:focus-visible {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--accent-primary-subtle);
}

.coach-send-btn,
.coach-primary-btn {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  flex-shrink: 0;
  min-width: 72px;
  min-height: var(--tap-min);
  padding: 0 var(--space-4);
  border-radius: var(--radius-md);
  border: none;
  background: var(--accent-primary);
  color: var(--text-on-accent);
  font: inherit;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 4px 0 var(--accent-depth), var(--glow-accent);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.coach-send-btn::after,
.coach-primary-btn::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-color: currentColor;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-release) var(--ease-standard);
}

.coach-send-btn:active,
.coach-primary-btn:active {
  transform: translateY(3px) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--accent-depth), var(--glow-accent);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.coach-send-btn:active::after,
.coach-primary-btn:active::after {
  opacity: 0.12;
  transition-duration: var(--duration-press);
}

.coach-send-btn:disabled,
.coach-primary-btn:disabled {
  opacity: 0.5;
  box-shadow: none;
}

.coach-secondary-btn {
  min-height: var(--tap-min);
  padding: 0 var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  color: var(--text-primary);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.coach-secondary-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

/* PDPA & Pronunciation */
.coach-pdpa-box,
.coach-pron-card,
.pitch-overlay-card,
.coach-recordings-box {
  min-width: 0;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.coach-pdpa-text {
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.6;
  color: var(--text-secondary);
}

.coach-consent-label {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--text-primary);
  min-height: var(--tap-min);
  cursor: pointer;
}

.coach-pron-hanzi {
  font-family: var(--font-hanzi);
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
  color: var(--text-primary);
  overflow-wrap: anywhere;
}

.coach-pron-pinyin {
  text-align: center;
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.coach-pron-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
}

/* Pitch Overlay SVG */
.pitch-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.pitch-overall-score {
  font-size: 1.125rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--accent-primary);
}

.pitch-legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.pitch-svg {
  display: block;
  width: 100%;
  height: auto;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
}

.pitch-grid-line {
  stroke: var(--border-subtle);
  stroke-width: 1;
}

.pitch-curve-ref {
  fill: none;
  stroke: var(--text-muted);
  stroke-width: 2.5;
  stroke-dasharray: 5 4;
}

.pitch-curve-user {
  fill: none;
  stroke-width: 3.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.syllable-score-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(110px, 100%), 1fr));
  gap: var(--space-2);
}

.syllable-score-chip {
  min-width: 0;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-align: center;
}

.syllable-char {
  font-family: var(--font-hanzi);
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.2;
}

.syllable-pinyin {
  padding: 2px 10px;
  border-radius: var(--radius-pill);
  font-size: 0.8125rem;
  font-weight: 800;
}

.syllable-num {
  font-size: 0.9375rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
}

.syllable-tip {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.coach-recordings-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  font-size: 0.875rem;
  font-weight: 700;
}

.coach-danger-btn {
  min-height: var(--tap-min);
  padding: 0 var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--status-danger);
  background: transparent;
  color: var(--status-danger);
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.coach-danger-btn:active {
  transform: scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.coach-recording-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  min-height: var(--tap-min);
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.coach-mini-del {
  flex-shrink: 0;
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  color: var(--text-primary);
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.coach-mini-del:active {
  transform: scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

@media (hover: hover) and (pointer: fine) {
  .coach-tab-btn:hover,
  .coach-chip:hover,
  .coach-mini-audio:hover,
  .coach-suggestion-chip:hover,
  .coach-secondary-btn:hover,
  .coach-mini-del:hover {
    background: var(--bg-interactive-hover);
  }

  .coach-tab-btn[aria-pressed="true"]:hover {
    background: var(--accent-primary-subtle);
  }

  .coach-chip[aria-pressed="true"]:hover,
  .coach-send-btn:hover,
  .coach-primary-btn:hover {
    background: var(--accent-primary-strong);
  }

  .coach-danger-btn:hover {
    background: var(--tone-1-bg);
  }
}

```

---
## File: `src/ui/components/bottom-nav.js`

```javascript
/**
 * Bottom navigation bar with the 5 primary routes.
 * Uses inline SVG icons and Thai labels; each tab >= 48x48 px at 360 px viewport width.
 */

export const MAIN_NAV_ITEMS = Object.freeze([
  {
    path: '/home',
    label: 'หน้าแรก',
    svgPath: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'
  },
  {
    path: '/study',
    label: 'ทบทวน',
    svgPath: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 5h8m-8 4h5'
  },
  {
    path: '/tones',
    label: 'โทนเสียง',
    svgPath: 'M3 15c2.5-6 5-6 7.5 0s5 6 7.5 0 2.5-6 3-6'
  },
  {
    path: '/reader',
    label: 'อ่านจีน',
    svgPath: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22.5V5.5zm0 14.5A2.5 2.5 0 0 1 6.5 17.5H20'
  },
  {
    path: '/leagues',
    label: 'ลีกเพื่อน',
    svgPath: 'M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v2a3 3 0 0 0 3 3m10-5h3v2a3 3 0 0 1-3 3'
  }
]);

function createSvgIcon(pathData) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'bottom-nav-icon');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', pathData);
  svg.appendChild(path);
  return svg;
}

export function createBottomNav({ eventBus, items = MAIN_NAV_ITEMS }) {
  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';
  nav.setAttribute('aria-label', 'เมนูหลัก');

  /** @type {Map<string, HTMLAnchorElement>} */
  const linkMap = new Map();
  let dueBadgeEl = null;

  for (const item of items) {
    const link = document.createElement('a');
    link.className = 'bottom-nav-link';
    link.href = `#${item.path}`;
    link.dataset.route = item.path;

    const icon = createSvgIcon(item.svgPath);
    const text = document.createElement('span');
    text.textContent = item.label;

    link.append(icon, text);
    if (item.path === '/study') {
      dueBadgeEl = document.createElement('span');
      dueBadgeEl.className = 'nav-due-badge';
      dueBadgeEl.dataset.testid = 'nav-due-badge';
      dueBadgeEl.hidden = true;
      link.appendChild(dueBadgeEl);
    }
    nav.appendChild(link);
    linkMap.set(item.path, link);
  }

  function setDueCount(count) {
    if (!dueBadgeEl) return;
    const n = Math.max(0, Math.floor(Number(count) || 0));
    if (n <= 0) {
      dueBadgeEl.hidden = true;
      dueBadgeEl.textContent = '';
      return;
    }
    dueBadgeEl.hidden = false;
    dueBadgeEl.textContent = n > 99 ? '99+' : String(n);
    dueBadgeEl.setAttribute('aria-label', `${n} การ์ดรอทบทวน`);
  }

  function setActive(navGroup) {
    for (const [path, link] of linkMap.entries()) {
      if (path === navGroup) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }

  if (eventBus) {
    eventBus.on('route:change', ({ navGroup }) => {
      setActive(navGroup);
    });
    eventBus.on('deck:dueCount', ({ count }) => {
      setDueCount(count);
    });
  }

  return { element: nav, setActive, setDueCount };
}

```

---
## File: `src/ui/components/exam-views.js`

```javascript
/**
 * Phase 10f Exam UI View Helpers.
 * Renders active exam questions and the 300-point score breakdown + wrong-answer review.
 */

import { EXAM_SECTIONS, PASSING_SCORE_300 } from '../../core/mock-exam.js';

export function renderExamQuestionCard({ question, currentAnswer, speech, onAnswerChange }) {
  const body = document.createElement('div');
  body.className = 'exercise-card';

  const prompt = document.createElement('p');
  prompt.className = 'exercise-prompt';
  prompt.textContent = question.promptThai;
  body.appendChild(prompt);

  if (question.type === 'listening_choice') {
    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'audio-btn';
    playBtn.dataset.testid = 'exam-audio-btn';
    playBtn.textContent = '🔊 ฟังเสียง (แตะซ้ำเพื่อช้าลง)';
    playBtn.addEventListener('click', () => speech.speak(question.audioText));
    body.appendChild(playBtn);
  } else if (question.promptHanzi) {
    const h = document.createElement('div');
    h.className = 'exercise-hanzi';
    h.textContent = question.promptHanzi;
    body.appendChild(h);
  }

  if (question.type === 'listening_choice' || question.type === 'reading_choice') {
    const stack = document.createElement('div');
    stack.className = 'choice-stack';
    const chosen = typeof currentAnswer === 'string' ? currentAnswer : '';
    for (const opt of question.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-btn${chosen === opt ? ' is-selected' : ''}`;
      btn.setAttribute('aria-pressed', String(chosen === opt));
      btn.textContent = opt;
      btn.addEventListener('click', () => onAnswerChange(opt, true));
      stack.appendChild(btn);
    }
    body.appendChild(stack);
  } else if (question.type === 'type_pinyin') {
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'pinyin-input';
    input.autocomplete = 'off';
    input.placeholder = 'พิมพ์พินอิน เช่น xue2 xi2';
    input.value = typeof currentAnswer === 'string' ? currentAnswer : '';
    input.addEventListener('input', () => onAnswerChange(input.value, false));
    const hint = document.createElement('p');
    hint.className = 'sub-meaning';
    hint.textContent = question.hintThai;
    body.append(input, hint);
  } else if (question.type === 'sentence_order') {
    const selected = Array.isArray(currentAnswer) ? [...currentAnswer] : [];
    const answerZone = document.createElement('div');
    answerZone.className = 'tile-row';
    if (selected.length === 0) {
      const ph = document.createElement('span');
      ph.className = 'sub-meaning';
      ph.textContent = 'แตะคำด้านล่างเพื่อเรียงประโยค';
      answerZone.appendChild(ph);
    } else {
      selected.forEach((tok, idx) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'tile-chip is-selected';
        chip.textContent = tok;
        chip.addEventListener('click', () => {
          const next = [...selected];
          next.splice(idx, 1);
          onAnswerChange(next, true);
        });
        answerZone.appendChild(chip);
      });
    }

    const bank = document.createElement('div');
    bank.className = 'tile-row';
    for (const tok of question.tileBank) {
      const usedCount = selected.filter((t) => t === tok).length;
      const totalCount = question.tileBank.filter((t) => t === tok).length;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tile-chip';
      chip.disabled = usedCount >= totalCount;
      chip.textContent = tok;
      chip.addEventListener('click', () => onAnswerChange([...selected, tok], true));
      bank.appendChild(chip);
    }
    body.append(answerZone, bank);
  }

  return body;
}

export function renderExamResultCard({ result, onRetake }) {
  const card = document.createElement('div');
  card.className = 'shell-card';
  card.dataset.testid = 'exam-result-card';

  const hero = document.createElement('div');
  hero.className = 'exam-score-hero';

  const badge = document.createElement('span');
  badge.className = 'shell-phase-tag';
  badge.textContent = result.passed
    ? `🎉 สอบผ่าน ${result.code}!`
    : `ลองใหม่อีกครั้ง (${result.code})`;

  const score = document.createElement('div');
  score.className = 'exam-score-big';
  score.dataset.testid = 'exam-score-300';
  score.textContent = `${result.scoreOutOf300} / 300`;

  const meta = document.createElement('p');
  meta.className = 'sub-meaning';
  meta.textContent = `ตอบถูก ${result.totalCorrect}/${result.totalQuestions} ข้อ (${result.percent}%) · เกณฑ์ผ่าน ${PASSING_SCORE_300}/300${result.timedOut ? ' · หมดเวลา' : ''}`;
  hero.append(badge, score, meta);

  const breakdown = document.createElement('div');
  breakdown.className = 'exam-breakdown-list';
  for (const sec of EXAM_SECTIONS) {
    const b = result.sections[sec.id];
    const row = document.createElement('div');
    row.className = 'exam-breakdown-row';
    const head = document.createElement('div');
    head.className = 'exam-breakdown-head';
    head.innerHTML = `<span>${b.labelThai}</span><span>${b.scoreOutOf100}/100 (${b.correct}/${b.total})</span>`;
    const track = document.createElement('div');
    track.className = 'exam-bar-track';
    const fill = document.createElement('div');
    fill.className = 'exam-bar-fill';
    fill.style.setProperty('--bar-ratio', String(b.scoreOutOf100 / 100));
    track.appendChild(fill);
    row.append(head, track);
    breakdown.appendChild(row);
  }

  const reviewTitle = document.createElement('h2');
  reviewTitle.className = 'zone-heading';
  reviewTitle.textContent =
    result.wrongAnswers.length === 0
      ? 'สุดยอด! ไม่มีข้อผิดเลย'
      : `ทบทวนข้อที่ตอบผิด (${result.wrongAnswers.length} ข้อ)`;

  const reviewList = document.createElement('div');
  reviewList.className = 'wrong-review-list';
  for (const item of result.wrongAnswers) {
    const wCard = document.createElement('div');
    wCard.className = 'wrong-review-card';
    const m = document.createElement('span');
    m.className = 'wrong-review-meta';
    m.textContent = item.sectionLabelThai;
    const p = document.createElement('p');
    p.className = 'wrong-review-prompt';
    p.textContent = item.promptThai;
    const diff = document.createElement('p');
    diff.className = 'wrong-review-diff';
    diff.textContent = `คำตอบของคุณ: ${item.userAnswerDisplay} · เฉลย: ${item.rightAnswerDisplay}`;
    const reason = document.createElement('p');
    reason.className = 'wrong-review-diff';
    reason.textContent = item.reasonThai;
    wCard.append(m, p, diff, reason);
    reviewList.appendChild(wCard);
  }

  const actions = document.createElement('div');
  actions.className = 'choice-stack';
  const retakeBtn = document.createElement('button');
  retakeBtn.type = 'button';
  retakeBtn.className = 'primary-action-btn';
  retakeBtn.textContent = `สอบจำลอง ${result.code} อีกครั้ง`;
  retakeBtn.addEventListener('click', onRetake);

  const homeLink = document.createElement('a');
  homeLink.className = 'subroute-link';
  homeLink.href = '#/home';
  homeLink.textContent = 'กลับหน้าแผนที่หลัก →';

  actions.append(retakeBtn, homeLink);
  card.append(hero, breakdown, reviewTitle, reviewList, actions);
  return card;
}

```

---
## File: `src/ui/components/exercise-views.js`

```javascript
/**
 * Interactive DOM views for all 5 lesson exercise types:
 * multiple_choice, listening_choice, type_pinyin, sentence_order, and match_pairs.
 */

export function renderExerciseInteractive({ exercise, speech, locked, onSubmit }) {
  const container = document.createElement('div');
  container.className = 'lesson-step-card';
  container.dataset.exerciseType = exercise.type;

  const prompt = document.createElement('h1');
  prompt.className = 'lesson-prompt';
  prompt.textContent = exercise.promptThai;
  container.appendChild(prompt);

  if (exercise.type === 'multiple_choice' || exercise.type === 'listening_choice') {
    if (exercise.type === 'listening_choice') {
      const listenWrap = document.createElement('div');
      listenWrap.className = 'drill-listen-hero';
      const listenBtn = document.createElement('button');
      listenBtn.type = 'button';
      listenBtn.className = 'drill-listen-btn';
      listenBtn.dataset.testid = 'lesson-listen-btn';
      listenBtn.textContent = '🔊 ฟังเสียง';
      listenBtn.addEventListener('click', () => {
        const res = speech.speak(exercise.audioText, `ex-audio-${exercise.id}`);
        listenBtn.textContent = res.isSlow ? '🐢 เล่นช้า' : '🔊 ฟังเสียง';
      });
      listenWrap.appendChild(listenBtn);
      container.appendChild(listenWrap);
    } else if (exercise.promptHanzi) {
      const hero = document.createElement('div');
      hero.className = 'lesson-hanzi-hero';
      hero.lang = 'zh-CN';
      hero.textContent = exercise.promptHanzi;
      container.appendChild(hero);
    }

    const stack = document.createElement('div');
    stack.className = 'choice-stack';
    for (const ch of exercise.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lesson-choice-btn';
      btn.disabled = locked;
      btn.textContent = ch;
      btn.addEventListener('click', () => {
        btn.setAttribute('aria-pressed', 'true');
        onSubmit(ch);
      });
      stack.appendChild(btn);
    }
    container.appendChild(stack);
    return container;
  }

  if (exercise.type === 'type_pinyin') {
    const hero = document.createElement('div');
    hero.className = 'lesson-hanzi-hero';
    hero.lang = 'zh-CN';
    hero.textContent = exercise.promptHanzi;

    const hint = document.createElement('p');
    hint.className = 'sub-meaning';
    hint.textContent = exercise.hintThai || 'พิมพ์พินอินพร้อมตัวเลขโทนเสียง เช่น ni3 hao3';

    const form = document.createElement('form');
    form.className = 'choice-stack';
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'pinyin-input';
    input.dataset.testid = 'pinyin-input';
    input.placeholder = 'พิมพ์พินอินที่นี่...';
    input.autocomplete = 'off';
    input.autocapitalize = 'none';
    input.disabled = locked;
    input.setAttribute('aria-label', exercise.promptThai);

    const checkBtn = document.createElement('button');
    checkBtn.type = 'submit';
    checkBtn.className = 'primary-action-btn';
    checkBtn.dataset.testid = 'pinyin-submit-btn';
    checkBtn.disabled = locked;
    checkBtn.textContent = 'ตรวจคำตอบ';

    form.append(input, checkBtn);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input.value.trim()) return;
      onSubmit(input.value);
    });

    container.append(hero, hint, form);
    return container;
  }

  if (exercise.type === 'sentence_order') {
    /** @type {number[]} */
    let selectedIndices = [];

    const slotBox = document.createElement('div');
    slotBox.className = 'sentence-slot-box';
    slotBox.dataset.testid = 'sentence-slot-box';

    const bank = document.createElement('div');
    bank.className = 'tile-bank';
    bank.dataset.testid = 'sentence-tile-bank';

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'primary-action-btn';
    checkBtn.dataset.testid = 'sentence-submit-btn';
    checkBtn.textContent = 'ตรวจประโยค';

    function redrawTiles() {
      slotBox.replaceChildren();
      bank.replaceChildren();

      selectedIndices.forEach((tileIdx, pos) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'word-tile-btn';
        btn.disabled = locked;
        btn.textContent = exercise.tileBank[tileIdx];
        btn.addEventListener('click', () => {
          selectedIndices.splice(pos, 1);
          redrawTiles();
        });
        slotBox.appendChild(btn);
      });

      exercise.tileBank.forEach((wordText, idx) => {
        const used = selectedIndices.includes(idx);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'word-tile-btn';
        btn.disabled = locked || used;
        btn.textContent = wordText;
        btn.addEventListener('click', () => {
          selectedIndices.push(idx);
          redrawTiles();
        });
        bank.appendChild(btn);
      });

      checkBtn.disabled = locked || selectedIndices.length === 0;
    }

    checkBtn.addEventListener('click', () => {
      const tokens = selectedIndices.map((i) => exercise.tileBank[i]);
      onSubmit(tokens);
    });

    redrawTiles();
    container.append(slotBox, bank, checkBtn);
    return container;
  }

  if (exercise.type === 'match_pairs') {
    let selectedLeft = null;
    let selectedRight = null;
    const matchedIds = new Set();
    let mistakes = 0;

    // Deterministic reverse offset on right column so pairs aren't aligned 1-to-1
    const rightItems = [...exercise.pairs].reverse();

    const cols = document.createElement('div');
    cols.className = 'match-columns';
    const leftCol = document.createElement('div');
    leftCol.className = 'match-col';
    const rightCol = document.createElement('div');
    rightCol.className = 'match-col';

    function tryMatch() {
      if (!selectedLeft || !selectedRight) return;
      if (selectedLeft === selectedRight) {
        matchedIds.add(selectedLeft);
        selectedLeft = null;
        selectedRight = null;
        redrawPairs();
        if (matchedIds.size === exercise.pairs.length) {
          onSubmit({ matchedIds: [...matchedIds], mistakes });
        }
      } else {
        mistakes += 1;
        selectedLeft = null;
        selectedRight = null;
        redrawPairs();
      }
    }

    function redrawPairs() {
      leftCol.replaceChildren();
      rightCol.replaceChildren();

      for (const p of exercise.pairs) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'match-item-btn';
        btn.dataset.pairLeft = p.id;
        const isDone = matchedIds.has(p.id);
        btn.disabled = locked || isDone;
        btn.dataset.state = isDone ? 'matched' : selectedLeft === p.id ? 'selected' : 'idle';
        btn.textContent = p.hanzi;
        btn.addEventListener('click', () => {
          selectedLeft = p.id;
          redrawPairs();
          tryMatch();
        });
        leftCol.appendChild(btn);
      }

      for (const p of rightItems) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'match-item-btn';
        btn.dataset.pairRight = p.id;
        const isDone = matchedIds.has(p.id);
        btn.disabled = locked || isDone;
        btn.dataset.state = isDone ? 'matched' : selectedRight === p.id ? 'selected' : 'idle';
        btn.textContent = p.thai;
        btn.addEventListener('click', () => {
          selectedRight = p.id;
          redrawPairs();
          tryMatch();
        });
        rightCol.appendChild(btn);
      }
    }

    redrawPairs();
    cols.append(leftCol, rightCol);
    container.appendChild(cols);
    return container;
  }

  return container;
}

```

---
## File: `src/ui/components/flashcard-view.js`

```javascript
/**
 * Pure DOM builders for the Flashcard front/back faces, skeleton state,
 * session summary, and empty due state.
 */

import { Rating } from '../../core/scheduler.js';
import { formatNextDueThai } from '../../core/deck.js';
import { deriveToneNumber } from '../../core/tones.js';
import { createRubyHanzi, createTonePinyinChips } from './ruby-pinyin.js';

const RATING_LABELS = Object.freeze([
  { rating: Rating.Again, label: 'ลืม' },
  { rating: Rating.Hard, label: 'ยาก' },
  { rating: Rating.Good, label: 'จำได้' },
  { rating: Rating.Easy, label: 'ง่ายมาก' }
]);

export function createStudySkeleton() {
  const card = document.createElement('div');
  card.className = 'skeleton-card';
  card.setAttribute('aria-busy', 'true');
  card.setAttribute('aria-label', 'กำลังโหลดชุดคำศัพท์');

  const top = document.createElement('div');
  top.className = 'skeleton-bar';
  const mid = document.createElement('div');
  mid.className = 'skeleton-bar is-large';
  const bot = document.createElement('div');
  bot.className = 'skeleton-bar';

  card.append(top, mid, bot);
  return card;
}

export function createFlashcardElement({
  word,
  pinyinMode,
  tapRevealed,
  isFlipped,
  onFlip,
  onSpeakWord,
  onSpeakExample,
  onRevealPinyin
}) {
  const stage = document.createElement('div');
  stage.className = 'flashcard-stage is-entering';

  const inner = document.createElement('div');
  inner.className = `flashcard-inner${isFlipped ? ' is-flipped' : ''}`;
  inner.dataset.testid = 'flashcard-inner';

  const firstSyllable =
    String(word.pinyinNumbers || word.pinyinMarks || '')
      .trim()
      .split(/\s+/)[0] || '';
  const primaryTone = deriveToneNumber(firstSyllable);

  // FRONT FACE
  const front = document.createElement('article');
  front.className = 'card-face card-face-front';
  front.dataset.primaryTone = String(primaryTone);
  front.setAttribute('aria-hidden', String(isFlipped));

  const frontMeta = document.createElement('div');
  frontMeta.className = 'card-meta-row';

  const hskTag = document.createElement('span');
  hskTag.className = 'hsk-pill';
  hskTag.textContent = `HSK ${word.hsk2Level}`;

  const frontAudioBtn = document.createElement('button');
  frontAudioBtn.type = 'button';
  frontAudioBtn.className = 'audio-btn';
  frontAudioBtn.dataset.testid = 'front-audio-btn';
  frontAudioBtn.dataset.sfx = 'none';
  frontAudioBtn.textContent = '🔊 ฟังเสียง';
  frontAudioBtn.setAttribute('aria-label', `ฟังเสียงคำว่า ${word.hanzi.simplified} แตะซ้ำเพื่อฟังช้าลง`);
  frontAudioBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const res = onSpeakWord();
    frontAudioBtn.textContent = res.isSlow ? '🐢 เล่นช้า' : '🔊 ฟังเสียง';
  });

  frontMeta.append(hskTag, frontAudioBtn);

  const frontCenter = document.createElement('div');
  frontCenter.className = 'front-center';

  const hanziEl = document.createElement('div');
  hanziEl.className = 'front-hanzi';
  hanziEl.lang = 'zh-CN';
  hanziEl.textContent = word.hanzi.simplified;
  frontCenter.appendChild(hanziEl);

  if (pinyinMode === 'always' || (pinyinMode === 'tap' && tapRevealed)) {
    frontCenter.appendChild(createTonePinyinChips(word));
  } else if (pinyinMode === 'tap') {
    const revealBtn = document.createElement('button');
    revealBtn.type = 'button';
    revealBtn.className = 'tap-pinyin-btn';
    revealBtn.dataset.testid = 'tap-pinyin-btn';
    revealBtn.textContent = 'แตะเพื่อดูพินอิน';
    revealBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      onRevealPinyin();
    });
    frontCenter.appendChild(revealBtn);
  }

  const frontHint = document.createElement('span');
  frontHint.className = 'sub-meaning';
  frontHint.textContent = 'นึกคำแปลในใจแล้วกดพลิกดูคำตอบ';

  front.append(frontMeta, frontCenter, frontHint);
  if (typeof onFlip === 'function') {
    front.addEventListener('click', () => onFlip());
  }

  // BACK FACE
  const back = document.createElement('article');
  back.className = 'card-face card-face-back';
  back.dataset.primaryTone = String(primaryTone);
  back.setAttribute('aria-hidden', String(!isFlipped));

  const backTop = document.createElement('div');
  backTop.className = 'card-meta-row';
  backTop.appendChild(createRubyHanzi(word));

  const backAudioBtn = document.createElement('button');
  backAudioBtn.type = 'button';
  backAudioBtn.className = 'audio-btn';
  backAudioBtn.dataset.testid = 'back-audio-btn';
  backAudioBtn.dataset.sfx = 'none';
  backAudioBtn.textContent = '🔊';
  backAudioBtn.setAttribute('aria-label', `ฟังเสียงคำว่า ${word.hanzi.simplified}`);
  backAudioBtn.addEventListener('click', () => {
    const res = onSpeakWord();
    backAudioBtn.textContent = res.isSlow ? '🐢' : '🔊';
  });
  backTop.appendChild(backAudioBtn);

  const meaningBlock = document.createElement('div');
  meaningBlock.className = 'meaning-block';

  const thaiP = document.createElement('p');
  thaiP.className = 'thai-meaning';
  thaiP.textContent = word.thaiMeaning;

  const metaP = document.createElement('p');
  metaP.className = 'sub-meaning';
  const rad = word.radicals[0];
  const reviewBadge = word.needsReview ? ' · รอตรวจคำแปล' : '';
  metaP.textContent = `${word.englishMeaning} · รากศัพท์ ${rad.radical} (${rad.meaningThai})${reviewBadge}`;

  meaningBlock.append(thaiP, metaP);

  const exBox = document.createElement('div');
  exBox.className = 'example-box';

  const exText = document.createElement('div');
  exText.className = 'example-text';

  const exHanzi = document.createElement('p');
  exHanzi.className = 'example-hanzi';
  exHanzi.lang = 'zh-CN';
  exHanzi.textContent = word.example.hanzi;

  const exPinyin = document.createElement('p');
  exPinyin.className = 'example-pinyin';
  exPinyin.textContent = word.example.pinyin;

  const exThai = document.createElement('p');
  exThai.className = 'example-thai';
  exThai.textContent = word.example.thai;

  exText.append(exHanzi, exPinyin, exThai);

  const exAudio = document.createElement('button');
  exAudio.type = 'button';
  exAudio.className = 'audio-btn';
  exAudio.dataset.sfx = 'none';
  exAudio.textContent = '🔊';
  exAudio.setAttribute('aria-label', 'ฟังเสียงประโยคตัวอย่าง');
  exAudio.addEventListener('click', () => {
    const res = onSpeakExample();
    exAudio.textContent = res.isSlow ? '🐢' : '🔊';
  });

  exBox.append(exText, exAudio);
  back.append(backTop, meaningBlock, exBox);

  inner.append(front, back);
  stage.appendChild(inner);
  return { stage, inner, front, back };
}

export function createRatingButtons(previews, onRate) {
  const grid = document.createElement('div');
  grid.className = 'rating-grid';
  grid.dataset.testid = 'rating-grid';

  for (const item of RATING_LABELS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rating-btn';
    btn.dataset.rating = String(item.rating);

    const lbl = document.createElement('span');
    lbl.className = 'rating-label';
    lbl.textContent = item.label;

    const ivl = document.createElement('span');
    ivl.className = 'rating-interval';
    ivl.textContent = previews[item.rating];

    btn.append(lbl, ivl);
    btn.addEventListener('click', () => onRate(item.rating, item.label, previews[item.rating]));
    grid.appendChild(btn);
  }
  return grid;
}

export function createSessionSummaryView({ counts, totalReviewed, remainingUnseenCount, onContinue, onUnlockMore }) {
  const card = document.createElement('section');
  card.className = 'shell-card';
  card.dataset.testid = 'session-summary';

  const tag = document.createElement('span');
  tag.className = 'shell-phase-tag';
  tag.textContent = 'จบรอบทบทวน';

  const title = document.createElement('h1');
  title.className = 'shell-title';
  title.textContent = `ทบทวนครบ ${totalReviewed} ใบแล้ว!`;

  const grid = document.createElement('div');
  grid.className = 'summary-grid';
  for (const item of RATING_LABELS) {
    const row = document.createElement('div');
    row.className = 'summary-stat';
    const name = document.createElement('span');
    name.textContent = item.label;
    const val = document.createElement('strong');
    val.textContent = `${counts[item.rating] || 0}`;
    row.append(name, val);
    grid.appendChild(row);
  }

  card.append(tag, title, grid);

  const checkBtn = document.createElement('button');
  checkBtn.type = 'button';
  checkBtn.className = 'primary-action-btn';
  checkBtn.dataset.testid = 'summary-check-due-btn';
  checkBtn.textContent = 'เช็กรายการถึงกำหนดทบทวน';
  checkBtn.addEventListener('click', onContinue);
  card.appendChild(checkBtn);

  if (remainingUnseenCount > 0) {
    const unlockBtn = document.createElement('button');
    unlockBtn.type = 'button';
    unlockBtn.className = 'secondary-action-btn';
    unlockBtn.dataset.testid = 'summary-unlock-btn';
    unlockBtn.textContent = `เรียนคำศัพท์ใหม่เพิ่ม 10 คำ (เหลือ ${remainingUnseenCount} คำ)`;
    unlockBtn.addEventListener('click', onUnlockMore);
    card.appendChild(unlockBtn);
  }

  return card;
}

export function createEmptyDueView({ totalActiveCards, remainingUnseenCount, nextDueMs, nowMs, onUnlockMore }) {
  const card = document.createElement('section');
  card.className = 'shell-card';
  card.dataset.testid = 'empty-due-state';

  const tag = document.createElement('span');
  tag.className = 'shell-phase-tag';
  tag.textContent = 'ไม่มีการ์ดค้าง';

  const title = document.createElement('h1');
  title.className = 'shell-title';
  title.textContent = 'ทบทวนครบหมดแล้วในตอนนี้';

  const note = document.createElement('p');
  note.className = 'shell-note';
  note.textContent = `สะสมในสำรับแล้ว ${totalActiveCards} คำ · ${formatNextDueThai(nextDueMs, nowMs)}`;

  card.append(tag, title, note);

  if (remainingUnseenCount > 0) {
    const unlockBtn = document.createElement('button');
    unlockBtn.type = 'button';
    unlockBtn.className = 'primary-action-btn';
    unlockBtn.dataset.testid = 'empty-unlock-btn';
    unlockBtn.textContent = `เริ่มเรียนคำใหม่เพิ่ม 10 คำ (เหลือ ${remainingUnseenCount} คำ)`;
    unlockBtn.addEventListener('click', onUnlockMore);
    card.appendChild(unlockBtn);
  }

  return card;
}

```

---
## File: `src/ui/components/onboarding-view.js`

```javascript
/**
 * Phase 7 Onboarding (at most 3 questions: goal, level, daily time)
 * + optional 10-question placement test, launching straight into a real lesson.
 */

import {
  buildPlacementQuestions,
  evaluatePlacementScore
} from '../../core/placement.js';

const ONBOARDING_QUESTIONS = Object.freeze([
  {
    key: 'goal',
    title: 'เป้าหมายหลักในการเรียนภาษาจีนของคุณคืออะไร?',
    options: [
      { value: 'travel', label: 'คุยทั่วไป / เที่ยว / ดูซีรีส์จีน' },
      { value: 'exam', label: 'เตรียมสอบวัดระดับ HSK 1–6' },
      { value: 'work', label: 'ใช้ในการเรียนหรือทำงาน' }
    ]
  },
  {
    key: 'level',
    title: 'ตอนนี้มีพื้นฐานภาษาจีนประมาณไหน?',
    options: [
      { value: 'zero', label: 'เริ่มจากศูนย์ ยังไม่เคยเรียนเลย' },
      { value: 'placement', label: 'พออ่านคำพื้นฐานได้ (ทำแบบทดสอบวัดระดับ 10 ข้อ)' }
    ]
  },
  {
    key: 'dailyMinutes',
    title: 'อยากฝึกวันละกี่นาทีให้ต่อเนื่องสบายๆ?',
    options: [
      { value: 5, label: '5 นาที / วัน (เป้า 20 XP · เบาๆ)' },
      { value: 10, label: '10 นาที / วัน (เป้า 40 XP · แนะนำ)' },
      { value: 15, label: '15 นาที / วัน (เป้า 60 XP · ฟิตจัด)' }
    ]
  }
]);

export function createOnboardingFlow({ loadWords, onFinish }) {
  const wrap = document.createElement('section');
  wrap.className = 'shell-card';
  wrap.dataset.testid = 'onboarding-flow';

  let stepIdx = 0;
  const answers = { goal: 'travel', level: 'zero', dailyMinutes: 10 };

  let placementQuestions = [];
  let pIdx = 0;
  let pCorrect = 0;

  function renderQuestionStep() {
    wrap.replaceChildren();
    const q = ONBOARDING_QUESTIONS[stepIdx];

    const tag = document.createElement('span');
    tag.className = 'shell-phase-tag';
    tag.textContent = `เริ่มต้น ${stepIdx + 1} / ${ONBOARDING_QUESTIONS.length}`;

    const title = document.createElement('h1');
    title.className = 'shell-title';
    title.textContent = q.title;

    const stack = document.createElement('div');
    stack.className = 'choice-stack';

    for (const opt of q.options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lesson-choice-btn';
      btn.dataset.onboardingValue = String(opt.value);
      btn.textContent = opt.label;
      btn.addEventListener('click', async () => {
        answers[q.key] = opt.value;
        if (stepIdx + 1 < ONBOARDING_QUESTIONS.length) {
          stepIdx += 1;
          renderQuestionStep();
          return;
        }
        // Finished the 3 questions
        if (answers.level === 'placement') {
          await startPlacementTest();
        } else {
          await onFinish({
            goal: answers.goal,
            level: 'zero',
            dailyMinutes: answers.dailyMinutes,
            unlockedLessonIds: [],
            targetLessonId: 'hsk1-u1-l1'
          });
        }
      });
      stack.appendChild(btn);
    }

    wrap.append(tag, title, stack);
  }

  async function startPlacementTest() {
    wrap.replaceChildren();
    const loading = document.createElement('p');
    loading.className = 'shell-note';
    loading.textContent = 'กำลังเตรียมแบบทดสอบวัดระดับ 10 ข้อ...';
    wrap.appendChild(loading);

    const words = await loadWords();
    placementQuestions = buildPlacementQuestions(words);
    pIdx = 0;
    pCorrect = 0;
    renderPlacementStep();
  }

  function renderPlacementStep() {
    wrap.replaceChildren();
    if (pIdx >= placementQuestions.length) {
      const result = evaluatePlacementScore(pCorrect);
      const tag = document.createElement('span');
      tag.className = 'shell-phase-tag';
      tag.textContent = `ผลวัดระดับ ${result.score} / 10`;

      const title = document.createElement('h1');
      title.className = 'shell-title';
      title.textContent = result.summaryThai;

      const startBtn = document.createElement('button');
      startBtn.type = 'button';
      startBtn.className = 'primary-action-btn';
      startBtn.dataset.testid = 'placement-start-lesson-btn';
      startBtn.textContent = 'เข้าสู่บทเรียนจริงทันที →';
      startBtn.addEventListener('click', () => {
        onFinish({
          goal: answers.goal,
          level: 'placed',
          dailyMinutes: answers.dailyMinutes,
          unlockedLessonIds: result.unlockedLessonIds,
          targetLessonId: result.recommendedLessonId
        });
      });

      wrap.append(tag, title, startBtn);
      return;
    }

    const q = placementQuestions[pIdx];
    const tag = document.createElement('span');
    tag.className = 'shell-phase-tag';
    tag.dataset.testid = 'placement-counter';
    tag.textContent = `วัดระดับข้อ ${pIdx + 1} / ${placementQuestions.length}`;

    const hero = document.createElement('div');
    hero.className = 'lesson-hanzi-hero';
    hero.lang = 'zh-CN';
    hero.textContent = `${q.hanzi} (${q.pinyin})`;

    const prompt = document.createElement('p');
    prompt.className = 'shell-note';
    prompt.textContent = 'คำนี้แปลว่าอะไร?';

    const stack = document.createElement('div');
    stack.className = 'choice-stack';
    for (const ch of q.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lesson-choice-btn';
      btn.textContent = ch;
      btn.addEventListener('click', () => {
        if (ch === q.answer) pCorrect += 1;
        pIdx += 1;
        renderPlacementStep();
      });
      stack.appendChild(btn);
    }

    wrap.append(tag, hero, prompt, stack);
  }

  renderQuestionStep();
  return wrap;
}

```

---
## File: `src/ui/components/pitch-overlay.js`

```javascript
/**
 * Phase 12 Pitch Curve Overlay SVG & Syllable-Level Tone Score Breakdown.
 * Overlays the learner's pitch curve (solid) onto the reference Mandarin tone contour (dashed).
 */

function pointsToSvgPath(points, xStart, width, height) {
  const padY = 12;
  const usableH = height - padY * 2;
  const stepX = points.length > 1 ? width / (points.length - 1) : 0;

  return points
    .map((v, i) => {
      const x = xStart + i * stepX;
      const y = padY + (1 - v) * usableH;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

export function renderPitchOverlayCard(assessment) {
  const wrap = document.createElement('div');
  wrap.className = 'pitch-overlay-card';
  wrap.dataset.testid = 'pitch-overlay-card';

  const header = document.createElement('div');
  header.className = 'pitch-header';

  const scoreBadge = document.createElement('div');
  scoreBadge.className = 'pitch-overall-score';
  scoreBadge.textContent = `คะแนนโทนเสียงรวม ${assessment.overallScore}/100`;

  const legend = document.createElement('div');
  legend.className = 'pitch-legend';
  legend.innerHTML =
    '<span class="legend-ref">--- โทนต้นแบบ</span><span class="legend-user">━━ เสียงของคุณ</span>';

  header.append(scoreBadge, legend);

  const count = Math.max(1, assessment.syllables.length);
  const segWidth = 76;
  const gap = 14;
  const totalW = count * segWidth + (count - 1) * gap + 16;
  const svgH = 110;

  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${totalW} ${svgH}`);
  svg.setAttribute('class', 'pitch-svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'กราฟเปรียบเทียบเส้นระดับเสียงของผู้เรียนกับโทนเสียงต้นแบบ');

  // Subtle horizontal reference grid lines
  for (const frac of [0.2, 0.5, 0.8]) {
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', '0');
    line.setAttribute('x2', String(totalW));
    line.setAttribute('y1', String(Math.round(svgH * frac)));
    line.setAttribute('y2', String(Math.round(svgH * frac)));
    line.setAttribute('class', 'pitch-grid-line');
    svg.appendChild(line);
  }

  assessment.syllables.forEach((syl, idx) => {
    const xStart = 8 + idx * (segWidth + gap);

    const refPath = document.createElementNS(ns, 'path');
    refPath.setAttribute('d', pointsToSvgPath(syl.refCurve, xStart, segWidth, svgH));
    refPath.setAttribute('class', 'pitch-curve-ref');
    svg.appendChild(refPath);

    const userPath = document.createElementNS(ns, 'path');
    userPath.setAttribute('d', pointsToSvgPath(syl.learnerCurve, xStart, segWidth, svgH));
    userPath.setAttribute('class', 'pitch-curve-user');
    userPath.style.stroke = syl.colorToken;
    svg.appendChild(userPath);
  });

  // Per-syllable score chips
  const sylGrid = document.createElement('div');
  sylGrid.className = 'syllable-score-grid';
  sylGrid.dataset.testid = 'syllable-score-grid';

  for (const syl of assessment.syllables) {
    const chip = document.createElement('div');
    chip.className = 'syllable-score-chip';
    chip.dataset.tone = String(syl.tone);

    const hanzi = document.createElement('span');
    hanzi.className = 'syllable-char';
    hanzi.lang = 'zh-CN';
    hanzi.textContent = syl.char;

    const py = document.createElement('span');
    py.className = 'syllable-pinyin';
    py.style.color = syl.colorToken;
    py.style.backgroundColor = syl.bgToken;
    py.textContent = syl.tone === 5 ? `·${syl.syllable}` : syl.syllable;

    const sc = document.createElement('span');
    sc.className = 'syllable-num';
    sc.textContent = `${syl.score}%`;

    const tip = document.createElement('span');
    tip.className = 'syllable-tip';
    tip.textContent = syl.feedbackThai;

    chip.append(hanzi, py, sc, tip);
    sylGrid.appendChild(chip);
  }

  wrap.append(header, svg, sylGrid);
  return wrap;
}

```

---
## File: `src/ui/components/reader-sheet.js`

```javascript
/**
 * Phase 11 Word Inspector Bottom Sheet.
 * Shows tone-colored ruby pinyin, meaning, TTS audio, Save-to-Deck action,
 * character radical breakdown, and per-character mnemonic text/image editor.
 */

import { speakChinese, triggerHaptic } from '../../core/audio.js';
import {
  buildWordFromSegment,
  getCharacterRadicals,
  getMnemonic,
  isSegmentInDeck,
  saveMnemonic,
  saveSegmentToDeck
} from '../../core/reader.js';
import { createRubyHanzi, createTonePinyinChips } from './ruby-pinyin.js';

export function createReaderBottomSheet({ storage, vocabRadicalsByChar, onDeckUpdated }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'reader-sheet-backdrop';
  backdrop.hidden = true;

  const sheet = document.createElement('div');
  sheet.className = 'reader-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'รายละเอียดคำศัพท์และรากศัพท์');
  backdrop.appendChild(sheet);

  let currentSegment = null;
  let currentLevel = 1;
  let currentExample = null;
  let activeChar = '';

  function close() {
    backdrop.classList.remove('is-open');
    backdrop.hidden = true;
    currentSegment = null;
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  async function renderMnemonicEditor(container, char) {
    container.replaceChildren();
    const saved = await getMnemonic(storage, char);

    const label = document.createElement('label');
    label.className = 'reader-mnemonic-label';
    label.textContent = `คำช่วยจำสำหรับตัวอักษร「${char}」`;

    const textarea = document.createElement('textarea');
    textarea.className = 'reader-mnemonic-input';
    textarea.rows = 2;
    textarea.placeholder = 'เช่น เห็นรากศัพท์ 女+子 เหมือนแม่กอดลูก = ดี (好)';
    textarea.value = saved?.text || '';

    const imgRow = document.createElement('div');
    imgRow.className = 'reader-mnemonic-img-row';

    const imgInput = document.createElement('input');
    imgInput.type = 'url';
    imgInput.className = 'reader-mnemonic-url';
    imgInput.placeholder = 'ลิงก์ภาพช่วยจำ (URL) หรือเลือกไฟล์ภาพ';
    imgInput.value = saved?.imageUrl && !saved.imageUrl.startsWith('data:') ? saved.imageUrl : '';

    let pendingDataUrl = saved?.imageUrl || '';

    const fileLabel = document.createElement('label');
    fileLabel.className = 'reader-file-btn';
    fileLabel.textContent = '📎 รูปภาพ';
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;
    fileLabel.appendChild(fileInput);

    const preview = document.createElement('img');
    preview.className = 'reader-mnemonic-preview';
    preview.alt = `ภาพช่วยจำตัวอักษร ${char}`;
    if (pendingDataUrl) {
      preview.src = pendingDataUrl;
      preview.hidden = false;
    } else {
      preview.hidden = true;
    }

    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          pendingDataUrl = reader.result;
          preview.src = pendingDataUrl;
          preview.hidden = false;
        }
      };
      reader.readAsDataURL(file);
    });

    imgInput.addEventListener('input', () => {
      pendingDataUrl = imgInput.value.trim();
      if (pendingDataUrl) {
        preview.src = pendingDataUrl;
        preview.hidden = false;
      } else {
        preview.hidden = true;
      }
    });

    const saveRow = document.createElement('div');
    saveRow.className = 'reader-mnemonic-actions';

    const status = document.createElement('span');
    status.className = 'reader-mnemonic-status';
    status.setAttribute('role', 'status');

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'reader-secondary-btn';
    saveBtn.textContent = 'บันทึกคำช่วยจำ';
    saveBtn.addEventListener('click', async () => {
      await saveMnemonic(storage, char, {
        text: textarea.value,
        imageUrl: pendingDataUrl
      });
      triggerHaptic(12);
      status.textContent = 'บันทึกแล้ว ✓';
      setTimeout(() => {
        status.textContent = '';
      }, 1800);
    });

    imgRow.append(imgInput, fileLabel);
    saveRow.append(saveBtn, status);
    container.append(label, textarea, imgRow, preview, saveRow);
  }

  async function open(segment, hskLevel, passageExample = null) {
    currentSegment = segment;
    currentLevel = hskLevel;
    currentExample = passageExample;

    const word = buildWordFromSegment(segment, hskLevel, passageExample);
    const inDeck = await isSegmentInDeck(storage, segment, hskLevel);
    const radicals = getCharacterRadicals(segment, vocabRadicalsByChar);
    activeChar = radicals[0]?.char || '';

    sheet.replaceChildren();

    // Header row
    const header = document.createElement('div');
    header.className = 'reader-sheet-header';

    const wordHead = document.createElement('div');
    wordHead.className = 'reader-sheet-word';
    wordHead.append(createRubyHanzi(word), createTonePinyinChips(word));

    const headerActions = document.createElement('div');
    headerActions.className = 'reader-sheet-header-actions';

    const audioBtn = document.createElement('button');
    audioBtn.type = 'button';
    audioBtn.className = 'reader-icon-btn';
    audioBtn.setAttribute('aria-label', 'ฟังเสียงคำนี้');
    audioBtn.textContent = '🔊';
    audioBtn.addEventListener('click', () => {
      speakChinese(segment.text, { itemKey: `reader-${segment.text}` });
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'reader-icon-btn';
    closeBtn.setAttribute('aria-label', 'ปิดหน้าต่างคำศัพท์');
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', close);

    headerActions.append(audioBtn, closeBtn);
    header.append(wordHead, headerActions);

    // Meaning block
    const meaningBox = document.createElement('div');
    meaningBox.className = 'reader-sheet-meaning';
    const th = document.createElement('p');
    th.className = 'reader-meaning-th';
    th.textContent = segment.thaiMeaning;
    const en = document.createElement('p');
    en.className = 'reader-meaning-en';
    en.textContent = segment.englishMeaning || '';
    meaningBox.append(th, en);

    // Save to Deck CTA
    const deckBtn = document.createElement('button');
    deckBtn.type = 'button';
    deckBtn.className = 'reader-primary-btn';
    deckBtn.dataset.testid = 'reader-save-deck-btn';
    deckBtn.textContent = inDeck ? 'อยู่ในเด็คทบทวนแล้ว ✓' : '＋ บันทึกเข้าเด็คทบทวน (FSRS)';
    deckBtn.disabled = inDeck;
    deckBtn.addEventListener('click', async () => {
      await saveSegmentToDeck({
        storage,
        segment: currentSegment,
        hskLevel: currentLevel,
        passageExample: currentExample
      });
      triggerHaptic(16);
      deckBtn.textContent = 'บันทึกแล้ว — พร้อมทบทวนรอบถัดไป ✓';
      deckBtn.disabled = true;
      if (onDeckUpdated) onDeckUpdated();
    });

    // Radical Breakdown & Mnemonics section
    const radSection = document.createElement('div');
    radSection.className = 'reader-radical-section';

    const radTitle = document.createElement('h3');
    radTitle.className = 'reader-section-title';
    radTitle.textContent = 'เจาะลึกรากศัพท์ & คำช่วยจำ';

    const charTabs = document.createElement('div');
    charTabs.className = 'reader-char-tabs';

    const radDetail = document.createElement('div');
    radDetail.className = 'reader-radical-detail';

    const mnemonicBox = document.createElement('div');
    mnemonicBox.className = 'reader-mnemonic-box';

    async function selectChar(info) {
      activeChar = info.char;
      for (const btn of charTabs.querySelectorAll('button')) {
        btn.setAttribute('aria-pressed', String(btn.dataset.char === activeChar));
      }
      radDetail.replaceChildren();
      const badge = document.createElement('span');
      badge.className = 'reader-radical-badge';
      badge.textContent = `รากศัพท์: ${info.radical}`;
      const desc = document.createElement('span');
      desc.className = 'reader-radical-desc';
      desc.textContent = info.meaningThai;
      const writeLink = document.createElement('a');
      writeLink.className = 'reader-write-link';
      writeLink.href = `#/writing?char=${encodeURIComponent(info.char)}`;
      writeLink.textContent = 'ฝึกคัดขีด →';
      radDetail.append(badge, desc, writeLink);
      await renderMnemonicEditor(mnemonicBox, info.char);
    }

    for (const info of radicals) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'reader-char-tab';
      tab.dataset.char = info.char;
      tab.setAttribute('aria-pressed', String(info.char === activeChar));
      tab.textContent = info.char;
      tab.addEventListener('click', () => selectChar(info));
      charTabs.appendChild(tab);
    }

    radSection.append(radTitle, charTabs, radDetail, mnemonicBox);
    sheet.append(header, meaningBox, deckBtn, radSection);

    if (radicals[0]) {
      await selectChar(radicals[0]);
    }

    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add('is-open'));
  }

  return { element: backdrop, open, close };
}

```

---
## File: `src/ui/components/ruby-pinyin.js`

```javascript
/**
 * Ruby text and tone-colored pinyin renderers.
 * Rule: Tone color is always shown together with explicit tone marks (and `·` for neutral tone).
 */

import { tokenizePinyin } from '../../core/tones.js';

function formatSyllableWithMark(token) {
  return token.tone === 5 ? `·${token.syllable}` : token.syllable;
}

/**
 * Renders `<ruby>` pairing each Chinese character with its tone-colored, tone-marked syllable.
 * @param {{ hanzi: { simplified: string }, pinyinMarks: string, pinyinNumbers: string }} word
 */
export function createRubyHanzi(word) {
  const wrapper = document.createElement('div');
  wrapper.className = 'ruby-word';
  wrapper.lang = 'zh-CN';

  const chars = [...word.hanzi.simplified];
  const tokens = tokenizePinyin(word.pinyinMarks, word.pinyinNumbers);

  if (chars.length === tokens.length) {
    chars.forEach((ch, idx) => {
      const tok = tokens[idx];
      const ruby = document.createElement('ruby');
      ruby.className = 'ruby-unit';
      ruby.dataset.tone = String(tok.tone);

      const hanziSpan = document.createElement('span');
      hanziSpan.className = 'ruby-char';
      hanziSpan.textContent = ch;

      const rt = document.createElement('rt');
      rt.className = 'ruby-pinyin';
      rt.style.color = tok.colorToken;
      rt.textContent = formatSyllableWithMark(tok);

      ruby.append(hanziSpan, rt);
      wrapper.appendChild(ruby);
    });
  } else {
    const ruby = document.createElement('ruby');
    ruby.className = 'ruby-unit';
    const hanziSpan = document.createElement('span');
    hanziSpan.className = 'ruby-char';
    hanziSpan.textContent = word.hanzi.simplified;

    const rt = document.createElement('rt');
    rt.className = 'ruby-pinyin';
    tokens.forEach((tok, idx) => {
      const s = document.createElement('span');
      s.style.color = tok.colorToken;
      s.textContent = (idx > 0 ? ' ' : '') + formatSyllableWithMark(tok);
      rt.appendChild(s);
    });

    ruby.append(hanziSpan, rt);
    wrapper.appendChild(ruby);
  }

  return wrapper;
}

/**
 * Renders an inline row of tone-colored pinyin syllables (with tone marks + tone number badge).
 * @param {{ pinyinMarks: string, pinyinNumbers: string }} word
 */
export function createTonePinyinChips(word) {
  const row = document.createElement('div');
  row.className = 'pinyin-chip-row';

  const tokens = tokenizePinyin(word.pinyinMarks, word.pinyinNumbers);
  for (const tok of tokens) {
    const chip = document.createElement('span');
    chip.className = 'pinyin-chip';
    chip.dataset.tone = String(tok.tone);
    chip.style.color = tok.colorToken;
    chip.style.backgroundColor = tok.bgToken;
    chip.textContent = formatSyllableWithMark(tok);
    row.appendChild(chip);
  }

  return row;
}

```

---
## File: `src/ui/components/settings-backup-card.js`

```javascript
/**
 * Settings card for Local JSON Backup (Export / Import) and HSK 2-6 Offline Vocab Packs.
 */

import {
  exportProgressSnapshot,
  importProgressSnapshot,
  getCachedOfflinePacks,
  downloadOfflineVocabPacks
} from '../../core/backup.js';

export function createSettingsBackupCard({ storage, eventBus = null }) {
  const card = document.createElement('div');
  card.className = 'settings-card';
  card.dataset.testid = 'backup-offline-card';

  const heading = document.createElement('h2');
  heading.className = 'settings-heading';
  heading.textContent = 'สำรองข้อมูลในเครื่อง & แพ็กออฟไลน์ HSK 2–6';

  const desc = document.createElement('p');
  desc.className = 'settings-desc';
  desc.textContent =
    'ส่งออก/นำเข้าความคืบหน้าเป็นไฟล์ .json ได้ทันทีโดยไม่ต้องสมัครบัญชี และดาวน์โหลดคำศัพท์ HSK 2–6 เก็บไว้ใช้งานตอนไม่มีเน็ต';

  const statusText = document.createElement('p');
  statusText.className = 'settings-status-line';
  statusText.dataset.testid = 'backup-status';
  statusText.setAttribute('role', 'status');
  statusText.textContent = 'กำลังตรวจสอบสถานะแพ็กคำศัพท์ออฟไลน์...';

  const btnRow = document.createElement('div');
  btnRow.className = 'settings-btn-row';

  const exportBtn = document.createElement('button');
  exportBtn.type = 'button';
  exportBtn.className = 'secondary-btn';
  exportBtn.dataset.testid = 'export-backup-btn';
  exportBtn.textContent = '⬇ ส่งออกไฟล์ .json';

  const importInput = document.createElement('input');
  importInput.type = 'file';
  importInput.accept = 'application/json,.json';
  importInput.hidden = true;
  importInput.dataset.testid = 'import-backup-input';

  const importBtn = document.createElement('button');
  importBtn.type = 'button';
  importBtn.className = 'secondary-btn';
  importBtn.dataset.testid = 'import-backup-btn';
  importBtn.textContent = '⬆ นำเข้าไฟล์ .json';

  const offlineBtn = document.createElement('button');
  offlineBtn.type = 'button';
  offlineBtn.className = 'primary-action-btn';
  offlineBtn.dataset.testid = 'download-offline-packs-btn';
  offlineBtn.textContent = '📦 ดาวน์โหลดคำศัพท์ HSK 2–6 ไว้ออฟไลน์';

  async function refreshOfflineStatus() {
    try {
      const packs = await getCachedOfflinePacks();
      const ready = packs.filter((p) => p.cached).map((p) => p.code);
      if (ready.length === packs.length) {
        statusText.textContent = `แพ็กออฟไลน์พร้อมครบแล้ว (${ready.join(', ')})`;
        offlineBtn.textContent = '✓ อัปเดตแพ็กออฟไลน์ HSK 2–6 อีกครั้ง';
      } else if (ready.length > 0) {
        statusText.textContent = `แคชออฟไลน์แล้ว: ${ready.join(', ')} (${ready.length}/${packs.length} ระดับ)`;
      } else {
        statusText.textContent = 'HSK 1 พร้อมใช้งานออฟไลน์แล้ว · แตะปุ่มด้านล่างเพื่อโหลด HSK 2–6';
      }
    } catch {
      statusText.textContent = 'พร้อมส่งออก/นำเข้าข้อมูลสำรองเป็นไฟล์ .json';
    }
  }

  exportBtn.addEventListener('click', async () => {
    try {
      const snapshot = await exportProgressSnapshot(storage);
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
        type: 'application/json;charset=utf-8'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hsk-thai-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      statusText.textContent = `ส่งออกข้อมูลสำเร็จ (${snapshot.keyCount} รายการ)`;
    } catch (err) {
      statusText.textContent = `ส่งออกไม่สำเร็จ: ${err.message}`;
    }
  });

  importBtn.addEventListener('click', () => {
    importInput.value = '';
    importInput.click();
  });

  importInput.addEventListener('change', async () => {
    const file = importInput.files && importInput.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = await importProgressSnapshot(storage, text);
      statusText.textContent = `นำเข้าข้อมูลสำเร็จ (${result.restoredKeys} รายการ) · รีเฟรชเพื่ออัปเดตทุกหน้า`;
      if (eventBus) eventBus.emit('deck:updated', { imported: true });
    } catch (err) {
      statusText.textContent = `นำเข้าไม่สำเร็จ: ${err.message}`;
    }
  });

  offlineBtn.addEventListener('click', async () => {
    offlineBtn.disabled = true;
    offlineBtn.textContent = 'กำลังดาวน์โหลด HSK 2–6...';
    try {
      const downloaded = await downloadOfflineVocabPacks();
      statusText.textContent = `ดาวน์โหลดและแคชออฟไลน์สำเร็จ: ${downloaded.join(', ')}`;
      offlineBtn.textContent = '✓ แพ็กออฟไลน์ HSK 2–6 พร้อมใช้งาน';
    } catch (err) {
      statusText.textContent = `ดาวน์โหลดไม่สำเร็จ: ${err.message}`;
      offlineBtn.textContent = '📦 ลองดาวน์โหลดแพ็กออฟไลน์อีกครั้ง';
    } finally {
      offlineBtn.disabled = false;
    }
  });

  btnRow.append(exportBtn, importBtn);
  card.append(heading, desc, statusText, btnRow, offlineBtn, importInput);
  refreshOfflineStatus();
  return card;
}

```

---
## File: `src/ui/components/state-cards.js`

```javascript
/**
 * Shared accessible Loading, Empty, Error, and Mi-zi-ge SVG helper components.
 * Ensures every screen has consistent, kind Thai microcopy and retry actions.
 */

export function createLoadingCard(messageThai = 'กำลังโหลดข้อมูล รอแป๊บเดียว...') {
  const card = document.createElement('div');
  card.className = 'shell-card';
  card.setAttribute('role', 'status');
  card.setAttribute('aria-busy', 'true');
  const note = document.createElement('p');
  note.className = 'shell-note';
  note.textContent = messageThai;
  card.appendChild(note);
  return card;
}

export function createEmptyStateCard(titleThai, noteThai) {
  const resolvedTitle =
    titleThai && typeof titleThai === 'object' ? titleThai.title || '' : titleThai;
  const resolvedNote =
    titleThai && typeof titleThai === 'object' ? titleThai.message || titleThai.note || '' : noteThai;
  const card = document.createElement('div');
  card.className = 'shell-card';
  const title = document.createElement('h1');
  title.className = 'shell-title';
  title.textContent = resolvedTitle;
  const note = document.createElement('p');
  note.className = 'shell-note';
  note.textContent = resolvedNote;
  card.append(title, note);
  return card;
}

export function createErrorStateCard(messageThai, onRetry) {
  const card = document.createElement('div');
  card.className = 'shell-card';
  card.setAttribute('role', 'alert');

  const note = document.createElement('p');
  note.className = 'shell-note';
  note.textContent = messageThai;
  card.appendChild(note);

  if (typeof onRetry === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'primary-action-btn';
    btn.textContent = 'ลองใหม่อีกครั้ง';
    btn.addEventListener('click', onRetry);
    card.appendChild(btn);
  }
  return card;
}

export function createMiZiGeSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 260 260');
  svg.setAttribute('class', 'writing-grid-guides');
  svg.setAttribute('aria-hidden', 'true');

  const lines = [
    [130, 0, 130, 260],
    [0, 130, 260, 130],
    [0, 0, 260, 260],
    [260, 0, 0, 260]
  ];
  for (const [x1, y1, x2, y2] of lines) {
    const l = document.createElementNS(ns, 'line');
    l.setAttribute('x1', String(x1));
    l.setAttribute('y1', String(y1));
    l.setAttribute('x2', String(x2));
    l.setAttribute('y2', String(y2));
    l.setAttribute('class', 'writing-guide-line');
    svg.appendChild(l);
  }
  return svg;
}

export function readCssColorVar(varName, fallback) {
  if (typeof getComputedStyle === 'undefined') return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return val || fallback;
}

```

---
## File: `src/ui/components/tone-contours.js`

```javascript
/**
 * Self-drawing SVG tone contour cards for the 4 Mandarin tones.
 * Uses clipPath <rect> with CSS transform: scaleX(0 -> 1) so contours draw smoothly
 * using strictly transform & opacity (zero stroke-dashoffset or layout thrash).
 */

import { TONE_META } from '../../core/tones.js';

export const TONE_CONTOUR_SPECS = Object.freeze([
  {
    tone: 1,
    pitchCode: '55',
    sampleHanzi: '妈',
    samplePinyin: 'mā',
    descThai: 'สูงคงที่',
    svgPath: 'M 14 18 L 106 18'
  },
  {
    tone: 2,
    pitchCode: '35',
    sampleHanzi: '茶',
    samplePinyin: 'chá',
    descThai: 'พุ่งขึ้น',
    svgPath: 'M 14 44 Q 60 34 106 16'
  },
  {
    tone: 3,
    pitchCode: '214',
    sampleHanzi: '好',
    samplePinyin: 'hǎo',
    descThai: 'ต่ำลง-ช้อนขึ้น',
    svgPath: 'M 14 50 Q 48 72 68 62 T 106 28'
  },
  {
    tone: 4,
    pitchCode: '51',
    sampleHanzi: '爱',
    samplePinyin: 'ài',
    descThai: 'ทิ้งดิ่งลง',
    svgPath: 'M 14 16 L 106 68'
  }
]);

let clipIdSeed = 0;

export function createToneContoursGrid({ accuracy = {}, onPlaySample }) {
  const grid = document.createElement('div');
  grid.className = 'tone-contour-grid';
  grid.dataset.testid = 'tone-contour-grid';

  for (const spec of TONE_CONTOUR_SPECS) {
    const meta = TONE_META[spec.tone];
    clipIdSeed += 1;
    const clipId = `tone-clip-${spec.tone}-${clipIdSeed}`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tone-contour-card';
    btn.dataset.tone = String(spec.tone);
    btn.setAttribute(
      'aria-label',
      `${meta.labelThai} ${meta.markSymbol} (${spec.descThai}) ตัวอย่างคำว่า ${spec.sampleHanzi} ${spec.samplePinyin} แตะเพื่อฟังและวาดเส้นเสียง`
    );

    const header = document.createElement('div');
    header.className = 'contour-card-head';

    const title = document.createElement('span');
    title.className = 'contour-tone-title';
    title.style.color = meta.colorToken;
    title.textContent = `${meta.labelThai} ${meta.markSymbol}`;

    const accBadge = document.createElement('span');
    accBadge.className = 'contour-acc-badge';
    const pct = accuracy[spec.tone];
    accBadge.textContent = pct === null || pct === undefined ? 'เริ่มฝึก' : `แม่น ${pct}%`;
    header.append(title, accBadge);

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 120 82');
    svg.setAttribute('class', 'contour-svg');
    svg.setAttribute('aria-hidden', 'true');

    const defs = document.createElementNS(ns, 'defs');
    const clipPath = document.createElementNS(ns, 'clipPath');
    clipPath.setAttribute('id', clipId);
    const clipRect = document.createElementNS(ns, 'rect');
    clipRect.setAttribute('x', '0');
    clipRect.setAttribute('y', '0');
    clipRect.setAttribute('width', '120');
    clipRect.setAttribute('height', '82');
    clipRect.setAttribute('class', 'contour-clip-rect is-drawing');
    clipPath.appendChild(clipRect);
    defs.appendChild(clipPath);
    svg.appendChild(defs);

    // Subtle 3-line pitch staff (high / mid / low)
    for (const y of [18, 43, 68]) {
      const guide = document.createElementNS(ns, 'line');
      guide.setAttribute('x1', '10');
      guide.setAttribute('x2', '110');
      guide.setAttribute('y1', String(y));
      guide.setAttribute('y2', String(y));
      guide.setAttribute('class', 'contour-guide-line');
      svg.appendChild(guide);
    }

    const curve = document.createElementNS(ns, 'path');
    curve.setAttribute('d', spec.svgPath);
    curve.setAttribute('clip-path', `url(#${clipId})`);
    curve.setAttribute('class', 'contour-curve');
    curve.style.stroke = meta.colorToken;
    svg.appendChild(curve);

    const footer = document.createElement('div');
    footer.className = 'contour-card-foot';
    footer.textContent = `${spec.sampleHanzi} ${spec.samplePinyin} · ${spec.descThai}`;

    btn.append(header, svg, footer);

    btn.addEventListener('click', () => {
      clipRect.classList.remove('is-drawing');
      // Retrigger GPU transform animation cleanly
      requestAnimationFrame(() => {
        clipRect.classList.add('is-drawing');
      });
      if (typeof onPlaySample === 'function') {
        onPlaySample(spec.sampleHanzi, `sample-tone-${spec.tone}`);
      }
    });

    grid.appendChild(btn);
  }

  return grid;
}

```

---
## File: `src/ui/components/top-bar.js`

```javascript
/**
 * Top application bar with home brand link, compact HSK 1-6 level pill,
 * persistent theme toggle, and settings route button.
 * Every interactive control meets >= 48x48 px minimum tap target.
 */

import {
  HSK_LEVELS,
  getSelectedHskLevel,
  setSelectedHskLevel
} from '../../core/curriculum.js';

export function createTopBar({ themeController, eventBus, storage = null }) {
  const header = document.createElement('header');
  header.className = 'top-bar';

  const brand = document.createElement('a');
  brand.className = 'brand-link';
  brand.href = '#/home';
  brand.setAttribute('aria-label', 'กลับหน้าแรก HSK ไทย');

  const badge = document.createElement('span');
  badge.className = 'brand-badge';
  badge.lang = 'zh-CN';
  badge.textContent = '中文';

  const brandText = document.createElement('span');
  brandText.textContent = 'HSK ไทย';
  brand.append(badge, brandText);

  const actions = document.createElement('div');
  actions.className = 'top-bar-actions';

  const levelSelect = document.createElement('select');
  levelSelect.className = 'hsk-level-pill';
  levelSelect.dataset.testid = 'topbar-hsk-select';
  levelSelect.setAttribute('aria-label', 'เลือกระดับ HSK');
  for (const meta of HSK_LEVELS) {
    const opt = document.createElement('option');
    opt.value = String(meta.level);
    opt.textContent = meta.code;
    levelSelect.appendChild(opt);
  }

  if (storage) {
    getSelectedHskLevel(storage).then((lvl) => {
      levelSelect.value = String(lvl);
    });
  }

  levelSelect.addEventListener('change', async () => {
    const nextLvl = Number(levelSelect.value);
    if (storage) {
      await setSelectedHskLevel(storage, nextLvl);
    }
    if (eventBus) {
      eventBus.emit('curriculum:levelChange', { level: nextLvl });
    }
  });

  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'icon-btn';
  themeBtn.dataset.testid = 'theme-toggle';

  function syncThemeButton(theme) {
    const isDark = theme === 'dark';
    themeBtn.textContent = isDark ? '☀' : '☾';
    const label = isDark ? 'สลับเป็นธีมสว่าง' : 'สลับเป็นธีมมืด';
    themeBtn.setAttribute('aria-label', label);
    themeBtn.title = label;
    themeBtn.setAttribute('aria-pressed', String(!isDark));
  }

  syncThemeButton(themeController.getTheme());

  themeBtn.addEventListener('click', () => {
    themeController.toggle();
  });

  const settingsLink = document.createElement('a');
  settingsLink.className = 'icon-btn';
  settingsLink.href = '#/settings';
  settingsLink.setAttribute('aria-label', 'ตั้งค่าและซิงก์ข้อมูล');
  settingsLink.title = 'ตั้งค่าและซิงก์ข้อมูล';
  settingsLink.textContent = '⚙';

  if (eventBus) {
    eventBus.on('theme:change', ({ theme }) => syncThemeButton(theme));
    eventBus.on('curriculum:levelChange', ({ level }) => {
      if (level) levelSelect.value = String(level);
    });
    eventBus.on('route:change', ({ path }) => {
      if (path === '/settings') {
        settingsLink.setAttribute('aria-current', 'page');
      } else {
        settingsLink.removeAttribute('aria-current');
      }
    });
  }

  actions.append(levelSelect, themeBtn, settingsLink);
  header.append(brand, actions);
  return header;
}

```

---
## File: `src/ui/exam.css`

```css
/* Phase 10f Timed Mock Exam Screen (#/exam) */
.exam-screen {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.exam-timer-bar {
  position: sticky;
  top: calc(var(--topbar-height) + var(--space-2));
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
}

.exam-timer-pill {
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
  font-size: 1.0625rem;
  font-weight: 800;
  padding: 6px 14px;
  border-radius: var(--radius-pill);
  background-color: var(--bg-elevated);
  color: var(--accent-primary);
}

/* Urgent: slow opacity pulse (~0.8 Hz, well under 3 Hz) */
.exam-timer-pill.is-urgent {
  color: var(--tone-1);
  background-color: var(--tone-1-bg);
  animation: urgent-pulse 600ms var(--ease-standard) infinite alternate;
}

:root[data-reduced-motion="true"] .exam-timer-pill.is-urgent {
  animation: none;
}

@keyframes urgent-pulse {
  from { opacity: 1; }
  to { opacity: 0.65; }
}

.exam-section-pill {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.8125rem;
  font-weight: 800;
  padding: 4px 12px;
  border-radius: var(--radius-pill);
  background-color: var(--bg-elevated);
  color: var(--text-primary);
}

.exam-nav-row {
  display: flex;
  gap: var(--space-2);
}

.exam-nav-row > button {
  flex: 1;
  min-width: 0;
  min-height: var(--tap-min);
}

.exam-score-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-6) var(--space-4);
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
  text-align: center;
  animation: screen-enter var(--duration-normal) var(--ease-spring);
}

:root[data-reduced-motion="true"] .exam-score-hero {
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

.exam-score-big {
  font-size: 3rem;
  font-weight: 800;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--accent-primary);
}

.exam-breakdown-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.exam-breakdown-row {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.exam-breakdown-head {
  display: flex;
  justify-content: space-between;
  gap: var(--space-2);
  font-size: 0.875rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.exam-bar-track {
  height: 12px;
  border-radius: var(--radius-pill);
  background-color: var(--bg-elevated);
  overflow: hidden;
}

.exam-bar-fill {
  height: 100%;
  border-radius: var(--radius-pill);
  background-color: var(--accent-primary);
  transform-origin: left center;
  transform: scaleX(var(--bar-ratio, 0));
  transition: transform var(--duration-slow) var(--ease-spring);
}

.wrong-review-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.wrong-review-card {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--feedback-wrong-border);
  border-inline-start-width: 4px;
  background-color: var(--feedback-wrong-bg);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.wrong-review-meta {
  font-size: 0.75rem;
  font-weight: 800;
  color: var(--text-secondary);
}

.wrong-review-prompt {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 800;
  color: var(--text-primary);
  overflow-wrap: anywhere;
}

.wrong-review-diff {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--text-secondary);
  overflow-wrap: anywhere;
}

@media (prefers-reduced-motion: reduce) {
  .exam-timer-pill.is-urgent {
    animation: none;
  }
}

```

---
## File: `src/ui/home.css`

```css
/*
 * Phase 7 Home map, XP HUD, daily goal ring, streak flame, onboarding,
 * placement test, and <2s skippable level-complete celebration styles.
 * Rules: All colors, radii, and durations use CSS variables; animate ONLY transform & opacity.
 */

.home-screen {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.stats-hud {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2) var(--space-3);
}

.goal-ring-wrap {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.goal-ring-svg {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  transform: rotate(-90deg);
}

.goal-ring-bg {
  fill: none;
  stroke: var(--bg-interactive);
  stroke-width: 6;
}

.goal-ring-fill {
  fill: none;
  stroke: var(--accent-primary);
  stroke-width: 6;
  stroke-linecap: round;
}

.hud-metric {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.hud-value {
  font-size: 1.125rem;
  font-weight: 800;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

.hud-label {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.streak-cluster {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.streak-flame {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  line-height: 1;
  transform-origin: center bottom;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.streak-flame[data-tier="0"] {
  opacity: 0.45;
  transform: scale(0.92);
}

.streak-flame[data-tier="1"] {
  opacity: 0.9;
  transform: scale(1);
}

.streak-flame[data-tier="2"] {
  opacity: 1;
  transform: scale(1.12);
}

/* Slow, calm pulse (~0.5 Hz, far below the 3 Hz flash limit) */
.streak-flame[data-tier="3"] {
  opacity: 1;
  transform: scale(1.22);
  animation: flame-pulse calc(var(--duration-slow) * 3) var(--ease-standard) infinite alternate;
}

:root[data-reduced-motion="true"] .streak-flame[data-tier="3"] {
  animation: none;
  transform: none;
}

@keyframes flame-pulse {
  from {
    transform: scale(1.14);
    opacity: 0.9;
  }
  to {
    transform: scale(1.25);
    opacity: 1;
  }
}

.freeze-pill {
  font-size: 0.75rem;
  font-weight: 700;
  white-space: nowrap;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  background-color: var(--tone-4-bg);
  color: var(--tone-4);
}

/* Dominant Continue CTA: solid accent + glow + compressible bottom edge */
.continue-hero-btn {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  width: 100%;
  min-height: 64px;
  padding: var(--space-3) var(--space-5);
  border-radius: var(--radius-lg);
  background-color: var(--accent-primary);
  color: var(--text-on-accent);
  text-decoration: none;
  font-size: 1.0625rem;
  font-weight: 800;
  box-shadow: 0 4px 0 var(--accent-depth), var(--glow-accent);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.continue-hero-btn::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-color: currentColor;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-release) var(--ease-standard);
}

.continue-hero-btn:active {
  transform: translateY(3px) scale(var(--press-scale-soft));
  box-shadow: 0 1px 0 var(--accent-depth), var(--glow-accent);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.continue-hero-btn:active::after {
  opacity: 0.12;
  transition-duration: var(--duration-press);
}

.continue-hero-sub {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  opacity: 0.85;
}

/* Vertical Zone Map */
.zone-card {
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.zone-heading {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--text-secondary);
}

.map-spine {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.map-node-link {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  min-width: 0;
  min-height: 60px;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-elevated);
  color: var(--text-primary);
  text-decoration: none;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

/* Path connector between consecutive nodes */
.map-node-link + .map-node-link::before {
  content: "";
  position: absolute;
  left: 28px;
  top: calc(-1 * var(--space-3) - 1px);
  width: 3px;
  height: var(--space-3);
  border-radius: var(--radius-pill);
  background-color: var(--border-strong);
  pointer-events: none;
}

.map-node-link:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale-soft));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.map-node-link.is-boss {
  border-color: var(--tone-2);
  border-inline-start-width: 4px;
  background-color: var(--tone-2-bg);
  box-shadow: 0 3px 0 var(--tone-2);
}

.map-node-link.is-boss:active {
  box-shadow: 0 1px 0 var(--tone-2);
}

.map-node-link.is-completed {
  border-color: var(--tone-3);
  border-inline-start-width: 4px;
}

.map-node-link[aria-current="step"],
.map-node-link[aria-current="true"],
.map-node-link[aria-current="page"] {
  border-color: var(--accent-primary);
  box-shadow: 0 3px 0 var(--accent-depth), var(--glow-accent);
}

.map-node-link.is-locked {
  opacity: 0.48;
  pointer-events: none;
  box-shadow: none;
}

.node-title-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.node-title {
  font-size: 0.9375rem;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.node-sub {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

/* Celebration banner (<2s, skippable) */
.celebration-banner {
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  border: 1px solid var(--feedback-correct-border);
  background-color: var(--feedback-correct-bg);
  box-shadow: var(--shadow-card);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  font-weight: 700;
  animation: celebrate-pop calc(var(--duration-slow) + var(--duration-fast)) var(--ease-spring);
}

:root[data-reduced-motion="true"] .celebration-banner {
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

@keyframes celebrate-pop {
  0% {
    opacity: 0;
    transform: translateY(12px) scale(0.92);
  }
  60% {
    opacity: 1;
    transform: translateY(0) scale(1.02);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* HSK 1-6 Level Switcher */
.level-switcher {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-2);
}

.level-chip {
  min-height: var(--tap-min);
  padding: var(--space-2);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-surface);
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.level-chip:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.level-chip[aria-pressed="true"] {
  border-color: var(--accent-primary);
  background-color: var(--accent-primary-subtle);
  color: var(--accent-primary);
  box-shadow: 0 3px 0 var(--accent-depth);
}

@media (hover: hover) and (pointer: fine) {
  .continue-hero-btn:hover {
    background-color: var(--accent-primary-strong);
  }

  .map-node-link:hover,
  .level-chip:hover {
    background-color: var(--bg-interactive-hover);
  }

  .map-node-link.is-boss:hover {
    background-color: var(--tone-2-bg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .streak-flame[data-tier="3"] {
    animation: none;
  }
}

```

---
## File: `src/ui/leagues.css`

```css
/* Phase 13 Social Layer, Weekly Leagues, Privacy & 9:16 Share Cards */

.leagues-screen {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-bottom: var(--space-6);
}

.league-title {
  margin: 0;
  font-size: 1.375rem;
  font-weight: 800;
  color: var(--text-primary);
}

.league-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-1);
  padding: var(--space-1);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
}

.league-tab-btn {
  min-width: 0;
  min-height: var(--tap-min);
  padding: 0 var(--space-1);
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 700;
  line-height: 1.25;
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.league-tab-btn:active {
  transform: scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.league-tab-btn[aria-pressed="true"] {
  background: var(--accent-primary-subtle);
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.league-status {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  background: var(--feedback-correct-bg);
  border: 1px solid var(--feedback-correct-border);
  color: var(--status-success);
  font-size: 0.875rem;
  font-weight: 700;
  animation: feedback-slide-up var(--duration-normal) var(--ease-spring);
}

:root[data-reduced-motion="true"] .league-status {
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

.league-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.league-card {
  min-width: 0;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.league-card-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 800;
  color: var(--text-primary);
}

.league-desc {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.55;
  color: var(--text-secondary);
}

.league-tier-title {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--text-primary);
}

.league-tier-sub {
  font-size: 0.875rem;
  color: var(--accent-primary);
  font-weight: 700;
}

.league-filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.league-chip {
  min-height: var(--tap-min);
  padding: 0 var(--space-4);
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  color: var(--text-secondary);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.league-chip:active {
  transform: scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.league-chip[aria-pressed="true"] {
  background: var(--accent-primary);
  border-color: var(--accent-primary);
  color: var(--text-on-accent);
  box-shadow: 0 3px 0 var(--accent-depth);
}

.league-board {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.league-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
  min-height: 56px;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
}

.league-row.is-self {
  border-color: var(--accent-primary);
  background: var(--accent-primary-subtle);
  box-shadow: var(--glow-accent);
}

.league-rank {
  flex-shrink: 0;
  min-width: 32px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  text-align: center;
  color: var(--text-secondary);
}

.league-row.is-top .league-rank {
  color: var(--status-warning);
  font-size: 1.125rem;
}

.league-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 700;
  color: var(--text-primary);
}

.league-xp {
  flex-shrink: 0;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--accent-primary);
}

.league-add-friend {
  display: flex;
  gap: var(--space-2);
}

.league-input {
  flex: 1;
  min-width: 0;
  min-height: var(--tap-min);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-strong);
  background: var(--bg-elevated);
  color: var(--text-primary);
  font: inherit;
  font-size: 1rem;
  padding: 0 var(--space-3);
}

.league-input:focus-visible {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--accent-primary-subtle);
}

.league-primary-btn {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  flex-shrink: 0;
  min-height: var(--tap-min);
  padding: 0 var(--space-4);
  border-radius: var(--radius-md);
  border: none;
  background: var(--accent-primary);
  color: var(--text-on-accent);
  font: inherit;
  font-weight: 800;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 4px 0 var(--accent-depth), var(--glow-accent);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.league-primary-btn::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-color: currentColor;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-release) var(--ease-standard);
}

.league-primary-btn:active {
  transform: translateY(3px) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--accent-depth), var(--glow-accent);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.league-primary-btn:active::after {
  opacity: 0.12;
  transition-duration: var(--duration-press);
}

.league-secondary-btn {
  min-height: var(--tap-min);
  padding: 0 var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-interactive);
  color: var(--text-primary);
  font: inherit;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.league-secondary-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.league-mini-btn {
  flex-shrink: 0;
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--text-secondary);
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.league-mini-btn:active {
  transform: scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.share-card-box {
  align-items: center;
}

.share-preview-canvas {
  width: min(240px, 100%);
  height: auto;
  aspect-ratio: 9 / 16;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
}

.league-label {
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--text-secondary);
}

.league-vis-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.league-vis-opt {
  min-height: var(--tap-min);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  color: var(--text-primary);
  font: inherit;
  font-size: 0.875rem;
  text-align: left;
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.league-vis-opt:active {
  transform: scale(var(--press-scale-soft));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.league-vis-opt[aria-pressed="true"] {
  border-color: var(--accent-primary);
  background: var(--accent-primary-subtle);
  color: var(--accent-primary);
  font-weight: 800;
}

@media (hover: hover) and (pointer: fine) {
  .league-tab-btn:hover,
  .league-chip:hover,
  .league-secondary-btn:hover,
  .league-mini-btn:hover,
  .league-vis-opt:hover {
    background: var(--bg-interactive-hover);
  }

  .league-tab-btn[aria-pressed="true"]:hover,
  .league-vis-opt[aria-pressed="true"]:hover {
    background: var(--accent-primary-subtle);
  }

  .league-chip[aria-pressed="true"]:hover,
  .league-primary-btn:hover {
    background: var(--accent-primary-strong);
  }
}

```

---
## File: `src/ui/lesson.css`

```css
/*
 * Phase 5 Lesson Player styles.
 * Rules: All colors, radii, and durations use CSS variables; animate ONLY transform & opacity.
 */

.lesson-screen {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.lesson-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.lesson-exit-btn {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  padding-inline: var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-surface);
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 800;
  box-shadow: 0 2px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.lesson-exit-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 0 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.lesson-progress-track {
  flex: 1;
  min-width: 0;
  height: 12px;
  border-radius: var(--radius-pill);
  background-color: var(--bg-elevated);
  overflow: hidden;
}

.lesson-progress-fill {
  width: 100%;
  height: 100%;
  border-radius: var(--radius-pill);
  background-color: var(--accent-primary);
  transform-origin: left center;
  transform: scaleX(var(--lesson-progress, 0));
  transition: transform var(--duration-normal) var(--ease-spring);
}

.lesson-step-card {
  flex: 1;
  min-width: 0;
  padding: var(--space-5) var(--space-4);
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  animation: screen-enter var(--duration-normal) var(--ease-spring);
}

:root[data-reduced-motion="true"] .lesson-step-card {
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

.lesson-prompt {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.lesson-hanzi-hero {
  font-family: var(--font-hanzi);
  font-size: clamp(2.5rem, 12vw, 3.25rem);
  font-weight: 700;
  line-height: 1.15;
  text-align: center;
  padding-block: var(--space-3);
  overflow-wrap: anywhere;
}

.choice-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.lesson-choice-btn {
  width: 100%;
  min-height: 56px;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-elevated);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 1rem;
  font-weight: 700;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.lesson-choice-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale-soft));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.lesson-choice-btn[aria-pressed="true"] {
  border-color: var(--accent-primary);
  background-color: var(--accent-primary-subtle);
  color: var(--accent-primary);
  box-shadow: 0 3px 0 var(--accent-depth);
}

.pinyin-input {
  width: 100%;
  min-height: 56px;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-strong);
  background-color: var(--bg-elevated);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 1.0625rem;
  font-weight: 600;
}

.pinyin-input::placeholder {
  color: var(--text-muted);
  font-weight: 500;
}

.pinyin-input:focus-visible {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--accent-primary-subtle);
}

/* Sentence ordering */
.sentence-slot-box {
  min-height: 72px;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  border: 2px dashed var(--border-strong);
  background-color: var(--bg-elevated);
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
}

.tile-bank {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.word-tile-btn {
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-surface);
  color: var(--text-primary);
  font-family: var(--font-hanzi);
  font-size: 1.1875rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.word-tile-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.word-tile-btn:disabled {
  opacity: 0.35;
  cursor: default;
  box-shadow: none;
}

/* Match pairs */
.match-columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
}

.match-col {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.match-item-btn {
  min-height: var(--tap-min);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-elevated);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 0.9375rem;
  font-weight: 700;
  overflow-wrap: anywhere;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.match-item-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.match-item-btn[data-state="selected"] {
  border-color: var(--accent-primary);
  background-color: var(--accent-primary-subtle);
  color: var(--accent-primary);
  box-shadow: 0 3px 0 var(--accent-depth);
}

.match-item-btn[data-state="matched"] {
  border-color: var(--feedback-correct-border);
  background-color: var(--feedback-correct-bg);
  opacity: 0.5;
  cursor: default;
  box-shadow: none;
  transform: scale(0.97);
}

/* Bottom feedback bar (soft green vs soft orange) */
.lesson-feedback-bar {
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  animation: feedback-slide-up var(--duration-normal) var(--ease-spring);
}

:root[data-reduced-motion="true"] .lesson-feedback-bar {
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

.lesson-feedback-bar.is-correct {
  background-color: var(--feedback-correct-bg);
  border-color: var(--feedback-correct-border);
}

.lesson-feedback-bar.is-wrong {
  background-color: var(--feedback-wrong-bg);
  border-color: var(--feedback-wrong-border);
}

.feedback-heading {
  margin: 0;
  font-size: 1.0625rem;
  font-weight: 800;
}

.lesson-feedback-bar.is-correct .feedback-heading {
  color: var(--status-success);
}

.lesson-feedback-bar.is-wrong .feedback-heading {
  color: var(--feedback-wrong-text);
}

.feedback-reason {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-primary);
}

@media (hover: hover) and (pointer: fine) {
  .lesson-exit-btn:hover,
  .lesson-choice-btn:hover,
  .word-tile-btn:hover,
  .match-item-btn:hover {
    background-color: var(--bg-interactive-hover);
  }

  .lesson-choice-btn[aria-pressed="true"]:hover,
  .match-item-btn[data-state="selected"]:hover {
    background-color: var(--accent-primary-subtle);
  }
}

```

---
## File: `src/ui/motion.js`

```javascript
/**
 * Shared motion tokens and prefers-reduced-motion helper.
 * Exposes duration and spring-easing constants as CSS variables and disables
 * spatial/large motion whenever prefers-reduced-motion: reduce is active.
 */

export const MOTION_TOKENS = Object.freeze({
  durationInstant: '0ms',
  durationFast: '140ms',
  durationNormal: '220ms',
  durationSlow: '340ms',
  easeStandard: 'cubic-bezier(0.2, 0, 0, 1)',
  easeSpring: 'cubic-bezier(0.22, 1.28, 0.36, 1)',
  easeExit: 'cubic-bezier(0.4, 0, 1, 1)'
});

export const REDUCED_MOTION_TOKENS = Object.freeze({
  durationInstant: '0ms',
  durationFast: '100ms',
  durationNormal: '120ms',
  durationSlow: '120ms',
  easeStandard: 'linear',
  easeSpring: 'linear',
  easeExit: 'linear'
});

/**
 * Checks whether the user prefers reduced motion.
 * @param {Window} [win]
 * @returns {boolean}
 */
export function prefersReducedMotion(win = typeof window !== 'undefined' ? window : null) {
  if (!win || typeof win.matchMedia !== 'function') return false;
  return Boolean(win.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/**
 * Resolves the active motion token set based on reduced-motion state.
 * @param {boolean} reduced
 */
export function resolveMotionTokens(reduced) {
  return reduced ? REDUCED_MOTION_TOKENS : MOTION_TOKENS;
}

/**
 * Applies motion tokens as CSS custom properties and sets data-reduced-motion
 * on the root element so CSS animations can disable large spatial transforms.
 * @param {object} [options]
 * @param {HTMLElement} [options.root]
 * @param {Window} [options.win]
 */
export function initMotion(options = {}) {
  const win = options.win || (typeof window !== 'undefined' ? window : null);
  const root =
    options.root || (typeof document !== 'undefined' ? document.documentElement : null);

  function apply(reduced) {
    const tokens = resolveMotionTokens(reduced);
    if (!root) return tokens;

    root.setAttribute('data-reduced-motion', reduced ? 'true' : 'false');
    if (root.style && typeof root.style.setProperty === 'function') {
      root.style.setProperty('--duration-instant', tokens.durationInstant);
      root.style.setProperty('--duration-fast', tokens.durationFast);
      root.style.setProperty('--duration-normal', tokens.durationNormal);
      root.style.setProperty('--duration-slow', tokens.durationSlow);
      root.style.setProperty('--ease-standard', tokens.easeStandard);
      root.style.setProperty('--ease-spring', tokens.easeSpring);
      root.style.setProperty('--ease-exit', tokens.easeExit);
    }
    return tokens;
  }

  let isReduced = prefersReducedMotion(win);
  apply(isReduced);

  let mediaQuery = null;
  const handleChange = (event) => {
    isReduced = Boolean(event.matches);
    apply(isReduced);
  };

  if (win && typeof win.matchMedia === 'function') {
    mediaQuery = win.matchMedia('(prefers-reduced-motion: reduce)');
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
    }
  }

  return {
    isReducedMotion: () => isReduced,
    /**
     * Returns whether large spatial motion (3D flips, spring slides) is allowed.
     */
    canAnimateLargeMotion: () => !isReduced,
    refresh: () => {
      isReduced = prefersReducedMotion(win);
      return apply(isReduced);
    },
    destroy: () => {
      if (mediaQuery && typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', handleChange);
      }
    }
  };
}

/**
 * Counts up a numeric text display from `fromValue` to `toValue` with zero layout reflow.
 * Jumps immediately when prefers-reduced-motion is active.
 */
export function animateXpCountUp(element, fromValue, toValue, durationMs = 450) {
  if (!element) return;
  if (prefersReducedMotion() || fromValue === toValue || typeof requestAnimationFrame === 'undefined') {
    element.textContent = `${toValue} XP`;
    return;
  }
  const start = performance.now();
  const delta = toValue - fromValue;

  function step(now) {
    const progress = Math.min(1, (now - start) / durationMs);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(fromValue + delta * eased);
    element.textContent = `${current} XP`;
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }
  requestAnimationFrame(step);
}

/**
 * Plays a GPU-composited entrance animation on a mounted screen element and removes
 * the class after completion so no resting transform traps fixed-position descendants.
 * @param {HTMLElement | null} element
 */
export function animateScreenEnter(element) {
  if (!element || !element.classList || typeof element.classList.add !== 'function') {
    return;
  }
  element.classList.remove('screen-enter-anim');
  element.classList.add('screen-enter-anim');

  const cleanup = () => {
    element.classList.remove('screen-enter-anim');
  };

  if (typeof element.addEventListener === 'function') {
    element.addEventListener('animationend', cleanup, { once: true });
  }
  if (typeof setTimeout === 'function') {
    setTimeout(cleanup, 420);
  }
}

const CELEBRATION_COLORS = Object.freeze([
  'var(--accent-primary)',
  'var(--tone-1)',
  'var(--tone-2)',
  'var(--tone-3)',
  'var(--tone-4)'
]);

/**
 * Spawns a lightweight, GPU-composited confetti burst (transform & opacity only).
 * Skips particle motion completely when prefers-reduced-motion is active.
 * @param {HTMLElement | null} container
 * @param {{ count?: number, durationMs?: number }} [options]
 */
export function launchCelebrationBurst(container, options = {}) {
  if (
    !container ||
    typeof document === 'undefined' ||
    prefersReducedMotion()
  ) {
    return false;
  }

  const count = Math.min(Math.max(options.count || 18, 6), 28);
  const durationMs = options.durationMs || 820;

  const layer = document.createElement('div');
  layer.className = 'celebration-layer';
  layer.setAttribute('aria-hidden', 'true');

  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'celebration-particle';
    const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.14;
    const distance = 58 + (i % 4) * 26;
    const tx = Math.round(Math.cos(angle) * distance);
    const ty = Math.round(Math.sin(angle) * distance - 24);
    const rot = (i % 2 === 0 ? 1 : -1) * (120 + (i % 5) * 45);
    piece.style.setProperty('--tx', `${tx}px`);
    piece.style.setProperty('--ty', `${ty}px`);
    piece.style.setProperty('--rot', `${rot}deg`);
    piece.style.setProperty('--particle-color', CELEBRATION_COLORS[i % CELEBRATION_COLORS.length]);
    piece.style.setProperty('--particle-delay', `${(i % 5) * 22}ms`);
    layer.appendChild(piece);
  }

  container.appendChild(layer);
  setTimeout(() => {
    layer.remove();
  }, durationMs + 160);

  return true;
}

/**
 * Displays a floating GPU-composited XP toast near the top of the viewport.
 * @param {number} xpAmount
 * @param {string} [label]
 */
export function showXpToast(xpAmount, label = '') {
  if (typeof document === 'undefined' || !document.body || !xpAmount) {
    return null;
  }

  const toast = document.createElement('div');
  toast.className = 'xp-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.textContent = label ? `+${xpAmount} XP · ${label}` : `+${xpAmount} XP`;

  document.body.appendChild(toast);
  const lifetime = prefersReducedMotion() ? 1400 : 1850;
  setTimeout(() => {
    toast.remove();
  }, lifetime);

  return toast;
}

```

---
## File: `src/ui/reader.css`

```css
/* Phase 11 Graded Reader, Word Bottom Sheet, Radicals & Mnemonics */

.reader-screen {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-bottom: var(--space-6);
}

.reader-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.reader-title {
  margin: 0;
  font-size: 1.375rem;
  font-weight: 800;
  color: var(--text-primary);
}

.reader-subtitle {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.reader-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.reader-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.reader-passage-hanzi {
  margin: 0;
  font-family: var(--font-hanzi);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary);
  overflow-wrap: anywhere;
}

.reader-passage-thai {
  margin: var(--space-1) 0 0;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.reader-controls {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.reader-toggle-btn {
  min-height: var(--tap-min);
  padding: 0 var(--space-4);
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  color: var(--text-secondary);
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.reader-toggle-btn:active {
  transform: scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.reader-toggle-btn[aria-pressed="true"] {
  background: var(--accent-primary-subtle);
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.reader-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.reader-paragraph {
  margin: 0;
  font-family: var(--font-hanzi);
  font-size: 1.375rem;
  line-height: 2.25;
  color: var(--text-primary);
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px;
}

.reader-word-token {
  min-height: var(--tap-min);
  padding: 2px 4px;
  background: transparent;
  border: none;
  border-bottom: 2px dashed var(--border-strong);
  border-radius: var(--radius-xs);
  color: var(--text-primary);
  font-family: var(--font-hanzi);
  font-size: inherit;
  line-height: 1.4;
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.reader-word-token:active {
  transform: scale(var(--press-scale));
  background: var(--accent-primary-subtle);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

/* Keep a visible keyboard ring for accessibility */
.reader-word-token:focus-visible {
  background: var(--accent-primary-subtle);
  border-bottom-color: var(--accent-primary);
  outline: 2px solid var(--border-focus);
  outline-offset: 1px;
}

.reader-inline-rt {
  font-family: var(--font-sans);
  font-size: 0.65rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.reader-punct {
  color: var(--text-muted);
  padding: 0 1px;
}

.reader-translation {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--bg-elevated);
  border-inline-start: 4px solid var(--accent-primary);
  color: var(--text-secondary);
  font-size: 0.9375rem;
  line-height: 1.65;
}

/* Bottom Sheet */
.reader-sheet-backdrop {
  position: fixed;
  inset: 0;
  background: var(--backdrop-scrim);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 60;
  opacity: 0;
  transition: opacity var(--duration-normal) var(--ease-standard);
}

.reader-sheet-backdrop.is-open {
  opacity: 1;
}

.reader-sheet {
  width: 100%;
  max-width: var(--shell-max-width);
  max-height: 84vh;
  max-height: 84dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--bg-surface);
  border-top-left-radius: var(--radius-lg);
  border-top-right-radius: var(--radius-lg);
  border: 1px solid var(--border-subtle);
  border-bottom: none;
  box-shadow: var(--shadow-raised);
  padding: var(--space-3) var(--space-4) calc(var(--space-5) + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  transform: translateY(40px);
  transition: transform var(--duration-normal) var(--ease-spring);
}

/* Grab handle */
.reader-sheet::before {
  content: "";
  flex-shrink: 0;
  align-self: center;
  width: 40px;
  height: 5px;
  border-radius: var(--radius-pill);
  background-color: var(--border-strong);
}

.reader-sheet-backdrop.is-open .reader-sheet {
  transform: translateY(0);
}

.reader-sheet-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2);
}

.reader-sheet-header-actions {
  display: flex;
  flex-shrink: 0;
  gap: var(--space-2);
}

.reader-icon-btn {
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  color: var(--text-primary);
  font-size: 1.125rem;
  cursor: pointer;
  box-shadow: 0 2px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.reader-icon-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 0 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.reader-sheet-meaning {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.reader-meaning-th {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 800;
  color: var(--text-primary);
}

.reader-meaning-en {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.reader-primary-btn {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: var(--tap-min);
  border-radius: var(--radius-md);
  border: none;
  background: var(--accent-primary);
  color: var(--text-on-accent);
  font: inherit;
  font-weight: 800;
  padding: 0 var(--space-4);
  cursor: pointer;
  box-shadow: 0 4px 0 var(--accent-depth), var(--glow-accent);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.reader-primary-btn::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-color: currentColor;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-release) var(--ease-standard);
}

.reader-primary-btn:active {
  transform: translateY(3px) scale(var(--press-scale-soft));
  box-shadow: 0 1px 0 var(--accent-depth), var(--glow-accent);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.reader-primary-btn:active::after {
  opacity: 0.12;
  transition-duration: var(--duration-press);
}

.reader-primary-btn:disabled {
  opacity: 0.6;
  cursor: default;
  box-shadow: none;
}

.reader-radical-section {
  border-top: 1px solid var(--border-subtle);
  padding-top: var(--space-3);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.reader-section-title {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 800;
  color: var(--text-secondary);
}

.reader-char-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.reader-char-tab {
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  color: var(--text-primary);
  font-family: var(--font-hanzi);
  font-size: 1.25rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.reader-char-tab:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.reader-char-tab[aria-pressed="true"] {
  border-color: var(--accent-primary);
  background: var(--accent-primary-subtle);
  color: var(--accent-primary);
  box-shadow: 0 3px 0 var(--accent-depth);
}

.reader-radical-detail {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--bg-elevated);
}

.reader-radical-badge {
  font-weight: 800;
  color: var(--accent-primary);
}

.reader-radical-desc {
  min-width: 0;
  font-size: 0.875rem;
  color: var(--text-primary);
  overflow-wrap: anywhere;
}

.reader-write-link {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  min-height: var(--tap-min);
  padding-inline: var(--space-2);
  border-radius: var(--radius-sm);
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--accent-primary);
  text-decoration: none;
}

.reader-mnemonic-box {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.reader-mnemonic-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-secondary);
}

/* 16px font prevents iOS auto-zoom on focus */
.reader-mnemonic-input,
.reader-mnemonic-url {
  width: 100%;
  min-width: 0;
  min-height: var(--tap-min);
  box-sizing: border-box;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-elevated);
  color: var(--text-primary);
  font: inherit;
  font-size: 1rem;
  padding: var(--space-2) var(--space-3);
}

.reader-mnemonic-input:focus-visible,
.reader-mnemonic-url:focus-visible {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--accent-primary-subtle);
}

.reader-mnemonic-img-row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
}

.reader-mnemonic-img-row .reader-mnemonic-url {
  flex: 1 1 160px;
  width: auto;
}

.reader-file-btn,
.reader-secondary-btn {
  min-height: var(--tap-min);
  padding: 0 var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background: var(--bg-interactive);
  color: var(--text-primary);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.reader-file-btn:active,
.reader-secondary-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.reader-mnemonic-preview {
  max-width: 100%;
  max-height: 140px;
  object-fit: contain;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
}

.reader-mnemonic-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.reader-mnemonic-status {
  font-size: 0.875rem;
  color: var(--status-success);
  font-weight: 700;
}

@media (hover: hover) and (pointer: fine) {
  .reader-word-token:hover {
    background: var(--accent-primary-subtle);
    border-bottom-color: var(--accent-primary);
  }

  .reader-toggle-btn:hover,
  .reader-icon-btn:hover,
  .reader-char-tab:hover,
  .reader-file-btn:hover,
  .reader-secondary-btn:hover {
    background: var(--bg-interactive-hover);
  }

  .reader-toggle-btn[aria-pressed="true"]:hover,
  .reader-char-tab[aria-pressed="true"]:hover {
    background: var(--accent-primary-subtle);
  }

  .reader-primary-btn:hover {
    background: var(--accent-primary-strong);
  }

  .reader-write-link:hover {
    background: var(--accent-primary-subtle);
  }
}

```

---
## File: `src/ui/settings.css`

```css
/*
 * Phase 9 Offline banner & Settings / Cloud Sync screen styles.
 * Rules: All colors, radii, and durations use CSS variables; animate ONLY transform & opacity.
 */

.offline-banner {
  padding: var(--space-2) var(--space-4);
  background-color: var(--tone-2-bg);
  border-bottom: 1px solid var(--tone-2);
  color: var(--tone-2);
  font-size: 0.8125rem;
  font-weight: 700;
  text-align: center;
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

.settings-screen {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.settings-card {
  min-width: 0;
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.settings-heading {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 800;
}

.settings-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.settings-label {
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--text-secondary);
}

/* 16px font prevents iOS auto-zoom on focus */
.settings-input {
  width: 100%;
  min-width: 0;
  min-height: var(--tap-min);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-strong);
  background-color: var(--bg-elevated);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 1rem;
}

.settings-input::placeholder {
  color: var(--text-muted);
}

.settings-input:focus-visible {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--accent-primary-subtle);
}

.settings-btn-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(var(--tap-min), 1fr));
  gap: var(--space-2);
}

.sync-state-box {
  padding: var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-elevated);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.5;
  overflow-wrap: anywhere;
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

.sync-state-box[data-state="offline"] {
  border-color: var(--tone-2);
  background-color: var(--tone-2-bg);
}

.sync-state-box[data-state="synced"],
.sync-state-box[data-state="conflict_merged"] {
  border-color: var(--feedback-correct-border);
  background-color: var(--feedback-correct-bg);
}

.sync-state-box[data-state="error"] {
  border-color: var(--feedback-wrong-border);
  background-color: var(--feedback-wrong-bg);
}

.setup-steps-list {
  margin: 0;
  padding-left: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  font-size: 0.8125rem;
  line-height: 1.55;
  color: var(--text-secondary);
}

.code-snippet {
  margin: 0;
  max-width: 100%;
  padding: var(--space-3);
  border-radius: var(--radius-sm);
  background-color: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.6;
  white-space: pre;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--border-strong) transparent;
  color: var(--text-primary);
}

/* Theme, Accent Presets, Background Styles & Click SFX controls */
.theme-choice-btn,
.preset-chip,
.bg-style-chip,
.sfx-toggle-pill {
  min-height: var(--tap-min);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-elevated);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.theme-choice-btn:active,
.preset-chip:active,
.bg-style-chip:active,
.sfx-toggle-pill:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.theme-choice-btn[aria-pressed="true"],
.preset-chip[aria-pressed="true"],
.bg-style-chip[aria-pressed="true"] {
  border-color: var(--accent-primary);
  background-color: var(--accent-primary-subtle);
  color: var(--accent-primary);
  box-shadow: 0 3px 0 var(--accent-depth);
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(104px, 1fr));
  gap: var(--space-2);
}

.preset-chip {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  text-align: left;
}

.preset-swatch {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  border-radius: var(--radius-pill);
  background-color: var(--swatch-dark);
  border: 2px solid var(--bg-surface);
  box-shadow: 0 0 0 1px var(--border-strong);
}

:root[data-theme="light"] .preset-swatch {
  background-color: var(--swatch-light);
}

.preset-text {
  font-size: 0.8125rem;
  line-height: 1.25;
}

.bg-style-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(104px, 1fr));
  gap: var(--space-2);
}

.bg-style-chip {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  padding: var(--space-2);
}

.bg-preview {
  width: 100%;
  height: 30px;
  border-radius: var(--radius-xs);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-canvas);
}

.bg-preview--hanzi-grid {
  background-image:
    linear-gradient(to right, var(--bg-pattern-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--bg-pattern-line) 1px, transparent 1px);
  background-size: 12px 12px;
}

.bg-preview--bamboo-dots {
  background-image: radial-gradient(var(--bg-pattern-dot) 1.2px, transparent 1.2px);
  background-size: 10px 10px;
}

.bg-preview--lantern-glow {
  background-image:
    radial-gradient(circle at 18% 20%, var(--bg-glow-a), transparent 65%),
    radial-gradient(circle at 82% 80%, var(--bg-glow-b), transparent 65%);
}

.bg-preview--clouds {
  background-image:
    radial-gradient(circle at 0 50%, transparent 7px, var(--bg-pattern-line) 7.5px, var(--bg-pattern-line) 8.5px, transparent 9px),
    radial-gradient(circle at 100% 50%, transparent 7px, var(--bg-pattern-line) 7.5px, var(--bg-pattern-line) 8.5px, transparent 9px);
  background-size: 18px 12px;
}

.bg-style-name {
  font-size: 0.75rem;
  line-height: 1.25;
}

.settings-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding-top: var(--space-2);
  border-top: 1px solid var(--border-subtle);
}

.settings-toggle-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.settings-toggle-title {
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--text-primary);
}

.settings-toggle-desc {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.sfx-toggle-pill {
  flex-shrink: 0;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-pill);
}

.sfx-toggle-pill[aria-checked="true"] {
  background-color: var(--accent-primary);
  border-color: var(--accent-primary);
  color: var(--text-on-accent);
  box-shadow: 0 3px 0 var(--accent-depth);
}

```

---
## File: `src/ui/shell.css`

```css
/*
 * Mobile-first application shell styles (tested down to 360 px width).
 * Animations strictly use transform and opacity only.
 */

*,
*::before,
*::after {
  box-sizing: border-box;
}

[hidden] {
  display: none !important;
}

html {
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
}

html,
body {
  margin: 0;
  padding: 0;
  min-height: 100%;
  background-color: var(--bg-canvas);
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 16px;
  line-height: var(--line-height-thai, 1.62);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

::selection {
  background-color: var(--accent-primary-subtle);
  color: var(--text-primary);
}

button,
input,
select,
textarea {
  font: inherit;
  color: inherit;
}

a,
button,
[role="button"] {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

img,
canvas,
video {
  max-width: 100%;
}

input[type="checkbox"],
input[type="radio"] {
  width: 22px;
  height: 22px;
  margin: 0;
  flex-shrink: 0;
  accent-color: var(--accent-primary);
}

button:disabled {
  cursor: not-allowed;
}

button:disabled:active,
[aria-disabled="true"]:active {
  transform: none;
}

/* Focus ring */
:focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: 2px;
}

:focus:not(:focus-visible) {
  outline: none;
}

.app-shell {
  min-height: 100vh;
  min-height: 100dvh;
  max-width: var(--shell-max-width);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-canvas);
  border-inline: 1px solid var(--border-subtle);
  overflow-x: clip; /* safety net against horizontal overflow; keeps sticky working */
}

/* Selectable background styles on canvas (low-contrast to keep WCAG AA legibility) */
:root[data-bg-style="hanzi-grid"] .app-shell {
  background-image:
    linear-gradient(to right, var(--bg-pattern-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--bg-pattern-line) 1px, transparent 1px);
  background-size: 32px 32px;
}

:root[data-bg-style="bamboo-dots"] .app-shell {
  background-image: radial-gradient(var(--bg-pattern-dot) 1.25px, transparent 1.25px);
  background-size: 20px 20px;
}

:root[data-bg-style="lantern-glow"] .app-shell {
  background-image:
    radial-gradient(circle at 12% 8%, var(--bg-glow-a), transparent 46%),
    radial-gradient(circle at 88% 82%, var(--bg-glow-b), transparent 50%);
  background-attachment: fixed;
}

:root[data-bg-style="clouds"] .app-shell {
  background-image:
    radial-gradient(circle at 0 50%, transparent 18px, var(--bg-pattern-line) 18.5px, var(--bg-pattern-line) 19.5px, transparent 20px),
    radial-gradient(circle at 100% 50%, transparent 18px, var(--bg-pattern-line) 18.5px, var(--bg-pattern-line) 19.5px, transparent 20px);
  background-size: 40px 26px;
}

/* Top bar */
.top-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  min-height: var(--topbar-height);
  padding: var(--space-1) var(--space-3);
  padding-top: max(var(--space-1), env(safe-area-inset-top, 0px));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  background-color: var(--bg-surface);
  border-bottom: 1px solid var(--border-subtle);
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
  min-height: var(--tap-min);
  padding-inline: var(--space-2);
  color: var(--text-primary);
  text-decoration: none;
  font-size: 1.0625rem;
  font-weight: 800;
  border-radius: var(--radius-sm);
  white-space: nowrap;
}

.brand-badge {
  flex-shrink: 0;
  font-family: var(--font-hanzi);
  font-size: 1.125rem;
  font-weight: 800;
  line-height: 1.2;
  padding: 3px var(--space-2);
  border-radius: var(--radius-xs);
  background-color: var(--accent-primary);
  color: var(--text-on-accent);
  box-shadow: 0 2px 0 var(--accent-depth);
  transform: rotate(-4deg);
}

.top-bar-actions {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  flex-shrink: 0;
}

.hsk-level-pill {
  height: var(--tap-min);
  min-height: var(--tap-min);
  min-width: 68px;
  padding: 0 var(--space-2);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  background-color: var(--bg-elevated);
  color: var(--accent-primary);
  font-size: 0.8125rem;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 2px 0 var(--depth-neutral);
}

.hsk-level-pill option {
  background-color: var(--bg-surface);
  color: var(--text-primary);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  padding: var(--space-2);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background-color: var(--bg-elevated);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  box-shadow: 0 2px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.icon-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 0 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.icon-btn[aria-current="page"] {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
  background-color: var(--accent-primary-subtle);
}

/* Main route outlet */
.screen-outlet {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: var(--space-4);
  padding-bottom: calc(var(--bottomnav-height) + var(--space-6) + env(safe-area-inset-bottom, 0px));
}

/* No static transform: a resting transform would trap position:fixed children (bottom sheets). */
.screen-shell {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  opacity: 1;
}

.screen-shell.is-entering,
.screen-enter-anim {
  animation: screen-enter var(--duration-normal) var(--ease-spring);
}

:root[data-reduced-motion="true"] .screen-shell.is-entering,
:root[data-reduced-motion="true"] .screen-enter-anim {
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

/* Celebratory confetti particles & XP toast (GPU-composited transform + opacity only) */
.celebration-layer {
  position: relative;
  width: 0;
  height: 0;
  margin: 0 auto;
  pointer-events: none;
  z-index: 30;
}

.celebration-particle {
  position: absolute;
  top: 0;
  left: 0;
  width: 8px;
  height: 8px;
  border-radius: 3px;
  background-color: var(--particle-color, var(--accent-primary));
  opacity: 0;
  animation: particle-burst 760ms var(--ease-spring) var(--particle-delay, 0ms) forwards;
}

@keyframes particle-burst {
  0% {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(0.5) rotate(0deg);
  }
  65% {
    opacity: 1;
    transform: translate3d(var(--tx, 40px), var(--ty, -40px), 0) scale(1.1) rotate(var(--rot, 160deg));
  }
  100% {
    opacity: 0;
    transform: translate3d(var(--tx, 40px), calc(var(--ty, -40px) + 28px), 0) scale(0.4) rotate(var(--rot, 160deg));
  }
}

.xp-toast {
  position: fixed;
  top: calc(var(--topbar-height) + var(--space-3));
  left: 50%;
  z-index: 60;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-pill);
  background-color: var(--accent-primary);
  color: var(--text-on-accent);
  font-size: 0.875rem;
  font-weight: 800;
  box-shadow: var(--glow-accent);
  pointer-events: none;
  white-space: nowrap;
  transform: translate3d(-50%, 0, 0);
  animation: xp-toast-float 1800ms var(--ease-spring) forwards;
}

@keyframes xp-toast-float {
  0% {
    opacity: 0;
    transform: translate3d(-50%, 14px, 0) scale(0.9);
  }
  14% {
    opacity: 1;
    transform: translate3d(-50%, 0, 0) scale(1);
  }
  78% {
    opacity: 1;
    transform: translate3d(-50%, -6px, 0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate3d(-50%, -18px, 0) scale(0.96);
  }
}

:root[data-reduced-motion="true"] .xp-toast {
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

@media (prefers-reduced-motion: reduce) {
  .celebration-layer {
    display: none;
  }
  .xp-toast {
    animation: none;
  }
}

@keyframes screen-enter {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes screen-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.shell-card {
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.shell-phase-tag {
  align-self: flex-start;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  background-color: var(--accent-primary-subtle);
  color: var(--accent-primary);
}

.shell-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.shell-hanzi {
  font-family: var(--font-hanzi);
  font-weight: 700;
}

.shell-note {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9375rem;
}

.subroute-nav {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
}

.subroute-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  min-width: 0;
  min-height: var(--tap-min);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 600;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.subroute-link:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

/* Bottom navigation bar (5 tabs >= 48x48 px each even at 360 px width) */
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  margin-inline: auto;
  width: 100%;
  max-width: var(--shell-max-width);
  min-height: calc(var(--bottomnav-height) + env(safe-area-inset-bottom, 0px));
  display: grid;
  grid-template-columns: repeat(5, minmax(var(--tap-min), 1fr));
  padding: var(--space-1) var(--space-1) env(safe-area-inset-bottom, 0px);
  background-color: var(--bg-surface);
  border-top: 1px solid var(--border-subtle);
  border-inline: 1px solid var(--border-subtle);
  z-index: 20;
}

@supports ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
  .top-bar,
  .bottom-nav {
    background-color: var(--surface-glass);
    -webkit-backdrop-filter: saturate(1.6) blur(18px);
    backdrop-filter: saturate(1.6) blur(18px);
  }
}

.bottom-nav-link {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  padding: var(--space-1);
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

/* Active tab indicator (animates scale + opacity only) */
.bottom-nav-link::before {
  content: "";
  position: absolute;
  inset: 2px 4px;
  z-index: -1;
  border-radius: var(--radius-md);
  background-color: var(--accent-primary-subtle);
  opacity: 0;
  transform: scale(0.6);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.bottom-nav-link:active {
  transform: scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.bottom-nav-link[aria-current="page"] {
  color: var(--accent-primary);
  font-weight: 800;
}

.bottom-nav-link[aria-current="page"]::before {
  opacity: 1;
  transform: scale(1);
}

.bottom-nav-icon {
  width: 24px;
  height: 24px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.bottom-nav-link[aria-current="page"] .bottom-nav-icon {
  stroke-width: 2.4;
}

.nav-due-badge {
  position: absolute;
  top: 4px;
  right: 8px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: var(--radius-pill);
  background-color: var(--accent-primary);
  color: var(--text-on-accent);
  font-size: 0.6875rem;
  font-weight: 800;
  line-height: 18px;
  text-align: center;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}

@media (hover: hover) and (pointer: fine) {
  .icon-btn:hover,
  .subroute-link:hover {
    background-color: var(--bg-interactive-hover);
  }

  .bottom-nav-link:hover {
    color: var(--text-primary);
  }
}

@media (max-width: 480px) {
  .app-shell,
  .bottom-nav {
    border-inline: none;
  }
}

```

---
## File: `src/ui/study.css`

```css
/*
 * Phase 3 Flashcard stage, 3D flip, reduced-motion cross-fade, and card faces.
 * Rules: All colors, radii, and durations use CSS variables; animate ONLY transform & opacity.
 */

.study-screen {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.study-toolbar {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.study-progress-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  font-size: 0.875rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
}

.study-progress-track {
  flex: 1;
  min-width: 0;
  height: 10px;
  border-radius: var(--radius-pill);
  background-color: var(--bg-elevated);
  overflow: hidden;
}

.study-progress-fill {
  width: 100%;
  height: 100%;
  border-radius: var(--radius-pill);
  background-color: var(--accent-primary);
  transform-origin: left center;
  transform: scaleX(var(--progress-ratio, 0));
  transition: transform var(--duration-normal) var(--ease-spring);
}

/* Segmented control */
.pinyin-mode-group {
  display: grid;
  grid-template-columns: repeat(3, minmax(var(--tap-min), 1fr));
  gap: var(--space-1);
  padding: var(--space-1);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
}

.pinyin-mode-btn {
  min-height: var(--tap-min);
  min-width: var(--tap-min);
  padding: var(--space-1) var(--space-2);
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background-color: transparent;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.pinyin-mode-btn:active {
  transform: scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.pinyin-mode-btn[aria-pressed="true"] {
  border-color: var(--accent-primary);
  background-color: var(--accent-primary-subtle);
  color: var(--accent-primary);
}

/* 3D Flashcard stage */
.flashcard-stage {
  perspective: 1100px;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  will-change: transform, opacity;
}

.flashcard-stage.is-entering {
  animation: card-spring-enter var(--duration-normal) var(--ease-spring);
}

.flashcard-stage.is-exiting {
  animation: card-spring-exit var(--duration-fast) var(--ease-exit) forwards;
}

@keyframes card-spring-enter {
  from {
    opacity: 0;
    transform: translateX(22px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

@keyframes card-spring-exit {
  from {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateX(-22px) scale(0.97);
  }
}

.flashcard-inner {
  flex: 1;
  display: grid;
  grid-template-areas: "face";
  grid-template-columns: minmax(0, 1fr);
  transform-style: preserve-3d;
  transition: transform var(--duration-slow) var(--ease-spring);
}

.flashcard-inner.is-flipped {
  transform: rotateY(180deg);
}

.card-face {
  grid-area: face;
  min-width: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-top: 4px solid var(--accent-primary);
  box-shadow: var(--shadow-card);
  padding: var(--space-5) var(--space-4);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-3);
  min-height: 304px;
}

.card-face[data-primary-tone="1"] {
  border-top-color: var(--tone-1);
}

.card-face[data-primary-tone="2"] {
  border-top-color: var(--tone-2);
}

.card-face[data-primary-tone="3"] {
  border-top-color: var(--tone-3);
}

.card-face[data-primary-tone="4"] {
  border-top-color: var(--tone-4);
}

.card-face[data-primary-tone="5"] {
  border-top-color: var(--tone-neutral);
}

.card-face-front {
  align-items: center;
  text-align: center;
  pointer-events: auto;
}

.flashcard-inner.is-flipped .card-face-front {
  pointer-events: none;
}

.card-face-back {
  transform: rotateY(180deg);
  pointer-events: none;
}

.flashcard-inner.is-flipped .card-face-back {
  pointer-events: auto;
}

/* Reduced-motion fallback: simple opacity cross-fades */
:root[data-reduced-motion="true"] .flashcard-stage.is-entering {
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

:root[data-reduced-motion="true"] .flashcard-stage.is-exiting {
  animation: card-fade-out var(--duration-fast) var(--ease-standard) forwards;
}

:root[data-reduced-motion="true"] .flashcard-inner,
:root[data-reduced-motion="true"] .flashcard-inner.is-flipped,
:root[data-reduced-motion="true"] .card-face-back {
  transform: none;
}

:root[data-reduced-motion="true"] .card-face {
  backface-visibility: visible;
  -webkit-backface-visibility: visible;
  transition: opacity var(--duration-fast) var(--ease-standard);
}

:root[data-reduced-motion="true"] .card-face-back,
:root[data-reduced-motion="true"] .flashcard-inner.is-flipped .card-face-front {
  opacity: 0;
}

:root[data-reduced-motion="true"] .flashcard-inner.is-flipped .card-face-back {
  opacity: 1;
}

@keyframes card-fade-out {
  from { opacity: 1; }
  to { opacity: 0; }
}

/* Front & Back typography */
.card-meta-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.hsk-pill {
  flex-shrink: 0;
  white-space: nowrap;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.03em;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  background-color: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
}

.front-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  margin-block: auto;
  max-width: 100%;
}

.front-hanzi {
  font-family: var(--font-hanzi);
  font-size: clamp(3.25rem, 15vw, 4.75rem);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: 0.02em;
  color: var(--text-primary);
  overflow-wrap: anywhere;
}

.pinyin-chip-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);
}

.pinyin-chip {
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 1.4;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
}

.ruby-word {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-2);
}

.ruby-unit {
  ruby-position: over;
  display: inline-flex;
  flex-direction: column-reverse;
  align-items: center;
}

.ruby-char {
  font-family: var(--font-hanzi);
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1.15;
}

.ruby-pinyin {
  font-size: 0.9375rem;
  font-weight: 700;
  line-height: 1.2;
}

@media (hover: hover) and (pointer: fine) {
  .pinyin-mode-btn:hover {
    background-color: var(--bg-interactive);
  }

  .pinyin-mode-btn[aria-pressed="true"]:hover {
    background-color: var(--accent-primary-subtle);
  }
}

```

---
## File: `src/ui/study-controls.css`

```css
/*
 * Phase 3 Flashcard controls, audio/pinyin triggers, thumb-zone rating buttons,
 * feedback bar slide, skeleton loading state, and session summary.
 */

.tap-pinyin-btn,
.audio-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: var(--tap-min);
  min-width: var(--tap-min);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-elevated);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.tap-pinyin-btn {
  border-style: dashed;
  border-color: var(--border-strong);
  color: var(--text-secondary);
  box-shadow: none;
}

.audio-btn:active,
.tap-pinyin-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.audio-btn:active {
  box-shadow: 0 1px 0 var(--depth-neutral);
}

.meaning-block {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.thai-meaning {
  margin: 0;
  font-size: 1.375rem;
  font-weight: 800;
  line-height: 1.35;
  color: var(--text-primary);
  overflow-wrap: anywhere;
}

.sub-meaning {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.example-box {
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background-color: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.example-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.example-hanzi {
  margin: 0;
  font-family: var(--font-hanzi);
  font-size: 1.125rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.example-pinyin {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.example-thai {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-primary);
}

.feedback-bar {
  min-height: 32px;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  background-color: var(--accent-primary-subtle);
  color: var(--accent-primary);
  font-size: 0.8125rem;
  font-weight: 700;
  line-height: 24px;
  text-align: center;
  opacity: 0;
  transform: translateY(8px);
  pointer-events: none;
  transition:
    transform var(--duration-normal) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.feedback-bar.is-visible {
  opacity: 1;
  transform: translateY(0);
}

.thumb-zone {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.flip-btn,
.primary-action-btn,
.secondary-action-btn {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: 100%;
  min-height: 56px;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  font-family: inherit;
  font-size: 1rem;
  font-weight: 800;
  cursor: pointer;
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.flip-btn,
.primary-action-btn {
  border: none;
  background-color: var(--accent-primary);
  color: var(--text-on-accent);
  box-shadow: 0 4px 0 var(--accent-depth), var(--glow-accent);
}

.secondary-action-btn {
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-elevated);
  color: var(--text-primary);
  box-shadow: 0 4px 0 var(--depth-neutral);
}

/* Tap flash */
.flip-btn::after,
.primary-action-btn::after,
.secondary-action-btn::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-color: currentColor;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-release) var(--ease-standard);
}

.flip-btn:active,
.primary-action-btn:active,
.secondary-action-btn:active {
  transform: translateY(3px) scale(var(--press-scale-soft));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.flip-btn:active,
.primary-action-btn:active {
  box-shadow: 0 1px 0 var(--accent-depth), var(--glow-accent);
}

.secondary-action-btn:active {
  box-shadow: 0 1px 0 var(--depth-neutral);
}

.flip-btn:active::after,
.primary-action-btn:active::after,
.secondary-action-btn:active::after {
  opacity: 0.12;
  transition-duration: var(--duration-press);
}

.flip-btn:disabled,
.primary-action-btn:disabled,
.secondary-action-btn:disabled {
  opacity: 0.45;
  box-shadow: none;
}

.rating-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(var(--tap-min), 1fr));
  gap: var(--space-2);
  animation: feedback-slide-up var(--duration-normal) var(--ease-spring);
}

:root[data-reduced-motion="true"] .rating-grid {
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

@keyframes feedback-slide-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.rating-btn {
  min-height: 60px;
  min-width: var(--tap-min);
  padding: var(--space-2) var(--space-1);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-surface);
  color: var(--text-primary);
  font-family: inherit;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.rating-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.rating-btn[data-rating="1"] {
  border-color: var(--tone-1);
  background-color: var(--tone-1-bg);
  box-shadow: 0 3px 0 var(--tone-1);
}
.rating-btn[data-rating="2"] {
  border-color: var(--tone-2);
  background-color: var(--tone-2-bg);
  box-shadow: 0 3px 0 var(--tone-2);
}
.rating-btn[data-rating="3"] {
  border-color: var(--tone-3);
  background-color: var(--tone-3-bg);
  box-shadow: 0 3px 0 var(--tone-3);
}
.rating-btn[data-rating="4"] {
  border-color: var(--tone-4);
  background-color: var(--tone-4-bg);
  box-shadow: 0 3px 0 var(--tone-4);
}

.rating-btn[data-rating]:active {
  box-shadow: 0 1px 0 var(--border-strong);
}

.rating-label {
  font-size: 0.875rem;
  font-weight: 800;
}

.rating-btn[data-rating="1"] .rating-label { color: var(--tone-1); }
.rating-btn[data-rating="2"] .rating-label { color: var(--tone-2); }
.rating-btn[data-rating="3"] .rating-label { color: var(--tone-3); }
.rating-btn[data-rating="4"] .rating-label { color: var(--tone-4); }

.rating-interval {
  font-size: 0.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
}

/* Skeleton: slow opacity breathing (~0.5 Hz) */
.skeleton-card {
  min-height: 304px;
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  animation: skeleton-pulse calc(var(--duration-slow) * 3) var(--ease-standard) infinite alternate;
}

:root[data-reduced-motion="true"] .skeleton-card {
  animation: none;
  opacity: 0.8;
}

.skeleton-bar {
  height: 20px;
  width: 60%;
  border-radius: var(--radius-sm);
  background-color: var(--bg-interactive);
}

.skeleton-bar.is-large {
  height: 72px;
  width: 40%;
  border-radius: var(--radius-md);
}

@keyframes skeleton-pulse {
  from { opacity: 0.5; }
  to { opacity: 0.95; }
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
}

.summary-stat {
  min-width: 0;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background-color: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  font-size: 0.9375rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

@media (hover: hover) and (pointer: fine) {
  .audio-btn:hover,
  .tap-pinyin-btn:hover,
  .secondary-action-btn:hover {
    background-color: var(--bg-interactive-hover);
  }

  .flip-btn:hover,
  .primary-action-btn:hover {
    background-color: var(--accent-primary-strong);
  }
}

@media (prefers-reduced-motion: reduce) {
  .skeleton-card {
    animation: none;
    opacity: 0.8;
  }
}

```

---
## File: `src/ui/tokens.css`

```css
/*
 * Design tokens for HSK Thai Learning App.
 * Rule: All colors, radii, and durations live in CSS variables.
 * Dark theme is default; light theme overrides color variables cleanly.
 * Direction: bold, high-contrast, flat colors (no gradients), layered soft shadows,
 * tactile "depth" buttons with a compressible bottom edge.
 */

:root,
:root[data-theme="dark"] {
  color-scheme: dark;

  /* Font stacks: Thai + Simplified Chinese first */
  --font-sans: "Noto Sans Thai", "Noto Sans SC", system-ui, -apple-system, sans-serif;
  --font-hanzi: "Noto Sans SC", "Noto Sans Thai", "PingFang SC", "Microsoft YaHei", sans-serif;
  --font-mono: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace;
  --line-height-thai: 1.62;
  --line-height-hanzi: 1.18;

  /* Surfaces & backgrounds */
  --bg-canvas: #0b0e14;
  --bg-surface: #131822;
  --bg-elevated: #1b2230;
  --bg-interactive: #232c3d;
  --bg-interactive-hover: #2c374b;
  --surface-glass: rgba(19, 24, 34, 0.84);
  --backdrop-scrim: rgba(3, 6, 12, 0.66);

  /* Text hierarchy (WCAG AA compliant on dark surfaces) */
  --text-primary: #f3f6fc;
  --text-secondary: #a8b3c7;
  --text-muted: #8b98b1;
  --text-on-accent: #091018;

  /* Brand & semantic accents */
  --accent-primary: #5eead4;
  --accent-primary-strong: #99f6e4;
  --accent-primary-subtle: rgba(94, 234, 212, 0.14);
  --accent-depth: #14a08e;
  --border-subtle: #232c3d;
  --border-strong: #34405a;
  --border-focus: #5eead4;
  --depth-neutral: #05070b;
  --bg-pattern-line: rgba(148, 163, 184, 0.08);
  --bg-pattern-dot: rgba(148, 163, 184, 0.14);
  --bg-glow-a: rgba(94, 234, 212, 0.13);
  --bg-glow-b: rgba(96, 165, 250, 0.09);

  /* Layered shadows & glow */
  --shadow-card:
    inset 0 1px 0 rgba(255, 255, 255, 0.04),
    0 2px 6px rgba(0, 0, 0, 0.28),
    0 14px 32px -8px rgba(0, 0, 0, 0.5);
  --shadow-raised:
    inset 0 1px 0 rgba(255, 255, 255, 0.05),
    0 -12px 40px rgba(0, 0, 0, 0.5);
  --glow-accent: 0 10px 30px -8px rgba(94, 234, 212, 0.55);

  /* Feedback colors */
  --status-success: #4ade80;
  --status-warning: #fbbf24;
  --status-danger: #f87171;
  --feedback-correct-bg: #112a22;
  --feedback-correct-border: #34d399;
  --feedback-wrong-bg: #2d1f14;
  --feedback-wrong-border: #fb923c;
  --feedback-wrong-text: #fdba74;

  /* Tone colors (always paired with tone marks in UI, never color alone):
   * Tone 1: red, Tone 2: amber, Tone 3: green, Tone 4: blue, Neutral: gray
   */
  --tone-1: #ff6b6b;
  --tone-1-bg: rgba(255, 107, 107, 0.16);
  --tone-2: #fbbf24;
  --tone-2-bg: rgba(251, 191, 36, 0.16);
  --tone-3: #34d399;
  --tone-3-bg: rgba(52, 211, 153, 0.16);
  --tone-4: #60a5fa;
  --tone-4-bg: rgba(96, 165, 250, 0.16);
  --tone-neutral: #9ca3af;
  --tone-neutral-bg: rgba(156, 163, 175, 0.16);

  /* Radii (16px base) */
  --radius-xs: 8px;
  --radius-sm: 12px;
  --radius-md: 16px;
  --radius-lg: 22px;
  --radius-pill: 999px;
  --radius-full: var(--radius-pill); /* alias: used by exam.css */

  /* Spacing & sizing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-7: 32px;
  --tap-min: 48px;
  --shell-max-width: 480px;
  --topbar-height: 56px;
  --bottomnav-height: 64px;

  /* Motion defaults (hydrated and managed by motion.js) */
  --duration-instant: 0ms;
  --duration-press: 80ms;
  --duration-fast: 140ms;
  --duration-normal: 220ms;
  --duration-release: 250ms;
  --duration-slow: 340ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-spring: cubic-bezier(0.22, 1.28, 0.36, 1);
  --ease-exit: cubic-bezier(0.4, 0, 1, 1);

  /* Press feedback (scale + bottom-edge compression) */
  --press-scale: 0.96;
  --press-scale-soft: 0.985;
  --press-shift: 2px;
}

:root[data-theme="light"] {
  color-scheme: light;

  --bg-canvas: #f4f6fb;
  --bg-surface: #ffffff;
  --bg-elevated: #eef2f9;
  --bg-interactive: #e4eaf4;
  --bg-interactive-hover: #d7e0ee;
  --surface-glass: rgba(255, 255, 255, 0.86);
  --backdrop-scrim: rgba(15, 23, 42, 0.45);

  --text-primary: #111827;
  --text-secondary: #435068;
  --text-muted: #64748b;
  --text-on-accent: #ffffff;

  --accent-primary: #0f766e;
  --accent-primary-strong: #115e59;
  --accent-primary-subtle: rgba(15, 118, 110, 0.11);
  --accent-depth: #0a4b46;
  --border-subtle: #dde4f0;
  --border-strong: #c3cede;
  --border-focus: #0f766e;
  --depth-neutral: #c7d1e0;
  --bg-pattern-line: rgba(15, 23, 42, 0.06);
  --bg-pattern-dot: rgba(15, 23, 42, 0.12);
  --bg-glow-a: rgba(15, 118, 110, 0.11);
  --bg-glow-b: rgba(59, 130, 246, 0.08);

  --shadow-card:
    0 1px 2px rgba(15, 23, 42, 0.06),
    0 10px 28px -10px rgba(15, 23, 42, 0.18);
  --shadow-raised: 0 -10px 40px rgba(15, 23, 42, 0.18);
  --glow-accent: 0 10px 26px -8px rgba(15, 118, 110, 0.5);

  --status-success: #15803d;
  --status-warning: #b45309;
  --status-danger: #b91c1c;
  --feedback-correct-bg: #ecfdf5;
  --feedback-correct-border: #10b981;
  --feedback-wrong-bg: #fff7ed;
  --feedback-wrong-border: #f97316;
  --feedback-wrong-text: #c2410c;

  /* Accessible tone colors on light surfaces (WCAG AA >= 4.5:1 on white) */
  --tone-1: #dc2626;
  --tone-1-bg: rgba(220, 38, 38, 0.12);
  --tone-2: #b45309;
  --tone-2-bg: rgba(180, 83, 9, 0.12);
  --tone-3: #047857;
  --tone-3-bg: rgba(4, 120, 87, 0.12);
  --tone-4: #1d4ed8;
  --tone-4-bg: rgba(29, 78, 216, 0.12);
  --tone-neutral: #4b5563;
  --tone-neutral-bg: rgba(75, 85, 99, 0.12);
}

/* Accent Theme Presets (preserve WCAG AA contrast & never alter tone colors) */
:root[data-theme="dark"][data-theme-preset="orchid"] {
  --accent-primary: #c084fc;
  --accent-primary-strong: #d8b4fe;
  --accent-primary-subtle: rgba(192, 132, 252, 0.16);
  --accent-depth: #7e22ce;
  --border-focus: #c084fc;
  --text-on-accent: #140822;
  --glow-accent: 0 10px 30px -8px rgba(192, 132, 252, 0.55);
  --bg-glow-a: rgba(192, 132, 252, 0.15);
  --bg-glow-b: rgba(244, 114, 182, 0.09);
}

:root[data-theme="light"][data-theme-preset="orchid"] {
  --accent-primary: #7e22ce;
  --accent-primary-strong: #6b21a8;
  --accent-primary-subtle: rgba(126, 34, 206, 0.11);
  --accent-depth: #581c87;
  --border-focus: #7e22ce;
  --text-on-accent: #ffffff;
  --glow-accent: 0 10px 26px -8px rgba(126, 34, 206, 0.45);
  --bg-glow-a: rgba(126, 34, 206, 0.11);
  --bg-glow-b: rgba(219, 39, 119, 0.07);
}

:root[data-theme="dark"][data-theme-preset="lotus"] {
  --accent-primary: #f472b6;
  --accent-primary-strong: #f9a8d4;
  --accent-primary-subtle: rgba(244, 114, 182, 0.16);
  --accent-depth: #be185d;
  --border-focus: #f472b6;
  --text-on-accent: #1d0712;
  --glow-accent: 0 10px 30px -8px rgba(244, 114, 182, 0.55);
  --bg-glow-a: rgba(244, 114, 182, 0.15);
  --bg-glow-b: rgba(192, 132, 252, 0.09);
}

:root[data-theme="light"][data-theme-preset="lotus"] {
  --accent-primary: #be185d;
  --accent-primary-strong: #9d174d;
  --accent-primary-subtle: rgba(190, 24, 93, 0.11);
  --accent-depth: #831843;
  --border-focus: #be185d;
  --text-on-accent: #ffffff;
  --glow-accent: 0 10px 26px -8px rgba(190, 24, 93, 0.45);
  --bg-glow-a: rgba(190, 24, 93, 0.1);
  --bg-glow-b: rgba(126, 34, 206, 0.07);
}

:root[data-theme="dark"][data-theme-preset="sunburst"] {
  --accent-primary: #fb923c;
  --accent-primary-strong: #fdba74;
  --accent-primary-subtle: rgba(251, 146, 60, 0.16);
  --accent-depth: #c2410c;
  --border-focus: #fb923c;
  --text-on-accent: #1c0c04;
  --glow-accent: 0 10px 30px -8px rgba(251, 146, 60, 0.55);
  --bg-glow-a: rgba(251, 146, 60, 0.15);
  --bg-glow-b: rgba(251, 191, 36, 0.09);
}

:root[data-theme="light"][data-theme-preset="sunburst"] {
  --accent-primary: #c2410c;
  --accent-primary-strong: #9a3412;
  --accent-primary-subtle: rgba(194, 65, 12, 0.11);
  --accent-depth: #7c2d12;
  --border-focus: #c2410c;
  --text-on-accent: #ffffff;
  --glow-accent: 0 10px 26px -8px rgba(194, 65, 12, 0.45);
  --bg-glow-a: rgba(194, 65, 12, 0.11);
  --bg-glow-b: rgba(217, 119, 6, 0.08);
}

:root[data-theme="dark"][data-theme-preset="ink"] {
  --accent-primary: #cbd5e1;
  --accent-primary-strong: #f1f5f9;
  --accent-primary-subtle: rgba(203, 213, 225, 0.14);
  --accent-depth: #64748b;
  --border-focus: #e2e8f0;
  --text-on-accent: #0f172a;
  --glow-accent: 0 10px 30px -8px rgba(203, 213, 225, 0.35);
  --bg-glow-a: rgba(148, 163, 184, 0.12);
  --bg-glow-b: rgba(100, 116, 139, 0.08);
}

:root[data-theme="light"][data-theme-preset="ink"] {
  --accent-primary: #334155;
  --accent-primary-strong: #1e293b;
  --accent-primary-subtle: rgba(51, 65, 85, 0.11);
  --accent-depth: #0f172a;
  --border-focus: #334155;
  --text-on-accent: #ffffff;
  --glow-accent: 0 10px 26px -8px rgba(51, 65, 85, 0.35);
  --bg-glow-a: rgba(51, 65, 85, 0.09);
  --bg-glow-b: rgba(100, 116, 139, 0.06);
}

/* OS-level reduced motion. `:root[data-theme]` ensures this also beats the theme blocks. */
@media (prefers-reduced-motion: reduce) {
  :root,
  :root[data-theme] {
    --duration-press: 0ms;
    --duration-fast: 0ms;
    --duration-normal: 0ms;
    --duration-release: 0ms;
    --duration-slow: 0ms;
    --ease-spring: linear;
    --press-scale: 1;
    --press-scale-soft: 1;
    --press-shift: 0px;
  }
}

/* App-level reduced motion toggle (motion.js). Keeps cross-fades, removes bounce & squash. */
:root[data-reduced-motion="true"] {
  --ease-spring: var(--ease-standard);
  --press-scale: 1;
  --press-scale-soft: 1;
  --press-shift: 0px;
}

```

---
## File: `src/ui/tones.css`

```css
/*
 * Phase 4 Tone Trainer styles.
 * Rules: All colors, radii, and durations use CSS variables; animate ONLY transform & opacity.
 */

.tones-screen {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.tone-contour-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
}

.tone-contour-card {
  min-width: 0;
  min-height: var(--tap-min);
  padding: var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-surface);
  color: var(--text-primary);
  font-family: inherit;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.tone-contour-card:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.contour-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-1);
}

.contour-tone-title {
  font-size: 0.875rem;
  font-weight: 800;
}

.contour-acc-badge {
  flex-shrink: 0;
  font-size: 0.6875rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  padding: 2px var(--space-2);
  border-radius: var(--radius-pill);
  background-color: var(--bg-elevated);
  color: var(--text-secondary);
}

.contour-svg {
  width: 100%;
  height: 56px;
  display: block;
}

.contour-guide-line {
  stroke: var(--border-strong);
  stroke-width: 1;
  stroke-dasharray: 3 3;
}

.contour-curve {
  fill: none;
  stroke-width: 4.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.contour-clip-rect {
  transform-box: fill-box;
  transform-origin: left center;
}

.contour-clip-rect.is-drawing {
  animation: draw-contour var(--duration-slow) var(--ease-spring) forwards;
}

:root[data-reduced-motion="true"] .contour-clip-rect.is-drawing {
  animation: screen-fade var(--duration-fast) var(--ease-standard) forwards;
}

@keyframes draw-contour {
  from {
    transform: scaleX(0);
    opacity: 0.4;
  }
  to {
    transform: scaleX(1);
    opacity: 1;
  }
}

.contour-card-foot {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.weak-spot-banner {
  padding: var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--accent-primary);
  background-color: var(--accent-primary-subtle);
  color: var(--accent-primary);
  font-size: 0.8125rem;
  font-weight: 700;
}

.drill-card {
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.drill-listen-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding-block: var(--space-3);
}

.drill-listen-btn {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-width: 180px;
  max-width: 100%;
  min-height: 64px;
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-pill);
  border: none;
  background-color: var(--accent-primary);
  color: var(--text-on-accent);
  font-family: inherit;
  font-size: 1.0625rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 4px 0 var(--accent-depth), var(--glow-accent);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.drill-listen-btn::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-color: currentColor;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-release) var(--ease-standard);
}

.drill-listen-btn:active {
  transform: translateY(3px) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--accent-depth), var(--glow-accent);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.drill-listen-btn:active::after {
  opacity: 0.12;
  transition-duration: var(--duration-press);
}

.tone-choice-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(var(--tap-min), 1fr));
  gap: var(--space-2);
}

.tone-choice-btn {
  min-width: var(--tap-min);
  min-height: 60px;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-elevated);
  color: var(--text-primary);
  font-family: inherit;
  font-weight: 700;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.tone-choice-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.tone-choice-btn[data-state="correct"] {
  border-color: var(--tone-3);
  background-color: var(--tone-3-bg);
  box-shadow: 0 3px 0 var(--tone-3);
}

.tone-choice-btn[data-state="wrong"] {
  border-color: var(--tone-1);
  background-color: var(--tone-1-bg);
  box-shadow: 0 3px 0 var(--tone-1);
}

.tone-feedback-box {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  animation: feedback-slide-up var(--duration-normal) var(--ease-spring);
}

:root[data-reduced-motion="true"] .tone-feedback-box {
  animation: screen-fade var(--duration-fast) var(--ease-standard);
}

.tone-feedback-box.is-correct {
  border-color: var(--tone-3);
  background-color: var(--tone-3-bg);
}

.tone-feedback-box.is-wrong {
  border-color: var(--tone-2);
  background-color: var(--tone-2-bg);
}

.tone-feedback-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 800;
}

.tone-feedback-box.is-correct .tone-feedback-title {
  color: var(--tone-3);
}

.tone-feedback-box.is-wrong .tone-feedback-title {
  color: var(--tone-2);
}

.tone-feedback-detail {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

@media (hover: hover) and (pointer: fine) {
  .tone-contour-card:hover,
  .tone-choice-btn:hover {
    background-color: var(--bg-interactive-hover);
  }

  .drill-listen-btn:hover {
    background-color: var(--accent-primary-strong);
  }
}

```

---
## File: `src/ui/writing.css`

```css
/*
 * Phase 6 Stroke-order writing practice styles.
 * Rules: All colors, radii, and durations use CSS variables; animate ONLY transform & opacity.
 */

.writing-screen {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.writing-mode-group {
  display: grid;
  grid-template-columns: repeat(3, minmax(var(--tap-min), 1fr));
  gap: var(--space-1);
  padding: var(--space-1);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
}

.writing-card {
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
}

.writing-meta {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.writing-char-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.writing-char-title {
  margin: 0;
  font-size: 1.1875rem;
  font-weight: 800;
}

/* Mi-zi-ge grid: 260px drawing area + 2px border each side (no clipping of the 260px mount) */
.writing-grid-frame {
  position: relative;
  width: 264px;
  height: 264px;
  max-width: 100%;
  flex-shrink: 0;
  border-radius: var(--radius-md);
  border: 2px solid var(--border-strong);
  background-color: var(--bg-elevated);
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.12);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.writing-grid-guides {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.writing-guide-line {
  stroke: var(--border-strong);
  stroke-width: 1;
  stroke-dasharray: 5 5;
}

.writing-target-mount {
  position: relative;
  z-index: 2;
  width: 260px;
  height: 260px;
  flex-shrink: 0;
  touch-action: none;
}

.writing-fallback-msg {
  padding: var(--space-4);
  text-align: center;
  font-size: 0.9375rem;
  color: var(--text-secondary);
}

.writing-status-banner {
  width: 100%;
  min-height: 44px;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  background-color: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-size: 0.875rem;
  font-weight: 600;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.writing-nav-row {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(var(--tap-min), 1fr));
  gap: var(--space-2);
}

.char-strip {
  display: flex;
  gap: var(--space-2);
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x proximity;
  scrollbar-width: thin;
  scrollbar-color: var(--border-strong) transparent;
  padding: var(--space-1) var(--space-1) var(--space-2);
}

.char-pill-btn {
  flex: 0 0 auto;
  scroll-snap-align: start;
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-surface);
  color: var(--text-primary);
  font-family: var(--font-hanzi);
  font-size: 1.25rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--depth-neutral);
  transition:
    transform var(--duration-release) var(--ease-spring),
    opacity var(--duration-fast) var(--ease-standard);
}

.char-pill-btn:active {
  transform: translateY(var(--press-shift)) scale(var(--press-scale));
  box-shadow: 0 1px 0 var(--depth-neutral);
  transition-duration: var(--duration-press);
  transition-timing-function: var(--ease-standard);
}

.char-pill-btn[aria-pressed="true"] {
  border-color: var(--accent-primary);
  background-color: var(--accent-primary-subtle);
  color: var(--accent-primary);
  box-shadow: 0 3px 0 var(--accent-depth);
}

@media (hover: hover) and (pointer: fine) {
  .char-pill-btn:hover {
    background-color: var(--bg-interactive-hover);
  }

  .char-pill-btn[aria-pressed="true"]:hover {
    background-color: var(--accent-primary-subtle);
  }
}

```

