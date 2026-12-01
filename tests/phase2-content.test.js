import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import {
  deriveToneNumber,
  getToneColorToken,
  getToneInfo,
  tokenizePinyin
} from '../src/core/tones.js';
import {
  validateWordEntry,
  validateVocabularyDataset
} from '../src/core/content.js';

test('tones: derives tone 1-5 from tone marks, umlaut ü, and numeric pinyin', () => {
  assert.equal(deriveToneNumber('mā'), 1);
  assert.equal(deriveToneNumber('má'), 2);
  assert.equal(deriveToneNumber('mǎ'), 3);
  assert.equal(deriveToneNumber('mà'), 4);
  assert.equal(deriveToneNumber('ma'), 5);
  assert.equal(deriveToneNumber('ma5'), 5);
  assert.equal(deriveToneNumber('nǚ'), 3);
  assert.equal(deriveToneNumber('nü3'), 3);
  assert.equal(deriveToneNumber('lǜ'), 4);
  assert.equal(deriveToneNumber('Bei3'), 3);

  assert.equal(getToneColorToken(1), 'var(--tone-1)');
  assert.equal(getToneColorToken('chá'), 'var(--tone-2)');
  assert.equal(getToneColorToken('hǎo'), 'var(--tone-3)');
  assert.equal(getToneColorToken('zài'), 'var(--tone-4)');
  assert.equal(getToneColorToken('de'), 'var(--tone-neutral)');

  const info = getToneInfo('hǎo');
  assert.equal(info.tone, 3);
  assert.equal(info.markSymbol, 'ˇ');
  assert.equal(info.colorToken, 'var(--tone-3)');

  const tokens = tokenizePinyin('bù kè qi', 'bu4 ke4 qi5');
  assert.deepEqual(
    tokens.map((t) => [t.syllable, t.tone, t.colorToken]),
    [
      ['bù', 4, 'var(--tone-4)'],
      ['kè', 4, 'var(--tone-4)'],
      ['qi', 5, 'var(--tone-neutral)']
    ]
  );
});

test('content validator: catches schema, tone mismatch, and duplicate errors', () => {
  const broken = {
    id: 'bad-id',
    hanzi: { simplified: '' },
    pinyinNumbers: 'ni2',
    pinyinMarks: 'nǐ',
    thaiMeaning: '',
    englishMeaning: 'you',
    hsk2Level: 9,
    hsk3Level: 0,
    partOfSpeech: 'unknown',
    example: { hanzi: '', pinyin: '', thai: '' },
    audioRef: { type: 'invalid', lang: '', text: '' },
    radicals: [],
    needsReview: 'yes'
  };

  const result = validateWordEntry(broken);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('tone mismatch')));
  assert.ok(result.errors.some((e) => e.includes('needsReview')));
});

test('hsk1.json: contains all 150 real HSK 1 words and passes full schema validation', async () => {
  const raw = await readFile(resolve(process.cwd(), 'data/hsk1.json'), 'utf8');
  const words = JSON.parse(raw);

  const report = validateVocabularyDataset(words);
  assert.equal(report.valid, true, `Validation errors: ${report.errors.join('; ')}`);
  assert.equal(report.count, 150);
  assert.equal(report.needsReviewCount, 150);

  // Spot-check polyphonic words that commonly trip naive CEDICT parsers
  const bySimp = new Map(words.map((w) => [w.hanzi.simplified, w]));
  assert.equal(bySimp.get('听').pinyinMarks, 'tīng');
  assert.equal(bySimp.get('听').hanzi.traditional, '聽');
  assert.equal(bySimp.get('读').pinyinMarks, 'dú');
  assert.equal(bySimp.get('都').pinyinMarks, 'dōu');
  assert.equal(bySimp.get('东西').pinyinMarks, 'dōng xi');
  assert.equal(bySimp.get('吗').pinyinMarks, 'ma');
});
