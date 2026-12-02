# HANDOFF — HSK ไทย (Phases 0–13 + UI Polish Complete)

> **Status**: All 14 Phases (0–13) + Post-Phase 13 Tactile UI Polish Complete  
> **Latest Commit**: `7685bd0` (`main` on `OLED-24/HSK-Thai-In-dev-`)  
> **Local Server & AI Proxy**: `bun server/proxy.js` (or `node server/proxy.js`) at `http://localhost:4173` (binds `0.0.0.0` by default)  
> **Service Worker Cache**: `hsk-thai-shell-v5` (`sw.js`)  
> **Test status**: `41 / 41` passing (`bun test` / `node --test tests/*.test.js`), browser-verified at `360×800` in Dark & Light themes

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

## 2. Optional Server Environment Variables (Phase 12 Proxy)
Set these in your server environment when deploying `server/proxy.js` (never place keys in client `src/` files):
- `ANTHROPIC_API_KEY` — enables live Claude API conversation replies via `/api/coach/chat`
- `AZURE_SPEECH_KEY` & `AZURE_SPEECH_REGION` — enables live Azure Pronunciation Assessment via `/api/coach/pronunciation`
- `PORT` — server port (defaults to `4173`)
- `HOST` — bind host (defaults to `0.0.0.0`)

## 3. Next Priorities (Planned Roadmap)
1. **UI/UX Enhancements (Motion Graphics, Custom Background/Themes & Best-in-Class UX)**:
   - **Motion Graphics**: Add expressive, GPU-composited (`transform` & `opacity` only) micro-interactions, screen/card transitions, and celebratory XP/streak/level-up animations while strictly respecting `prefers-reduced-motion` (`src/ui/motion.js`).
   - **Custom Background & Themes**: Extend `src/core/theme.js`, `src/ui/tokens.css`, and `#/settings` to support selectable theme presets and custom background styles/accents (preserving WCAG AA contrast and tone-color legibility).
   - **UX Polish**: Audit end-to-end learner flows (onboarding, study, lesson, reader, coach) for frictionless navigation, clear Thai microcopy, and responsive ergonomics on mobile viewports.
2. **Mobile App Packaging & Distribution**:
   - **PWA Install Readiness**: Add PNG app icons (`icons/icon-192.png`, `icons/icon-512.png`, `apple-touch-icon`) alongside existing SVGs in `manifest.webmanifest` and `index.html`, and host over HTTPS (e.g., GitHub Pages or Netlify) so iOS/Android users can install to Home Screen and use microphone recording.
   - **Native Mobile App (`.apk` / `.ipa`)**: Package the vanilla web app with **Capacitor** (`@capacitor/core`, `@capacitor/android`, `@capacitor/ios`) or **PWABuilder** for standalone mobile installation and store distribution without rewriting `src/core/` or `src/ui/`.
