import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';
import {
  createEmptyToneStats,
  recordToneAttempt,
  getToneAccuracy,
  getWeakTonePairs,
  buildToneDrillQuestions,
  buildToneFeedbackThai,
  createToneTrainerService
} from '../src/core/tone-drill.js';

test('tone-drill: updates per-tone accuracy and 4x4 confusion matrix and ranks weak pairs', () => {
  let stats = createEmptyToneStats();

  // Confuse tone 1 with tone 4 three times
  stats = recordToneAttempt(stats, 1, 4);
  stats = recordToneAttempt(stats, 4, 1);
  stats = recordToneAttempt(stats, 1, 4);

  // Confuse tone 2 with tone 3 once, get tone 2 right once
  stats = recordToneAttempt(stats, 2, 3);
  stats = recordToneAttempt(stats, 2, 2);

  const acc = getToneAccuracy(stats);
  assert.equal(acc[1], 0);
  assert.equal(acc[2], 50);
  assert.equal(acc[3], null);

  assert.equal(stats.confusion[1][4], 2);
  assert.equal(stats.confusion[4][1], 1);
  assert.equal(stats.confusion[2][3], 1);

  const weakPairs = getWeakTonePairs(stats);
  assert.deepEqual(weakPairs[0].pair, [1, 4]);
  assert.equal(weakPairs[0].mistakes, 3);
  assert.deepEqual(weakPairs[1].pair, [2, 3]);
  assert.equal(weakPairs[1].mistakes, 1);
});

test('tone-drill: generates 10 minimal-pair questions from HSK 1 data and persists attempts', async () => {
  const raw = await readFile(resolve(process.cwd(), 'data/hsk1.json'), 'utf8');
  const words = JSON.parse(raw);

  const store = createStorage(createMemoryStorageAdapter('phase4_tones'));
  let seed = 1;
  const deterministicRng = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const service = createToneTrainerService({
    storage: store,
    loadWords: async () => words,
    rng: deterministicRng
  });

  // Record two mistakes between tone 3 and tone 4 first
  await service.submitAttempt(3, 4);
  await service.submitAttempt(4, 3);

  const drill = await service.createDrill(10);
  assert.equal(drill.questions.length, 10);
  assert.deepEqual(drill.weakPairs[0].pair, [3, 4]);

  for (const q of drill.questions) {
    assert.ok([1, 2, 3, 4].includes(q.targetTone));
    assert.ok([1, 2, 3, 4].includes(q.contrastTone));
    assert.notEqual(q.targetTone, q.contrastTone);
  }

  const fbRight = buildToneFeedbackThai(drill.questions[0], drill.questions[0].targetTone);
  assert.equal(fbRight.correct, true);
  assert.ok(fbRight.headline.includes('เก่งมาก'));

  const wrongTone = drill.questions[0].contrastTone;
  const fbWrong = buildToneFeedbackThai(drill.questions[0], wrongTone);
  assert.equal(fbWrong.correct, false);
  assert.ok(fbWrong.headline.includes('นิดเดียว'));
});
