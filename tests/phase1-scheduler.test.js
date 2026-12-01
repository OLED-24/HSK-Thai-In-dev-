import test from 'node:test';
import assert from 'node:assert/strict';

import {
  Rating,
  CardState,
  createCard,
  review,
  buildDueQueue,
  recalculateCardFromLog,
  previewRatings
} from '../src/core/scheduler.js';
import { createReviewStore } from '../src/core/review-log.js';
import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';

const T0 = Date.UTC(2026, 11, 1, 8, 0, 0); // Injected deterministic clock
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

test('scheduler: Good increases interval across Learning -> Review -> subsequent Reviews', () => {
  const c0 = createCard('hsk1-001', T0);
  assert.equal(c0.state, CardState.New);
  assert.equal(c0.due, T0);

  // 1st review (Good): New -> Learning (10 min step)
  const r1 = review(c0, Rating.Good, T0);
  assert.equal(r1.card.state, CardState.Learning);
  assert.equal(r1.card.intervalMs, 10 * MINUTE);
  assert.ok(r1.card.intervalMs > c0.intervalMs);

  // 2nd review (Good) after 10 min: Learning -> Review (multi-day interval)
  const r2 = review(r1.card, Rating.Good, r1.card.due);
  assert.equal(r2.card.state, CardState.Review);
  assert.ok(r2.card.scheduledDays >= 2);
  assert.ok(r2.card.intervalMs > r1.card.intervalMs);

  // 3rd review (Good) on due date: Review -> Review (longer interval)
  const r3 = review(r2.card, Rating.Good, r2.card.due);
  assert.equal(r3.card.state, CardState.Review);
  assert.ok(r3.card.scheduledDays > r2.card.scheduledDays);
  assert.ok(r3.card.intervalMs > r2.card.intervalMs);

  // 4th review (Good) on due date: continues increasing
  const r4 = review(r3.card, Rating.Good, r3.card.due);
  assert.ok(r4.card.scheduledDays > r3.card.scheduledDays);
});

test('scheduler: Again resets scheduled interval to 0 days (relearning) and increments lapses', () => {
  let card = createCard('hsk1-002', T0);
  card = review(card, Rating.Good, T0).card;
  card = review(card, Rating.Good, card.due).card;
  card = review(card, Rating.Good, card.due).card;

  const priorDays = card.scheduledDays;
  const priorStability = card.stability;
  assert.ok(priorDays > 1);

  // Lapse with Again
  const lapsed = review(card, Rating.Again, card.due);
  assert.equal(lapsed.card.state, CardState.Relearning);
  assert.equal(lapsed.card.scheduledDays, 0);
  assert.equal(lapsed.card.intervalMs, 5 * MINUTE);
  assert.equal(lapsed.card.lapses, 1);
  assert.ok(lapsed.card.stability < priorStability);
});

test('scheduler: four ratings order intervals Again < Hard < Good < Easy on Review cards', () => {
  let card = createCard('hsk1-003', T0);
  card = review(card, Rating.Easy, T0).card; // Jumps directly to Review state
  assert.equal(card.state, CardState.Review);

  const previews = previewRatings(card, card.due);
  assert.ok(previews[Rating.Again].intervalMs < previews[Rating.Hard].intervalMs);
  assert.ok(previews[Rating.Hard].intervalMs < previews[Rating.Good].intervalMs);
  assert.ok(previews[Rating.Good].intervalMs < previews[Rating.Easy].intervalMs);
});

test('scheduler: buildDueQueue filters future cards, sorts by due ascending then id, and respects limit', () => {
  const cLate = { ...createCard('hsk1-003', T0), due: T0 + 30 * MINUTE };
  const cFuture = { ...createCard('hsk1-004', T0), due: T0 + 2 * DAY };
  const cTieB = { ...createCard('hsk1-002', T0), due: T0 + 10 * MINUTE };
  const cTieA = { ...createCard('hsk1-001', T0), due: T0 + 10 * MINUTE };
  const cEarliest = { ...createCard('hsk1-005', T0), due: T0 - 5 * MINUTE };

  const now = T0 + 30 * MINUTE;
  const fullDue = buildDueQueue([cLate, cFuture, cTieB, cTieA, cEarliest], now);
  assert.deepEqual(
    fullDue.map((c) => c.id),
    ['hsk1-005', 'hsk1-001', 'hsk1-002', 'hsk1-003']
  );

  const limited = buildDueQueue([cLate, cFuture, cTieB, cTieA, cEarliest], now, 2);
  assert.deepEqual(
    limited.map((c) => c.id),
    ['hsk1-005', 'hsk1-001']
  );
});

test('review-log: append-only storage and recalculating card from log reproduces identical state', async () => {
  const storage = createStorage(createMemoryStorageAdapter('phase1_test'));
  const store = createReviewStore(storage);

  let card = createCard('hsk1-010', T0);
  await store.saveCards([card]);

  const scheduleSteps = [
    { rating: Rating.Good, at: T0 + 1 * MINUTE },
    { rating: Rating.Good, at: T0 + 15 * MINUTE },
    { rating: Rating.Hard, at: T0 + 3 * DAY },
    { rating: Rating.Again, at: T0 + 6 * DAY },
    { rating: Rating.Good, at: T0 + 6 * DAY + 10 * MINUTE },
    { rating: Rating.Easy, at: T0 + 9 * DAY }
  ];

  for (const step of scheduleSteps) {
    const result = review(card, step.rating, step.at);
    card = result.card;
    await store.recordReview(result);
  }

  const logs = await store.getReviewLogs('hsk1-010');
  assert.equal(logs.length, scheduleSteps.length);
  assert.equal(logs[0].stateBefore.state, CardState.New);
  assert.equal(logs[3].rating, Rating.Again);
  assert.equal(logs[3].stateAfter.state, CardState.Relearning);

  const recalculatedDirect = recalculateCardFromLog('hsk1-010', T0, logs);
  assert.deepEqual(recalculatedDirect, card);

  const rebuiltFromStore = await store.rebuildCardState('hsk1-010', T0);
  assert.deepEqual(rebuiltFromStore, card);
});
