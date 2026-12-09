# HANDOFF — HanFlow (HSK ไทย · Phases 0–16 Complete)

> **Status**: All Phases (0–16 + Review Hardening) Complete  
> **Local Server & AI Proxy**: `bun server/proxy.js` (or `node server/proxy.js`) at `http://localhost:4173` (binds `0.0.0.0` by default; supports Brotli/Gzip, safe URL decoding, IP-bound rate limits, and optional `COACH_AUTH_TOKEN`)  
> **Service Worker Cache**: Auto-versioned `SW_CACHE_VERSION` (`hsk-thai-shell-2026.12.09-v14`) + `hsk-thai-audio-v1` + `hsk-thai-data-v2` (lazy HSK 2–9 & HSK 2–6 strokes) + `hsk-thai-fonts-v1` (`sw.js`)  
> **Test & Data status**: All unit/integration tests passing (`npm test` / `bun test`) and all `data/hsk1.json`–`data/hsk7-9.json` passing quality validation (`npm run validate`: 11,000 words with explicit `reviewed` status, zero duplicate Thai meanings, zero generic template examples)

## 1. Completed Phases Summary (0–13 + UI Polish)
- **Phase 0**: Vanilla ES-module app shell, dark/light theme persistence, CSS tokens, motion system (`prefers-reduced-motion`), hash router, and 5-tab mobile bottom nav (`>= 48 × 48 px` at `360 px`).
- **Phase 1**: Pure FSRS v4 spaced-repetition scheduler (`Again`, `Hard`, `Good`, `Easy`), deterministic due queue, append-only review log, and lossless replay.
- **Phase 2**: Word schema validator, tone number/color derivation, and initial HSK 1 vocabulary schema (`data/hsk1.json`, expanded to 300 words in Phase 16).
- **Phase 3**: `#/study` flashcard session with 3D flip, `<ruby>` tone-colored + tone-marked pinyin, `always`/`tap`/`hidden` modes, `zh-CN` TTS (2nd tap slower), haptics, and summary split.
- **Phase 4**: `#/tones` Tone Trainer with self-drawing SVG contours, per-tone accuracy, 4×4 confusion matrix, weak-spot ranking, and 10-question minimal-pair drill.
- **Phase 5**: `#/lesson` engine for 5 exercise types (`multiple_choice`, `type_pinyin`, `listening_choice`, `sentence_order`, `match_pairs`), wrong-answer re-queue, and review-log integration.
- **Phase 6**: `#/writing` Hanzi Writer `3.7.2` trainer (`animation`, `faint-guide`, `no-guide`) on Mi-zi-ge grid with local stroke data (`data/hsk1-strokes.json`).
- **Phase 7**: `#/home` 3-question onboarding, 10-question placement test, vertical Zone map with Boss Quizzes, daily goal ring, accurate-recall-only XP, streak flame + freeze.
- **Phase 8**: WCAG AA contrast polish, vendored `hanzi-writer-3.7.2.min.js`, unified loading/empty/error state cards, and file-size splits.
- **Phase 9**: Installable PWA (`manifest.webmanifest`, `sw.js`), `IndexedDB` adapter with `localStorage` migration, commutative union review-log sync, Supabase Auth + PostgREST client, offline banner, and `#/settings`.
- **Phase 10 (10a–10f)**: Multi-level HSK vocabulary (`data/hsk1.json`–`data/hsk6.json`, expanded with `data/hsk7-9.json` to 11,000 total words in Phase 16), multi-level lessons & Boss Quizzes (`data/lessons-hsk2.json`–`data/lessons-hsk7-9.json`), and `#/exam` timed 3-section mock exam engine.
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
  - **PNG PWA Icons, Offline HSK 2–6 Packs & Local JSON Backup** (`icons/apple-touch-icon.png`, `icons/icon-192.png`, `icons/icon-512.png`, `manifest.webmanifest`, `index.html`, `sw.js`, `src/core/backup.js`, `src/ui/components/settings-backup-card.js`): Generated PNG app icons, added one-tap JSON export/import (with union `review.log` merge) and on-demand HSK 2–6 offline pack caching in `#/settings`, and expanded `npm run validate` in `package.json` to validate all `hsk1`–`hsk7-9.json` files.
