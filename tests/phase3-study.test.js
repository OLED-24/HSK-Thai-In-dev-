import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { Rating } from '../src/core/scheduler.js';
import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';
import {
  createSpeechPlayer,
  NORMAL_SPEECH_RATE,
  SLOW_SPEECH_RATE,
  triggerHaptic
} from '../src/core/audio.js';
import {
  createDeckService,
  formatIntervalThai
} from '../src/core/deck.js';

test('audio: second consecutive tap plays slower and resets when switching items', () => {
  const spoken = [];
  const mockSynth = {
    cancel() {},
    getVoices() {
      return [{ lang: 'zh-CN', name: 'Mandarin' }];
    },
    speak(utterance) {
      spoken.push({ text: utterance.text, rate: utterance.rate, lang: utterance.lang });
    }
  };

  const player = createSpeechPlayer({
    synth: mockSynth,
    createUtterance: (text) => ({ text, lang: '', rate: 1, voice: null })
  });

  const first = player.speak('你好', 'word:1');
  assert.equal(first.isSlow, false);
  assert.equal(first.rate, NORMAL_SPEECH_RATE);

  const second = player.speak('你好', 'word:1');
  assert.equal(second.isSlow, true);
  assert.equal(second.rate, SLOW_SPEECH_RATE);

  // Tapping a different item starts at normal speed again
  const other = player.speak('谢谢', 'word:2');
  assert.equal(other.isSlow, false);
  assert.equal(other.rate, NORMAL_SPEECH_RATE);

  assert.equal(spoken.length, 3);
  assert.equal(spoken[1].rate, SLOW_SPEECH_RATE);
  assert.equal(spoken[1].lang, 'zh-CN');
});

test('audio: triggerHaptic respects reducedMotion and navigator.vibrate availability', () => {
  let vibrated = 0;
  const mockNav = {
    vibrate(ms) {
      vibrated = ms;
      return true;
    }
  };
  assert.equal(triggerHaptic(15, { nav: mockNav, reducedMotion: true }), false);
  assert.equal(vibrated, 0);
  assert.equal(triggerHaptic(15, { nav: mockNav, reducedMotion: false }), true);
  assert.equal(vibrated, 15);
});

test('deck: full 10-card study session persists across reload, reaches empty due state, and unlocks next batch', async () => {
  const raw = await readFile(resolve(process.cwd(), 'data/hsk1.json'), 'utf8');
  const words = JSON.parse(raw);

  let now = Date.UTC(2026, 11, 1, 9, 0, 0);
  const store = createStorage(createMemoryStorageAdapter('phase3_session'));

  const deck = createDeckService({
    storage: store,
    loadWords: async () => words,
    clock: () => now,
    sessionLimit: 10
  });

  // Initial load seeds 10 starter cards
  const session1 = await deck.loadSession(10);
  assert.equal(session1.queue.length, 10);
  assert.equal(session1.totalActiveCards, 10);
  assert.equal(session1.remainingUnseenCount, words.length - 10);

  // Review all 10 cards with mixed ratings
  const ratingsPattern = [
    Rating.Good, Rating.Easy, Rating.Hard, Rating.Again, Rating.Good,
    Rating.Good, Rating.Easy, Rating.Good, Rating.Hard, Rating.Good
  ];
  for (let i = 0; i < session1.queue.length; i += 1) {
    await deck.submitCardRating(session1.queue[i].card, ratingsPattern[i]);
  }

  // Simulate page reload with new deck instance reading same storage 10 seconds later
  now += 10 * 1000;
  const reloadedDeck = createDeckService({
    storage: store,
    loadWords: async () => words,
    clock: () => now,
    sessionLimit: 10
  });

  const logs = await reloadedDeck.reviewStore.getReviewLogs();
  assert.equal(logs.length, 10);

  // Since earliest due is 1 min (Again), nothing is due at +10s -> empty due state!
  const afterSession = await reloadedDeck.loadSession(10);
  assert.equal(afterSession.queue.length, 0);
  assert.ok(afterSession.nextDueMs > now);

  // Advance clock +2 minutes: the 1 card rated Again (1 min step) becomes due
  now += 2 * 60 * 1000;
  const afterTwoMin = await reloadedDeck.loadSession(10);
  assert.equal(afterTwoMin.queue.length, 1);

  // Unlock next batch of 10 unseen HSK 1 words
  const unlocked = await reloadedDeck.unlockNextBatch(10);
  assert.equal(unlocked.length, 10);
  const expanded = await reloadedDeck.loadSession(10);
  assert.equal(expanded.totalActiveCards, 20);
  assert.equal(expanded.remainingUnseenCount, words.length - 20);

  // Pinyin mode persists
  await reloadedDeck.setPinyinMode('tap');
  assert.equal(await reloadedDeck.getPinyinMode(), 'tap');
  assert.equal(formatIntervalThai(10 * 60 * 1000), '10 นาที');
});
