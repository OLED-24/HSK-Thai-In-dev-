# HANDOFF — HSK ไทย (Phases 0–9 Complete)

> **Latest completed phase**: Phase 9 (`adbef2a`) — Offline PWA, IndexedDB migration, and Union Review-Log Cloud Sync  
> **Test status**: `28 / 28` passing (`bun test` / `node --test tests/*.test.js`)

## 1. Phases completed and what works now
- **Phase 0 (`c25a0f7`)**: Vanilla ES-module app shell, dark/light theme persistence, CSS tokens, motion system (`prefers-reduced-motion`), hash router, and 5-tab mobile bottom nav (`>= 48 × 48 px` tap targets at `360 px` width).
- **Phase 1 (`2da85aa`)**: Pure FSRS v4 spaced-repetition scheduler (`Again`, `Hard`, `Good`, `Easy`), deterministic due queue, append-only review log, and lossless replay.
- **Phase 2 (`b6f2c69`)**: Word schema validator (`validate-cli.js`), tone number/color derivation (`tones.js`), and `150` real HSK 1 words in `data/hsk1.json` (flagged `needsReview: true`).
- **Phase 3 (`8c2fef8`)**: `#/study` flashcard session with 3D flip, `<ruby>` tone-colored + tone-marked pinyin, `always`/`tap`/`hidden` pinyin modes, `zh-CN` Web Speech API (2nd tap slower), haptics, summary split, and empty-due +10 batch unlock.
- **Phase 4 (`17fe0c2`)**: `#/tones` Tone Trainer with self-drawing SVG contours (`clipPath` `scaleX`), per-tone accuracy, 4×4 confusion matrix, `getWeakTonePairs`, and 10-question minimal-pair TTS drill.
- **Phase 5 (`7a09409`)**: `#/lesson` engine for 5 exercise types (`multiple_choice`, `type_pinyin`, `listening_choice`, `sentence_order`, `match_pairs`), once-at-end wrong-answer re-queue, soft green/orange feedback bar, and review-log integration.
- **Phase 6 (`5dcd960`)**: `#/writing` Hanzi Writer `3.7.2` trainer (`animation`, `faint-guide`, `no-guide`) on a `260 × 260` Mi-zi-ge grid, local stroke data for all `178` HSK 1 characters (`data/hsk1-strokes.json`), graceful fallback on unsupported chars, and character FSRS logging.
- **Phase 7 (`eb9ed50`)**: `#/home` 3-question onboarding (`< 60s` into Lesson 1), 10-question placement test, vertical Zone 1 & Zone 2 map with Boss Quizzes, one dominant Continue button, SVG daily goal ring, accurate-recall-only XP, streak flame + streak freeze, and `< 2s` skippable celebration.
- **Phase 8 (`84b2a10`)**: WCAG AA contrast polish, vendored `hanzi-writer-3.7.2.min.js`, unified loading/empty/error state cards (`state-cards.js`), and file-size splits (`fsrs-math.js`).
- **Phase 9 (`adbef2a`)**: Installable PWA (`manifest.webmanifest`, `sw.js`), `IndexedDB` adapter with automatic one-time `localStorage` migration (`idb-storage.js`), commutative union review-log sync (`sync-merge.js`), Supabase Auth + PostgREST client (`cloud-sync.js`) with secret-key guard, global offline banner, and `#/settings`.

