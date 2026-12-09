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
export const STUDY_MODE_KEY = 'settings.studyMode';
export const VALID_STUDY_MODES = Object.freeze(['cn-to-th', 'th-to-cn', 'audio-only', 'cloze']);
export const STUDY_MODES = Object.freeze([
  { id: 'cn-to-th', label: 'จีน → ไทย' },
  { id: 'th-to-cn', label: 'ไทย → จีน' },
  { id: 'audio-only', label: 'ฟังเสียง' },
  { id: 'cloze', label: 'เติมคำ' }
]);
export const DEFAULT_SESSION_LIMIT = 10;

/**
 * Builds a Cloze blank prompt from a word's example sentence (or Thai meaning fallback).
 * @param {any} word
 */
export function buildClozePrompt(word) {
  const simplified = String(word?.hanzi?.simplified || '').trim();
  const charCount = [...simplified].length;
  const exHanzi = word?.example?.hanzi ? String(word.example.hanzi) : '';
  const hasMatch = Boolean(simplified && exHanzi && exHanzi.includes(simplified));

  if (hasMatch) {
    return {
      hasExample: true,
      maskedHanzi: exHanzi.split(simplified).join('＿＿＿'),
      thaiClue: String(word.example.thai || word.thaiMeaning || ''),
      charCount,
      hintMeaning: String(word.thaiMeaning || '')
    };
  }

  return {
    hasExample: false,
    maskedHanzi: '＿＿＿',
    thaiClue: String(word?.thaiMeaning || ''),
    charCount,
    hintMeaning: String(word?.thaiMeaning || '')
  };
}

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

  async function getStudyMode() {
    const saved = await storage.get(STUDY_MODE_KEY, 'cn-to-th');
    return VALID_STUDY_MODES.includes(saved) ? saved : 'cn-to-th';
  }

  async function setStudyMode(mode) {
    const resolved = VALID_STUDY_MODES.includes(mode) ? mode : 'cn-to-th';
    await storage.set(STUDY_MODE_KEY, resolved);
    return resolved;
  }

  return {
    loadSession,
    unlockNextBatch,
    submitCardRating,
    getButtonPreviews,
    getPinyinMode,
    setPinyinMode,
    getStudyMode,
    setStudyMode,
    reviewStore
  };
}