- **Phase 16 — New HSK 1–9 & HanFlow Brand (`6b6a935`..`26fe04b`)**:
  - **New HSK 1–9 Vocabulary & Lessons** (`data/hsk1.json`–`data/hsk6.json`, `data/hsk7-9.json`, `data/lessons-hsk7-9.json`, `src/core/curriculum.js`, `src/core/router.js`): Upgraded vocabulary to HSK 1–9 (`11,000` words: HSK 1 `300`, HSK 2 `200`, HSK 3 `500`, HSK 4 `1,000`, HSK 5 `1,600`, HSK 6 `1,800`, HSK 7–9 `5,600`, with source disclaimer referencing 2021 official New HSK 3.0 counts and per-entry `reviewed` status), added HSK 7–9 level badge/labels, 6-question HSK 1–9 onboarding, and router onboarding guard.
  - **HanFlow Design System & Brand** (`src/ui/hanflow.css`, `src/ui/components/hanflow-brand.js`, `src/core/theme.js`, `index.html`): Applied HanFlow brand (`汉` logo, 2.4s splash, Enso loader, Ink progress, HSK 0–9 water theme tokens, and `dark` / `light` / `system` theme modes).
- **Phase 18 — Writing HSK 1–6, Study Recall Modes & Global HSK 1–9 Dictionary**:
  - **HSK 1–6 Stroke Packs & Writing** (`data/hsk1-strokes.json`–`data/hsk6-strokes.json`, `src/core/writing.js`, `src/screens/writing-screen.js`, `src/ui/writing.css`): Expanded stroke data from HSK 1 to 100% coverage of all unique characters in HSK 1–6 (248 / 200 / 480 / 803 / 1,130 / 1,342 characters), added an HSK 1–6 level switcher, character search filter, and cross-level stroke pack fallback in `sw.js`.
  - **Study Recall Modes** (`src/core/deck.js`, `src/ui/components/flashcard-view.js`, `src/screens/study-screen.js`, `src/ui/study.css`): Added 4 persistent recall modes (`cn-to-th`, `th-to-cn`, `audio-only`, `cloze`) with `buildClozePrompt` example-sentence blanking (and graceful fallback when an example is absent) plus automatic audio playback in listening-first mode.
  - **Global HSK 1–9 Dictionary** (`src/core/dictionary.js`, `src/screens/dictionary-screen.js`, `src/ui/dictionary.css`, `src/screens/routes.js`, `src/screens/home-screen.js`, `index.html`): Added `#/dictionary` searchable/filterable 11,000-word view across HSK 1–9 by Hanzi, plain or tone-marked Pinyin, Thai, English, HSK level, tone (1–5), and radical, with TTS, jump-to-writing, and Save-to-Deck FSRS integration.

## 2. Optional Server Environment Variables (Phase 12 Proxy)
Set these in your server environment when deploying `server/proxy.js` (never place keys in client `src/` files):
- `ANTHROPIC_API_KEY` — enables live Claude API conversation replies via `/api/coach/chat`
- `AZURE_SPEECH_KEY` & `AZURE_SPEECH_REGION` — enables live Azure Pronunciation Assessment via `/api/coach/pronunciation`
- `PORT` — server port (defaults to `4173`)
- `HOST` — bind host (defaults to `0.0.0.0`)

## 3. Next Priorities (15-Item Product & Engineering Roadmap)

### High-Impact Learning & Feature Gaps
1. ~~**Wire `#/study` Flashcards to HSK 2–6**~~ *(Done in Phase 15)*
2. ~~**Expand `#/writing` Stroke Practice Beyond HSK 1**~~ *(Done in Phase 18: HSK 1–6 stroke packs + level switcher + search)*
3. ~~**Add Study Recall Modes (Thai → Chinese, Audio-Only, Cloze)**~~ *(Done in Phase 18)*
4. ~~**Build a Global HSK 1–9 Dictionary View**~~ *(Done in Phase 18: `#/dictionary`)*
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
