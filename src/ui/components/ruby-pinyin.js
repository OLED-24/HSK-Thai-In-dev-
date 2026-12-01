/**
 * Ruby text and tone-colored pinyin renderers.
 * Rule: Tone color is always shown together with explicit tone marks (and `·` for neutral tone).
 */

import { tokenizePinyin } from '../../core/tones.js';

function formatSyllableWithMark(token) {
  return token.tone === 5 ? `·${token.syllable}` : token.syllable;
}

/**
 * Renders `<ruby>` pairing each Chinese character with its tone-colored, tone-marked syllable.
 * @param {{ hanzi: { simplified: string }, pinyinMarks: string, pinyinNumbers: string }} word
 */
export function createRubyHanzi(word) {
  const wrapper = document.createElement('div');
  wrapper.className = 'ruby-word';
  wrapper.lang = 'zh-CN';

  const chars = [...word.hanzi.simplified];
  const tokens = tokenizePinyin(word.pinyinMarks, word.pinyinNumbers);

  if (chars.length === tokens.length) {
    chars.forEach((ch, idx) => {
      const tok = tokens[idx];
      const ruby = document.createElement('ruby');
      ruby.className = 'ruby-unit';
      ruby.dataset.tone = String(tok.tone);

      const hanziSpan = document.createElement('span');
      hanziSpan.className = 'ruby-char';
      hanziSpan.textContent = ch;

      const rt = document.createElement('rt');
      rt.className = 'ruby-pinyin';
      rt.style.color = tok.colorToken;
      rt.textContent = formatSyllableWithMark(tok);

      ruby.append(hanziSpan, rt);
      wrapper.appendChild(ruby);
    });
  } else {
    const ruby = document.createElement('ruby');
    ruby.className = 'ruby-unit';
    const hanziSpan = document.createElement('span');
    hanziSpan.className = 'ruby-char';
    hanziSpan.textContent = word.hanzi.simplified;

    const rt = document.createElement('rt');
    rt.className = 'ruby-pinyin';
    tokens.forEach((tok, idx) => {
      const s = document.createElement('span');
      s.style.color = tok.colorToken;
      s.textContent = (idx > 0 ? ' ' : '') + formatSyllableWithMark(tok);
      rt.appendChild(s);
    });

    ruby.append(hanziSpan, rt);
    wrapper.appendChild(ruby);
  }

  return wrapper;
}

/**
 * Renders an inline row of tone-colored pinyin syllables (with tone marks + tone number badge).
 * @param {{ pinyinMarks: string, pinyinNumbers: string }} word
 */
export function createTonePinyinChips(word) {
  const row = document.createElement('div');
  row.className = 'pinyin-chip-row';

  const tokens = tokenizePinyin(word.pinyinMarks, word.pinyinNumbers);
  for (const tok of tokens) {
    const chip = document.createElement('span');
    chip.className = 'pinyin-chip';
    chip.dataset.tone = String(tok.tone);
    chip.style.color = tok.colorToken;
    chip.style.backgroundColor = tok.bgToken;
    chip.textContent = formatSyllableWithMark(tok);
    row.appendChild(chip);
  }

  return row;
}
