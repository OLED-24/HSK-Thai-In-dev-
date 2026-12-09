import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createStorage, createMemoryStorageAdapter } from '../src/core/storage.js';
import { createDeckService } from '../src/core/deck.js';
import {
  validateReaderDataset,
  saveSegmentToDeck,
  isSegmentInDeck,
  getCharacterRadicals,
  saveMnemonic,
  getMnemonic
} from '../src/core/reader.js';

const ROOT = path.resolve(import.meta.dirname, '..');

test('phase11 reader data: pre-segmented texts exist for HSK 1-6 and pass validation', async () => {
  const raw = await fs.readFile(path.join(ROOT, 'data/reader-texts.json'), 'utf8');
  const texts = JSON.parse(raw);

  const report = validateReaderDataset(texts);
  assert.equal(report.valid, true, `Reader validation errors: ${report.errors.join('; ')}`);

  const levels = new Set(texts.map((t) => t.hskLevel));
  for (let lvl = 1; lvl <= 6; lvl += 1) {
    assert.equal(levels.has(lvl), true, `Missing graded reader text for HSK ${lvl}`);
  }
});

test('phase11 save-to-deck: unknown word saved from reader appears in next review session', async () => {
  const storage = createStorage(createMemoryStorageAdapter());
  const baseNow = 1796115600000;

  const hsk1Raw = await fs.readFile(path.join(ROOT, 'data/hsk1.json'), 'utf8');
  const hsk1Words = JSON.parse(hsk1Raw);

  const readerRaw = await fs.readFile(path.join(ROOT, 'data/reader-texts.json'), 'utf8');
  const texts = JSON.parse(readerRaw);
  const hsk6Text = texts.find((t) => t.hskLevel === 6);
  const unknownSeg = hsk6Text.paragraphs[0].find((s) => s.text === '拓宽');
  assert.ok(unknownSeg, 'Expected HSK 6 segment 拓宽');

  assert.equal(await isSegmentInDeck(storage, unknownSeg, 6), false);

  const saved = await saveSegmentToDeck({
    storage,
    segment: unknownSeg,
    hskLevel: 6,
    clock: () => baseNow
  });
  const expectedWordId = unknownSeg.wordId || 'reader-w-tuokuan';
  assert.equal(saved.alreadySaved, false);
  assert.equal(saved.card.id, expectedWordId);
  assert.equal(await isSegmentInDeck(storage, unknownSeg, 6), true);

  // Next review session picks up the saved reader word cleanly
  const deck = createDeckService({
    storage,
    loadWords: async () => hsk1Words,
    clock: () => baseNow + 1000,
    sessionLimit: 10
  });

  const session = await deck.loadSession(10);
  const found = session.queue.find((item) => item.word.id === expectedWordId);
  assert.ok(found, 'Saved reader word should appear in the next FSRS study session');
  assert.equal(found.word.hanzi.simplified, '拓宽');
  assert.equal(found.word.pinyinMarks, 'tuò kuān');
});

test('phase11 radicals & mnemonics: resolves character radicals and persists text + image notes', async () => {
  const storage = createStorage(createMemoryStorageAdapter());
  const seg = {
    text: '好茶',
    radicals: [{ char: '好', radical: '女', meaningThai: 'ผู้หญิง + 子 เด็ก' }]
  };

  const vocabRadicals = new Map([['茶', { radical: '艹', meaningThai: 'พืช/ใบชา' }]]);
  const list = getCharacterRadicals(seg, vocabRadicals);
  assert.equal(list.length, 2);
  assert.equal(list[0].radical, '女');
  assert.equal(list[1].radical, '艹');

  await saveMnemonic(storage, '好', {
    text: 'แม่ (女) กอดลูก (子) = ดี',
    imageUrl: 'https://example.com/hao.png'
  });

  const loaded = await getMnemonic(storage, '好');
  assert.equal(loaded.text, 'แม่ (女) กอดลูก (子) = ดี');
  assert.equal(loaded.imageUrl, 'https://example.com/hao.png');
});
