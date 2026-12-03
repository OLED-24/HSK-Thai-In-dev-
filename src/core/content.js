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
    }
  }

  if (!isNonEmptyString(entry.thaiMeaning)) {
    errors.push(`${label}: thaiMeaning must be a non-empty Thai string`);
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
      const dedupeKey = `${simp}|${word?.pinyinNumbers || ''}|${word?.partOfSpeech || ''}|${word?.englishMeaning || ''}`;
      if (seenSimplified.has(dedupeKey)) {
        errors.push(`Duplicate entry "${simp}" (${word?.pinyinNumbers || ''})`);
      }
      seenSimplified.add(dedupeKey);
    }
  }

  return {
    valid: errors.length === 0,
    count: words.length,
    needsReviewCount: words.filter((w) => w?.needsReview === true).length,
    errors
  };
}
