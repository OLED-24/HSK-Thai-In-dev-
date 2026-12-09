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

export const ALLOWED_REVIEW_STATUS = Object.freeze(['human', 'ai', 'unreviewed']);

export const KNOWN_EXAMPLE_TEMPLATES = Object.freeze([
  '大家都在努力X。',
  '请你X一下。',
  '我们需要认真X。',
  '我对这个X很感兴趣。',
  '我们经常提到X。',
  '这个X很重要。',
  '这件事非常X。',
  '这里看起来很X。',
  '结果比想象的更X。',
  '他的表现真是X。',
  '他X完成了这项工作。',
  'X时间紧张，我们也要做好。',
  '我买了一X新的。',
  '这句话里用到了“X”。',
  '我们X这个问题讨论了很久。',
  '这里一共有X个。',
  'X！原来是这样。',
  'X知道这件事吗？'
]);

const KNOWN_TEMPLATE_SET = new Set(KNOWN_EXAMPLE_TEMPLATES);

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

/**
 * Counts CJK ideographs in a simplified Chinese string.
 * @param {string} hanzi
 */
function countHanziChars(hanzi) {
  return (hanzi.match(/[\u4e00-\u9fff]/g) || []).length;
}

/**
 * Counts how many erhua (儿) suffixes are merged into pinyin syllables (e.g. "nar3", "wanr2").
 * @param {string} hanzi
 * @param {string[]} numSyllables
 */
function countMergedErhua(hanzi, numSyllables) {
  if (!hanzi.includes('儿')) return 0;
  let merged = 0;
  for (const syl of numSyllables) {
    if (/[a-zA-ZüÜvV]+r[1-5]$/.test(syl) && !/^er[1-5]$/i.test(syl)) {
      merged += 1;
    }
  }
  return merged;
}

/**
 * Checks if semicolon-delimited Thai meaning contains duplicate segments.
 * @param {string} thaiMeaning
 */
export function hasDuplicateThaiMeaning(thaiMeaning) {
  if (typeof thaiMeaning !== 'string') return false;
  const parts = thaiMeaning
    .split(/\s*;\s*/)
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  return new Set(parts).size < parts.length;
}

/**
 * Masks the target word inside an example sentence to detect template reuse.
 * @param {string} hanzi
 * @param {string} exampleHanzi
 */
