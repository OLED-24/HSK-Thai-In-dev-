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
    if (!Number.isInteger(item.hskLevel) || item.hskLevel < 1 || item.hskLevel > 9) {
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
