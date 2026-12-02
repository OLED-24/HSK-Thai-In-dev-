# HANDOFF — HSK ไทย (Phases 0–10 Complete)

> **Latest completed phase**: Phase 10 (10a–10f) — HSK 2–6 Vocabulary, Multi-Level Lessons & Boss Quizzes, and Timed Mock Exam Engine  
> **Test status**: `32 / 32` passing (`bun test` / `node --test tests/*.test.js`)

## 1. Phases completed and what works now
- **Phase 0 (`c25a0f7`)**: Vanilla ES-module app shell, dark/light theme persistence, CSS tokens, motion system (`prefers-reduced-motion`), hash router, and 5-tab mobile bottom nav (`>= 48 × 48 px` tap targets at `360 px` width).
- **Phase 1 (`2da85aa`)**: Pure FSRS v4 spaced-repetition scheduler (`Again`, `Hard`, `Good`, `Easy`), deterministic due queue, append-only review log, and lossless replay.
- **Phase 2 (`b6f2c69`)**: Word schema validator (`validate-cli.js`), tone number/color derivation (`tones.js`), and `150` real HSK 1 words in `data/hsk1.json` (flagged `needsReview: true`).
- **Phase 3 (`8c2fef8`)**: `#/study` flashcard session with 3D flip, `<ruby>` tone-colored + tone-marked pinyin, `always`/`tap`/`hidden` pinyin modes, `zh-CN` Web Speech API (2nd tap slower), haptics, summary split, and empty-due +10 batch unlock.
- **Phase 4 (`17fe0c2`)**: `#/tones` Tone Trainer with self-drawing SVG contours (`clipPath` `scaleX`), per-tone accuracy, 4×4 confusion matrix, `getWeakTonePairs`, and 10-question minimal-pair TTS drill.
- **Phase 5 (`7a09409`)**: `#/lesson` engine for 5 exercise types (`multiple_choice`, `type_pinyin`, `listening_choice`, `sentence_order`, `match_pairs`), once-at-end wrong-answer re-queue, soft green/orange feedback bar, and review-log integration.
- **Phase 6 (`5dcd960`)**: `#/writing` Hanzi Writer `3.7.2` trainer (`animation`, `faint-guide`, `no-guide`) on a `260 × 260` Mi-zi-ge grid, local stroke data for all `178` HSK 1 characters (`data/hsk1-strokes.json`), graceful fallback on unsupported chars, and character FSRS logging.
- **Phase 7 (`eb9ed50`)**: `#/home` 3-question onboarding (`< 60s` into Lesson 1), 10-question placement test, vertical Zone map with Boss Quizzes, one dominant Continue button, SVG daily goal ring, accurate-recall-only XP, streak flame + streak freeze, and `< 2s` skippable celebration.
- **Phase 8 (`84b2a10`)**: WCAG AA contrast polish, vendored `hanzi-writer-3.7.2.min.js`, unified loading/empty/error state cards (`state-cards.js`), and file-size splits (`fsrs-math.js`).
- **Phase 9 (`adbef2a`)**: Installable PWA (`manifest.webmanifest`, `sw.js`), `IndexedDB` adapter with automatic one-time `localStorage` migration (`idb-storage.js`), commutative union review-log sync (`sync-merge.js`), Supabase Auth + PostgREST client (`cloud-sync.js`) with secret-key guard, global offline banner, and `#/settings`.
- **Phase 10 (10a–10f)**:
  - **10a–10e Vocabulary**: `data/hsk2.json` (`147`), `data/hsk3.json` (`298`), `data/hsk4.json` (`598`), `data/hsk5.json` (`1,298`), and `data/hsk6.json` (`2,500`) generated from `drkameleon/complete-hsk-vocabulary` — total `4,991` validated HSK 1–6 words passing `src/core/validate-cli.js`, all flagged `needsReview: true`.
  - **10a–10e Lessons & Map**: `data/lessons-hsk2.json` through `data/lessons-hsk6.json` (2 guided lessons + 1 Boss Quiz per level using all 5 Phase 5 exercise types), `src/core/curriculum.js`, HSK 1–6 level switcher on `#/home`, and multi-level lesson loading in `#/lesson`.
  - **10f Mock Exam Engine**: `#/exam` timed HSK 1–6 mock test (`src/core/mock-exam.js`, `src/screens/exam-screen.js`, `src/ui/components/exam-views.js`, `src/ui/exam.css`) with Listening, Reading, and Writing sections, live countdown + auto-submit, 300-point HSK score breakdown (`>= 180` pass), wrong-answer review cards, and persisted exam history.

