import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { Rating } from '../src/core/scheduler.js';
import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';
import {
  HANZI_WRITER_VERSION,
  buildCharacterCatalog,
  gradeWritingQuiz,
  recordCharacterWritingQuiz,
  fetchCharacterStrokeData
} from '../src/core/writing.js';

test('writing: extracts all unique HSK 1 characters and pins Hanzi Writer 3.7.2', async () => {
  assert.equal(HANZI_WRITER_VERSION, '3.7.2');

  const raw = await readFile(resolve(process.cwd(), 'data/hsk1.json'), 'utf8');
  const words = JSON.parse(raw);
  const catalog = buildCharacterCatalog(words);

  // 150 HSK 1 words yield >150 unique single Hanzi characters
  assert.ok(catalog.length >= 150);
  assert.equal(catalog[0].char, '爱');
  assert.equal(catalog[0].cardId, 'char:爱');
});

test('writing: grades stroke mistakes and records character quiz to review log', async () => {
  assert.equal(gradeWritingQuiz(0, 'no-guide'), Rating.Easy);
  assert.equal(gradeWritingQuiz(0, 'faint-guide'), Rating.Good);
  assert.equal(gradeWritingQuiz(2, 'faint-guide'), Rating.Hard);
  assert.equal(gradeWritingQuiz(4, 'faint-guide'), Rating.Again);

  const store = createStorage(createMemoryStorageAdapter('phase6_writing'));
  const res = await recordCharacterWritingQuiz({
    storage: store,
    char: '好',
    totalMistakes: 0,
    mode: 'no-guide',
    now: Date.UTC(2026, 11, 1, 12, 0, 0)
  });

  assert.equal(res.card.id, 'char:好');
  assert.equal(res.rating, Rating.Easy);

  const logs = await store.get('logs.review');
  assert.equal(logs.length, 1);
  assert.equal(logs[0].cardId, 'char:好');
});

test('writing: unsupported character fails gracefully with clear Thai error message', async () => {
  const mock404Fetch = async () => ({ ok: false, status: 404 });
  await assert.rejects(
    () => fetchCharacterStrokeData('𠔻', mock404Fetch),
    /ไม่มีข้อมูลลำดับขีดสำหรับตัวอักษร/
  );
});
