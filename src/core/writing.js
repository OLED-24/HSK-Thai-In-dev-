/**
 * Phase 6+ Stroke-order writing logic & Hanzi Writer 3.7.2 integration helpers.
 * Extracts unique HSK 1–6 characters, grades stroke-quiz accuracy into FSRS ratings,
 * loads per-level local stroke JSON packs, and saves results to the append-only review log.
 */

import { Rating, createCard, review } from './scheduler.js';
import { createReviewStore } from './review-log.js';
import { createProgressionService } from './progression.js';

export const HANZI_WRITER_VERSION = '3.7.2';
export const HANZI_WRITER_SCRIPT_URL = `./vendor/hanzi-writer-${HANZI_WRITER_VERSION}.min.js`;
export const LOCAL_STROKES_URL = './data/hsk1-strokes.json';
export const WRITING_LEVELS = Object.freeze([1, 2, 3, 4, 5, 6]);
export const STROKE_PACK_URLS = Object.freeze({
  1: './data/hsk1-strokes.json',
  2: './data/hsk2-strokes.json',
  3: './data/hsk3-strokes.json',
  4: './data/hsk4-strokes.json',
  5: './data/hsk5-strokes.json',
  6: './data/hsk6-strokes.json'
});

export function normalizeWritingLevel(level) {
  const n = Number(level);
  if (Number.isInteger(n) && n >= 1 && n <= 6) return n;
  if (n === 7) return 6;
  return 1;
}

export function getStrokePackUrl(level = 1) {
  return STROKE_PACK_URLS[normalizeWritingLevel(level)];
}

export const WRITING_MODES = Object.freeze([
  { id: 'animation', label: 'ดูวิธีเขียน' },
  { id: 'faint-guide', label: 'มีรอยจาง' },
  { id: 'no-guide', label: 'เขียนเอง' }
]);

const CJK_REGEX = /[\u4e00-\u9fff]/;

/**
 * Extracts unique single Chinese characters in order of appearance from HSK words,
 * attaching example word metadata (pinyin, Thai meaning, radical, HSK level).
 */
export function buildCharacterCatalog(words) {
  const seen = new Map();
  for (const word of words) {
    const chars = [...word.hanzi.simplified];
    const markSyls = word.pinyinMarks.trim().split(/\s+/);
    const hskLevel = word.hsk3Level ?? word.hsk2Level ?? 1;
    chars.forEach((ch, idx) => {
      if (!CJK_REGEX.test(ch) || seen.has(ch)) return;
      seen.set(ch, {
        char: ch,
        cardId: `char:${ch}`,
        pinyin: markSyls[idx] || word.pinyinMarks,
        sourceWord: word.hanzi.simplified,
        thaiMeaning: word.thaiMeaning,
        radical: word.radicals?.[0] || null,
        hskLevel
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

const cachedStrokeMaps = new Map();

async function loadStrokePack(level, fetcher) {
  const normLevel = normalizeWritingLevel(level);
  if (fetcher === globalThis.fetch && cachedStrokeMaps.has(normLevel)) {
    return cachedStrokeMaps.get(normLevel);
  }
  const res = await fetcher(getStrokePackUrl(normLevel));
  if (!res || !res.ok) {
    return null;
  }
  const map = await res.json();
  if (fetcher === globalThis.fetch && map && typeof map === 'object') {
    cachedStrokeMaps.set(normLevel, map);
  }
  return map;
}

/**
 * Fetches stroke JSON for a single character from local pinned hanzi-writer-data@2.0.1
 * HSK 1–6 packs. Checks cached packs and the requested level first, then searches
 * remaining HSK 1–6 packs when jumping directly to a character.
 */
export async function fetchCharacterStrokeData(char, fetcherOrOptions = globalThis.fetch, maybeOptions = {}) {
  const fetcher = typeof fetcherOrOptions === 'function' ? fetcherOrOptions : globalThis.fetch;
  const options =
    typeof fetcherOrOptions === 'object' && fetcherOrOptions !== null
      ? fetcherOrOptions
      : maybeOptions || {};
  const preferredLevel = normalizeWritingLevel(options.level ?? 1);
  const searchAllLevels = options.searchAllLevels !== false && options.level == null;

  if (fetcher === globalThis.fetch) {
    for (const cachedMap of cachedStrokeMaps.values()) {
      if (cachedMap && cachedMap[char]) return cachedMap[char];
    }
  }

  const primaryMap = await loadStrokePack(preferredLevel, fetcher);
  if (primaryMap && primaryMap[char]) {
    return primaryMap[char];
  }

  if (searchAllLevels || options.fallbackAcrossLevels) {
    for (const lvl of WRITING_LEVELS) {
      if (lvl === preferredLevel) continue;
      const pack = await loadStrokePack(lvl, fetcher);
      if (pack && pack[char]) {
        return pack[char];
      }
    }
  }

  throw new Error(`ไม่มีข้อมูลลำดับขีดสำหรับตัวอักษร "${char}"`);
}
