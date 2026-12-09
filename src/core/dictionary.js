/**
 * Global HSK 1–9 Dictionary search, filtering, radical indexing, and Save-to-Deck helpers.
 * Supports searching across all 11,000 words by Hanzi, tone-marked or plain Pinyin,
 * Thai meaning, English meaning, HSK level (1..7-9), tone (1..5), and radical.
 */

import { HSK_LEVELS, fetchLevelWords } from './curriculum.js';
import { tokenizePinyin } from './tones.js';
import { createCard } from './scheduler.js';
import { createReviewStore } from './review-log.js';
import { SAVED_WORDS_KEY } from './reader.js';

export const DICTIONARY_PAGE_SIZE = 40;

let cachedAllWords = null;

/**
 * Strips tone diacritics from pinyin so plain queries like "nihao" or "lv" match.
 * @param {string} text
 */
export function stripPinyinToneMarks(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ü/gi, 'u')
    .toLowerCase();
}

function compactPinyin(text) {
  return stripPinyinToneMarks(text).replace(/[\s0-9'·-]+/g, '');
}

/**
 * Loads all HSK 1–9 vocabulary words across levels 1..7.
 */
export async function loadAllHskWords(fetcher = globalThis.fetch) {
  if (fetcher === globalThis.fetch && cachedAllWords) {
    return cachedAllWords;
  }
  const batches = await Promise.all(
    HSK_LEVELS.map((meta) => fetchLevelWords(meta.level, fetcher))
  );
  const combined = batches.flat();
  if (fetcher === globalThis.fetch) {
    cachedAllWords = combined;
  }
  return combined;
}

/**
 * Extracts unique tone numbers (1..5) present in a word's syllables.
 * @param {any} word
 * @returns {number[]}
 */
export function getWordTones(word) {
  const tokens = tokenizePinyin(word?.pinyinMarks || '', word?.pinyinNumbers || '');
  return tokens.map((t) => t.tone);
}

/**
 * Collects the most frequent radicals across a word list.
 * @param {any[]} words
 * @param {number} [limit]
 */
export function collectTopRadicals(words, limit = 24) {
  const counts = new Map();
  for (const word of words) {
    const seenInWord = new Set();
    for (const r of word?.radicals || []) {
      if (!r || !r.radical || seenInWord.has(r.radical)) continue;
      seenInWord.add(r.radical);
      const prev = counts.get(r.radical);
      if (prev) {
        prev.count += 1;
        if (!prev.meaningThai && r.meaningThai) prev.meaningThai = r.meaningThai;
      } else {
        counts.set(r.radical, {
          radical: r.radical,
          meaningThai: r.meaningThai || '',
          count: 1
        });
      }
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function scoreWordMatch(word, rawQuery, plainQuery, compactQuery) {
  if (!rawQuery) return 1;
  const hanzi = String(word?.hanzi?.simplified || '');
  const thai = String(word?.thaiMeaning || '').toLowerCase();
  const eng = String(word?.englishMeaning || '').toLowerCase();
  const pyMarks = String(word?.pinyinMarks || '').toLowerCase();
  const pyNums = String(word?.pinyinNumbers || '').toLowerCase();
  const pyPlain = stripPinyinToneMarks(pyMarks);
  const pyCompact = compactPinyin(pyMarks);

  if (hanzi === rawQuery) return 100;
  if (hanzi.startsWith(rawQuery)) return 90;
  if (hanzi.includes(rawQuery)) return 80;
  if (compactQuery && pyCompact === compactQuery) return 75;
  if (pyMarks === plainQuery || pyNums === plainQuery || pyPlain === plainQuery) return 70;
  if (compactQuery && pyCompact.startsWith(compactQuery)) return 62;
  if (thai.startsWith(plainQuery) || eng.startsWith(plainQuery)) return 55;
  if (
    thai.includes(plainQuery) ||
    eng.includes(plainQuery) ||
    pyMarks.includes(plainQuery) ||
    pyNums.includes(plainQuery) ||
    pyPlain.includes(plainQuery) ||
    (compactQuery && pyCompact.includes(compactQuery))
  ) {
    return 40;
  }
  return 0;
}

/**
 * Filters, ranks, and paginates HSK 1–9 vocabulary words.
 * @param {any[]} words
 * @param {object} [filters]
 */
export function searchDictionary(words, filters = {}) {
  const {
    query = '',
    level = 'all',
    tone = 'all',
    radical = 'all',
    offset = 0,
    limit = DICTIONARY_PAGE_SIZE
  } = filters;

  const rawQuery = String(query || '').trim();
  const plainQuery = stripPinyinToneMarks(rawQuery).replace(/v/g, 'u');
  const compactQuery = compactPinyin(rawQuery.replace(/v/gi, 'u'));
  const targetLevel = level === 'all' || level === '' || level == null ? 'all' : Number(level);
  const targetTone = tone === 'all' || tone === '' || tone == null ? 'all' : Number(tone);
  const targetRadical = radical === 'all' || !radical ? 'all' : String(radical);

  const scored = [];
  for (const word of words) {
    const wordLevel = word?.hsk3Level ?? word?.hsk2Level ?? 1;
    if (targetLevel !== 'all' && wordLevel !== targetLevel) continue;

    if (targetTone !== 'all') {
      const tones = getWordTones(word);
      if (!tones.includes(targetTone)) continue;
    }

    if (targetRadical !== 'all') {
      const hasRad = Array.isArray(word?.radicals) && word.radicals.some((r) => r.radical === targetRadical);
      if (!hasRad) continue;
    }

    const score = rawQuery ? scoreWordMatch(word, rawQuery, plainQuery, compactQuery) : 1;
    if (score <= 0) continue;

    scored.push({ word, score, level: wordLevel });
  }

  if (rawQuery) {
    scored.sort((a, b) => b.score - a.score || a.level - b.level);
  }

  const total = scored.length;
  const safeOffset = Math.max(0, Number(offset) || 0);
  const safeLimit = Math.max(1, Number(limit) || DICTIONARY_PAGE_SIZE);
  const items = scored.slice(safeOffset, safeOffset + safeLimit).map((s) => s.word);

  return {
    total,
    items,
    hasMore: safeOffset + items.length < total
  };
}

/**
 * Saves any HSK 1–9 dictionary word into the learner's FSRS study deck
 * (and reader.savedWords so it appears regardless of the active HSK level).
 */
export async function saveDictionaryWordToDeck({ storage, word, clock = () => Date.now() }) {
  if (!word || !word.id) {
    throw new TypeError('Dictionary word must have an id');
  }
  const savedMap = (await storage.get(SAVED_WORDS_KEY, {})) || {};
  savedMap[word.id] = word;
  await storage.set(SAVED_WORDS_KEY, savedMap);

  const reviewStore = createReviewStore(storage);
  const existingCards = await reviewStore.getCardsMap();
  if (existingCards[word.id]) {
    return { card: existingCards[word.id], word, alreadySaved: true };
  }

  const card = createCard(word.id, clock());
  await reviewStore.saveCards([card]);
  return { card, word, alreadySaved: false };
}