## 2. Key files & exports
- `src/core/storage.js` — `createStorage`, `createLocalStorageAdapter`, `createMemoryStorageAdapter`, `storage` (defaults to `IndexedDB` + auto-migration in browser).
- `src/core/idb-storage.js` — `MIGRATION_MARKER_KEY`, `createIndexedDbAdapter`, `migrateFromLocalStorage`, `createMigratingAdapter`.
- `src/core/scheduler.js` & `src/core/fsrs-math.js` — `Rating`, `CardState`, `DEFAULT_FSRS_PARAMS`, `createCard`, `review`, `previewRatings`, `buildDueQueue`, `recalculateCardFromLog`.
- `src/core/review-log.js` — `REVIEW_LOG_KEY`, `CARDS_MAP_KEY`, `validateLogEntry`, `createReviewStore`.
- `src/core/tones.js` & `src/core/content.js` — `TONE_META`, `deriveToneNumber`, `getToneColorToken`, `tokenizePinyin`, `validateWordEntry`, `validateVocabularyDataset`.
- `src/core/deck.js` & `src/core/audio.js` — `createDeckService`, `fetchHsk1Words`, `createSpeechPlayer`, `triggerHaptic`.
- `src/core/tone-drill.js` — `createToneTrainerService`, `recordToneAttempt`, `getToneAccuracy`, `getWeakTonePairs`, `buildToneDrillQuestions`.
- `src/core/lesson-engine.js` — `EXERCISE_TYPES`, `normalizePinyinInput`, `gradeExercise`, `createLessonSession`, `answerCurrentExercise`, `recordExerciseOutcomeToLog`.
- `src/core/writing.js` — `HANZI_WRITER_VERSION`, `buildCharacterCatalog`, `gradeWritingQuiz`, `recordCharacterWritingQuiz`, `loadHanziWriterLibrary`, `fetchCharacterStrokeData`.
- `src/core/progression.js` & `src/core/placement.js` — `createProgressionService`, `syncProgressOnOpen`, `recordEarnedXp`, `completeLessonNode`, `buildMapProgress`, `buildPlacementQuestions`, `evaluatePlacementScore`.
- `src/core/sync-merge.js` & `src/core/cloud-sync.js` — `mergeReviewLogsByUnion`, `rebuildMergedCardsMap`, `mergeSyncPayloads`, `validatePublicSupabaseConfig`, `createCloudSyncService`.
- `src/core/offline.js` & `sw.js` — `registerAppServiceWorker`, `createNetworkMonitor`, precache + audio cache Service Worker.
- `src/screens/routes.js` — Active screens: `/home`, `/study`, `/tones`, `/lesson`, `/writing`, `/settings`; empty shells: `/reader`, `/exam`, `/coach`, `/leagues`.

## 3. Data shapes
```json
{
  "card": { "id": "hsk1-001", "state": "learning", "due": 1796116200000, "stability": 2.4, "difficulty": 4.93, "reps": 1, "lapses": 0 },
  "reviewLogEntry": { "id": "rev_hsk1-001_1796115600000_1", "cardId": "hsk1-001", "rating": 3, "timestamp": 1796115600000, "stateBefore": {}, "stateAfter": {} },
  "word": { "id": "hsk1-001", "hanzi": { "simplified": "爱", "traditional": "愛" }, "pinyinNumbers": "ai4", "pinyinMarks": "ài", "thaiMeaning": "รัก, ชอบ", "hsk2Level": 1, "hsk3Level": 1, "partOfSpeech": "verb", "needsReview": true },
  "lesson": { "id": "hsk1-u1-l1", "unit": 1, "order": 1, "isBoss": false, "titleThai": "ทักทายและแนะนำตัว", "xpReward": 20, "exercises": [] }
}
```

## 4. Decisions and assumptions made
1. Cloud sync uses native `fetch` against Supabase GoTrue + PostgREST with `auth.uid() = user_id` RLS and strictly forbids `service_role` / `sb_secret_` keys in client code.
2. `tests/phase9-sync.test.js` validates that every URL in `sw.js` `PRECACHE_URLS` exists on disk.
3. All Thai translations in `data/hsk1.json` are flagged `"needsReview": true` for editorial review.

## 5. Known bugs or unfinished items
- Routes `#/exam` (Phase 10f), `#/reader` (Phase 11), `#/coach` (Phase 12), and `#/leagues` (Phase 13) remain empty shells until their scheduled phases.
- When adding new files in Phases 10–13, add static shell assets to `sw.js` `PRECACHE_URLS` (or handle dynamic caching).

## 6. Exact first step for the next phase (Phase 10: HSK 2 to 6 content and mock tests)
- Start **Phase 10a (HSK 2)**: fetch the open HSK 2 vocabulary dataset (`drkameleon/complete-hsk-vocabulary`), generate and validate `data/hsk2.json` via `src/core/validate-cli.js` with Thai translations flagged `needsReview: true`, add HSK 2 lessons + Boss Quiz reachable from `#/home`, and proceed through 10b–10f (`#/exam` timed mock test engine).
