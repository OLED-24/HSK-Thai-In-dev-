/**
 * Pinyin tone derivation and CSS tone color token helpers.
 * Rule: Tone colors must always be displayed together with tone marks in UI:
 * Tone 1 = red, Tone 2 = amber, Tone 3 = green, Tone 4 = blue, Neutral (5) = gray.
 */

export const TONE_META = Object.freeze({
  1: Object.freeze({
    tone: 1,
    colorToken: 'var(--tone-1)',
    bgToken: 'var(--tone-1-bg)',
    markSymbol: 'ˉ',
    labelThai: 'เสียง 1'
  }),
  2: Object.freeze({
    tone: 2,
    colorToken: 'var(--tone-2)',
    bgToken: 'var(--tone-2-bg)',
    markSymbol: 'ˊ',
    labelThai: 'เสียง 2'
  }),
  3: Object.freeze({
    tone: 3,
    colorToken: 'var(--tone-3)',
    bgToken: 'var(--tone-3-bg)',
    markSymbol: 'ˇ',
    labelThai: 'เสียง 3'
  }),
  4: Object.freeze({
    tone: 4,
    colorToken: 'var(--tone-4)',
    bgToken: 'var(--tone-4-bg)',
    markSymbol: 'ˋ',
    labelThai: 'เสียง 4'
  }),
  5: Object.freeze({
    tone: 5,
    colorToken: 'var(--tone-neutral)',
    bgToken: 'var(--tone-neutral-bg)',
    markSymbol: '·',
    labelThai: 'เสียงเบา'
  })
});

const DIACRITIC_TO_TONE = new Map([
  ['ā', 1], ['á', 2], ['ǎ', 3], ['à', 4],
  ['ē', 1], ['é', 2], ['ě', 3], ['è', 4],
  ['ī', 1], ['í', 2], ['ǐ', 3], ['ì', 4],
  ['ō', 1], ['ó', 2], ['ǒ', 3], ['ò', 4],
  ['ū', 1], ['ú', 2], ['ǔ', 3], ['ù', 4],
  ['ǖ', 1], ['ǘ', 2], ['ǚ', 3], ['ǜ', 4],
  ['Ā', 1], ['Á', 2], ['Ǎ', 3], ['À', 4],
  ['Ē', 1], ['É', 2], ['Ě', 3], ['È', 4],
  ['Ī', 1], ['Í', 2], ['Ǐ', 3], ['Ì', 4],
  ['Ō', 1], ['Ó', 2], ['Ǒ', 3], ['Ò', 4],
  ['Ū', 1], ['Ú', 2], ['Ǔ', 3], ['Ù', 4],
  ['Ǖ', 1], ['Ǘ', 2], ['Ǚ', 3], ['Ǜ', 4]
]);

/**
 * Derives tone number (1..5) from a single pinyin syllable (numeric or tone-marked).
 * Neutral/unmarked syllables return 5.
 * @param {string} syllable
 * @returns {1|2|3|4|5}
 */
export function deriveToneNumber(syllable) {
  if (typeof syllable !== 'string' || !syllable.trim()) {
    throw new TypeError('Pinyin syllable must be a non-empty string');
  }
  const s = syllable.trim().normalize('NFC');

  // Check explicit trailing tone number (e.g. "ma1".."ma5", "ni3")
  const numMatch = s.match(/([1-5])$/);
  if (numMatch) {
    return /** @type {1|2|3|4|5} */ (Number(numMatch[1]));
  }
  if (/0$/.test(s)) {
    return 5;
  }

  for (const ch of s) {
    if (DIACRITIC_TO_TONE.has(ch)) {
      return /** @type {1|2|3|4|5} */ (DIACRITIC_TO_TONE.get(ch));
    }
  }

  return 5;
}

/**
 * Returns the CSS color variable token for a tone number (1..5) or pinyin syllable.
 * @param {number|string} toneOrPinyin
 * @returns {string}
 */
export function getToneColorToken(toneOrPinyin) {
  const tone =
    typeof toneOrPinyin === 'number'
      ? toneOrPinyin
      : deriveToneNumber(String(toneOrPinyin));
  const normalized = tone >= 1 && tone <= 4 ? tone : 5;
  return TONE_META[normalized].colorToken;
}

/**
 * Returns full tone metadata for a single pinyin syllable.
 * @param {string} syllable
 */
export function getToneInfo(syllable) {
  const tone = deriveToneNumber(syllable);
  return {
    syllable: syllable.trim(),
    ...TONE_META[tone]
  };
}

/**
 * Splits space-separated pinyin into per-syllable tone tokens for ruby rendering.
 * @param {string} pinyinMarks
 * @param {string} [pinyinNumbers]
 */
export function tokenizePinyin(pinyinMarks, pinyinNumbers = '') {
  if (typeof pinyinMarks !== 'string' || !pinyinMarks.trim()) return [];
  const markParts = pinyinMarks.trim().split(/\s+/);
  const numParts = pinyinNumbers ? pinyinNumbers.trim().split(/\s+/) : [];

  return markParts.map((markSyl, idx) => {
    const tone = numParts[idx]
      ? deriveToneNumber(numParts[idx])
      : deriveToneNumber(markSyl);
    return {
      syllable: markSyl,
      ...TONE_META[tone]
    };
  });
}