## 2. Key files & exports
- `src/core/curriculum.js` — `SELECTED_LEVEL_KEY`, `HSK_LEVELS`, `normalizeHskLevel`, `getLevelMeta`, `resolveLevelFromLessonId`, `fetchLevelWords`, `fetchLevelLessons`, `getSelectedHskLevel`, `setSelectedHskLevel`.
- `src/core/mock-exam.js` — `EXAM_HISTORY_KEY`, `PASSING_SCORE_300`, `EXAM_SECTIONS`, `buildMockExam`, `createExamSession`, `getRemainingSeconds`, `isExamExpired`, `formatCountdown`, `setExamAnswer`, `gradeMockExam`, `saveExamResult`, `getExamHistory`.
- `src/screens/exam-screen.js` & `src/ui/components/exam-views.js` — `createExamScreen`, `renderExamQuestionCard`, `renderExamResultCard`.
- `src/screens/home-screen.js` & `src/screens/lesson-screen.js` — HSK 1–6 level switcher on map, `#/exam?level=<N>` entry point, and multi-level lesson loader.
- `src/core/storage.js` & `src/core/idb-storage.js` — `createStorage`, `createLocalStorageAdapter`, `createMemoryStorageAdapter`, `createIndexedDbAdapter`, `createMigratingAdapter`.
- `src/core/scheduler.js` & `src/core/fsrs-math.js` — `Rating`, `CardState`, `createCard`, `review`, `previewRatings`, `buildDueQueue`, `recalculateCardFromLog`.
- `src/core/tones.js` & `src/core/content.js` — `TONE_META`, `deriveToneNumber`, `getToneColorToken`, `tokenizePinyin`, `validateWordEntry`, `validateVocabularyDataset`.
- `src/core/lesson-engine.js` — `EXERCISE_TYPES`, `normalizePinyinInput`, `gradeExercise`, `validateLesson`, `createLessonSession`, `answerCurrentExercise`, `recordExerciseOutcomeToLog`.
- `src/core/progression.js` & `src/core/placement.js` — `createProgressionService`, `syncProgressOnOpen`, `recordEarnedXp`, `completeLessonNode`, `buildMapProgress`, `buildPlacementQuestions`, `evaluatePlacementScore`.
- `src/core/sync-merge.js`, `src/core/cloud-sync.js`, `src/core/offline.js`, `sw.js` — Union review-log sync, Supabase client, network monitor, and `hsk-thai-shell-v2` Service Worker.
- `src/screens/routes.js` — Active screens: `/home`, `/study`, `/tones`, `/lesson`, `/writing`, `/exam`, `/settings`; empty shells: `/reader`, `/coach`, `/leagues`.

## 3. Data shapes
```json
{
  "card": { "id": "hsk2-001", "state": "learning", "due": 1796116200000, "stability": 2.4, "difficulty": 4.93, "reps": 1, "lapses": 0 },
  "reviewLogEntry": { "id": "rev_hsk2-001_1796115600000_1", "cardId": "hsk2-001", "rating": 3, "timestamp": 1796115600000, "stateBefore": {}, "stateAfter": {} },
  "word": { "id": "hsk2-004", "hanzi": { "simplified": "帮助", "traditional": "幫助" }, "pinyinNumbers": "bang1 zhu4", "pinyinMarks": "bāng zhù", "thaiMeaning": "ช่วยเหลือ, ความช่วยเหลือ", "hsk2Level": 2, "hsk3Level": 1, "partOfSpeech": "verb", "needsReview": true },
  "lesson": { "id": "hsk2-u1-boss", "hskLevel": 2, "unit": 2, "order": 3, "isBoss": true, "titleThai": "บอสควิซ HSK 2", "xpReward": 45, "exercises": [] },
  "examResult": { "examId": "mock-hsk2-0", "level": 2, "scoreOutOf300": 250, "passed": true, "sections": { "listening": { "scoreOutOf100": 100 }, "reading": { "scoreOutOf100": 100 }, "writing": { "scoreOutOf100": 50 } }, "wrongAnswers": [] }
}
```

## 4. Decisions and assumptions made
1. HSK 2 (`147` words) has individually curated natural Thai meanings and polyphone overrides; HSK 3–6 (`4,694` words) use Thai POS labels + open-dataset English glosses and full Kangxi radical Thai meanings. All HSK 1–6 entries are flagged `"needsReview": true` for native Thai editorial review.
2. Large `data/hsk2.json`–`data/hsk6.json` files are cached dynamically by `sw.js` on first fetch (rather than bloating initial PWA install precache), while all lesson JSONs and app shell modules are precached in `hsk-thai-shell-v2`.
3. Mock exams use the standard HSK 300-point scale (`100` pts each for Listening, Reading, Writing; passing `>= 180/300`) and award `5 XP` per accurate answer.

## 5. Known bugs or unfinished items
- Routes `#/reader` (Phase 11), `#/coach` (Phase 12), and `#/leagues` (Phase 13) remain empty shells until their scheduled phases.
- HSK 3–6 `thaiMeaning` and `example.thai` entries currently carry Thai POS + English glosses (`needsReview: true`) pending native Thai editorial translation.

## 6. Exact first step for the next phase (Phase 11: Reader, radicals and mnemonics)
- Build `data/reader-texts.json` with pre-segmented short graded texts per HSK level (never guessing segmentation at runtime), implement `#/reader` with tap-to-inspect bottom sheet (`pinyin`, `thaiMeaning`, and `Save to Deck` creating a scheduler card), and add the radical breakdown + mnemonic note view.