export function maskExampleTemplate(hanzi, exampleHanzi) {
  if (!isNonEmptyString(hanzi) || !isNonEmptyString(exampleHanzi)) return '';
  return exampleHanzi.trim().replaceAll(hanzi.trim(), 'X');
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

  if (!isNonEmptyString(entry.id) || !/^hsk[1-7]-\d{3,4}$/.test(entry.id)) {
    errors.push(`${label}: id must match /^hsk[1-7]-\\d{3,4}$/`);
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
      if (isNonEmptyString(entry.hanzi?.simplified)) {
        const hanziCount = countHanziChars(entry.hanzi.simplified);
        const mergedErhua = countMergedErhua(entry.hanzi.simplified, numSyllables);
        if (hanziCount > 0 && hanziCount !== numSyllables.length + mergedErhua) {
          errors.push(
            `${label}: hanzi character count (${hanziCount}) does not match pinyin syllable count (${numSyllables.length})`
          );
        }
      }
    }
  }

  if (!isNonEmptyString(entry.thaiMeaning)) {
    errors.push(`${label}: thaiMeaning must be a non-empty Thai string`);
  } else if (hasDuplicateThaiMeaning(entry.thaiMeaning)) {
    errors.push(`${label}: thaiMeaning contains duplicate entries ("${entry.thaiMeaning}")`);
  }
  if (!isNonEmptyString(entry.englishMeaning)) {
    errors.push(`${label}: englishMeaning must be a non-empty English string`);
  }

  if (
    entry.hsk2Level !== null &&
    (!Number.isInteger(entry.hsk2Level) || entry.hsk2Level < 1 || entry.hsk2Level > 6)
  ) {
    errors.push(`${label}: hsk2Level must be an integer 1..6 or null`);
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

  if (entry.example !== null && entry.example !== undefined) {
    if (typeof entry.example !== 'object' || Array.isArray(entry.example)) {
      errors.push(`${label}: example must be an object or null`);
    } else {
      if (!isNonEmptyString(entry.example.hanzi)) {
        errors.push(`${label}: example.hanzi is required when example is provided`);
      } else {
        const exLen = entry.example.hanzi.trim().length;
        if (exLen < 2 || exLen > 80) {
          errors.push(`${label}: example.hanzi length (${exLen}) must be between 2 and 80 characters`);
        }
        if (isNonEmptyString(entry.hanzi?.simplified)) {
          const masked = maskExampleTemplate(entry.hanzi.simplified, entry.example.hanzi);
          if (KNOWN_TEMPLATE_SET.has(masked)) {
            errors.push(`${label}: example.hanzi uses banned generic template "${masked}"`);
          }
        }
      }
      if (!isNonEmptyString(entry.example.pinyin)) {
        errors.push(`${label}: example.pinyin is required when example is provided`);
      }
      if (!isNonEmptyString(entry.example.thai)) {
        errors.push(`${label}: example.thai is required when example is provided`);
      }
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

  if (entry.reviewed !== undefined && !ALLOWED_REVIEW_STATUS.includes(entry.reviewed)) {
    errors.push(`${label}: reviewed must be one of ${ALLOWED_REVIEW_STATUS.join(', ')}`);
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validates a full array of vocabulary words, including duplicate ID, hanzi,
 * repetitive example template detection, and review confidence summary.
 * @param {any[]} words
 */
export function validateVocabularyDataset(words) {
  if (!Array.isArray(words)) {
    return { valid: false, count: 0, errors: ['Dataset root must be an array'] };
  }

  const errors = [];
  const seenIds = new Set();
  const seenSimplified = new Set();
  const templateCounts = new Map();
  const reviewedCounts = { human: 0, ai: 0, unreviewed: 0 };
  let exampleCount = 0;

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
      const dedupeKey = `${simp}|${word?.pinyinNumbers || ''}|${word?.partOfSpeech || ''}|${word?.englishMeaning || ''}`;
      if (seenSimplified.has(dedupeKey)) {
        errors.push(`Duplicate entry "${simp}" (${word?.pinyinNumbers || ''})`);
      }
      seenSimplified.add(dedupeKey);
    }

    if (word?.example && typeof word.example === 'object' && isNonEmptyString(word.example.hanzi)) {
      exampleCount += 1;
      if (isNonEmptyString(simp)) {
        const masked = maskExampleTemplate(simp, word.example.hanzi);
        if (masked && masked !== word.example.hanzi.trim()) {
          templateCounts.set(masked, (templateCounts.get(masked) || 0) + 1);
        }
      }
    }

    const revStatus = ALLOWED_REVIEW_STATUS.includes(word?.reviewed)
      ? word.reviewed
      : word?.needsReview === false
        ? 'unreviewed'
        : 'unreviewed';
    reviewedCounts[revStatus] += 1;
  }

  for (const [tpl, count] of templateCounts.entries()) {
    if (count >= 5) {
      errors.push(`Repetitive example template "${tpl}" used ${count} times (max 4 allowed)`);
    }
  }

  const reviewedTotal = reviewedCounts.human + reviewedCounts.ai;
  const reviewedRatio = words.length > 0 ? reviewedTotal / words.length : 0;
  const confidenceLevel =
    reviewedRatio >= 0.9 ? 'high' : reviewedRatio >= 0.4 ? 'medium' : 'draft';

  return {
    valid: errors.length === 0,
    count: words.length,
    exampleCount,
    needsReviewCount: words.filter((w) => w?.needsReview === true).length,
    reviewedCounts,
    confidenceLevel,
    errors
  };
}
