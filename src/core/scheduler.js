/**
 * Pure FSRS v4 spaced-repetition scheduler (from open-spaced-repetition/fsrs.js public spec).
 * All functions are pure and deterministic via injected `now` (epoch ms or ISO/Date).
 */

export const Rating = Object.freeze({
  Again: 1,
  Hard: 2,
  Good: 3,
  Easy: 4
});

export const CardState = Object.freeze({
  New: 'new',
  Learning: 'learning',
  Review: 'review',
  Relearning: 'relearning'
});

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export const DEFAULT_FSRS_PARAMS = Object.freeze({
  requestRetention: 0.9,
  maximumInterval: 36500,
  // Official FSRS v4 default weights (open-spaced-repetition/fsrs.js)
  w: Object.freeze([
    0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49,
    0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61
  ])
});

const RATING_BY_NAME = Object.freeze({
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy
});

export function toTimestampMs(now) {
  if (typeof now === 'number' && Number.isFinite(now)) return now;
  if (now instanceof Date) return now.getTime();
  if (typeof now === 'string') {
    const parsed = Date.parse(now);
    if (Number.isFinite(parsed)) return parsed;
  }
  throw new TypeError('Timestamp `now` must be a valid epoch ms number, ISO string, or Date');
}

export function normalizeRating(rating) {
  if (typeof rating === 'number' && rating >= 1 && rating <= 4 && Number.isInteger(rating)) {
    return rating;
  }
  if (typeof rating === 'string') {
    const mapped = RATING_BY_NAME[rating.trim().toLowerCase()];
    if (mapped) return mapped;
  }
  throw new RangeError(`Invalid rating "${rating}". Expected Again(1), Hard(2), Good(3), or Easy(4).`);
}

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

function round6(val) {
  return Math.round(val * 1e6) / 1e6;
}

function initStability(r, w) {
  return round6(Math.max(w[r - 1], 0.1));
}

function initDifficulty(r, w) {
  return round6(clamp(w[4] - w[5] * (r - 3), 1, 10));
}

function nextIntervalDays(stability, params) {
  const raw = stability * 9 * (1 / params.requestRetention - 1);
  return clamp(Math.round(raw), 1, params.maximumInterval);
}

function nextDifficulty(d, r, w) {
  const delta = d - w[6] * (r - 3);
  const reverted = w[7] * w[4] + (1 - w[7]) * delta;
  return round6(clamp(reverted, 1, 10));
}

function nextRecallStability(d, s, retrievability, r, w) {
  const hardPenalty = r === Rating.Hard ? w[15] : 1;
  const easyBonus = r === Rating.Easy ? w[16] : 1;
  const next =
    s *
    (1 +
      Math.exp(w[8]) *
        (11 - d) *
        Math.pow(s, -w[9]) *
        (Math.exp((1 - retrievability) * w[10]) - 1) *
        hardPenalty *
        easyBonus);
  return round6(next);
}

function nextForgetStability(d, s, retrievability, w) {
  const next =
    w[11] *
    Math.pow(d, -w[12]) *
    (Math.pow(s + 1, w[13]) - 1) *
    Math.exp((1 - retrievability) * w[14]);
  return round6(Math.max(next, 0.1));
}

function snapshotCardState(card) {
  return {
    state: card.state,
    due: card.due,
    stability: card.stability,
    difficulty: card.difficulty,
    elapsedDays: card.elapsedDays,
    scheduledDays: card.scheduledDays,
    intervalMs: card.intervalMs,
    reps: card.reps,
    lapses: card.lapses,
    lastReview: card.lastReview
  };
}

/**
 * Creates a brand-new card immediately due at `now`.
 * @param {string} cardId
 * @param {number|string|Date} now
 */
export function createCard(cardId, now) {
  if (typeof cardId !== 'string' || !cardId.trim()) {
    throw new TypeError('cardId must be a non-empty string');
  }
  const nowMs = toTimestampMs(now);
  return {
    id: cardId.trim(),
    state: CardState.New,
    due: nowMs,
    stability: 0,
    difficulty: 0,
    elapsedDays: 0,
    scheduledDays: 0,
    intervalMs: 0,
    reps: 0,
    lapses: 0,
    createdAt: nowMs,
    lastReview: null
  };
}

function computeAllOutcomes(card, nowMs, params = DEFAULT_FSRS_PARAMS) {
  const { w } = params;
  const elapsedDays =
    card.state === CardState.New || card.lastReview === null
      ? 0
      : Math.max(0, round6((nowMs - card.lastReview) / DAY_MS));

  const base = {
    ...card,
    elapsedDays,
    lastReview: nowMs,
    reps: card.reps + 1
  };

  const next = {
    [Rating.Again]: { ...base },
    [Rating.Hard]: { ...base },
    [Rating.Good]: { ...base },
    [Rating.Easy]: { ...base }
  };

  if (card.state === CardState.New) {
    next[Rating.Again].state = CardState.Learning;
    next[Rating.Hard].state = CardState.Learning;
    next[Rating.Good].state = CardState.Learning;
    next[Rating.Easy].state = CardState.Review;

    for (const r of [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy]) {
      next[r].difficulty = initDifficulty(r, w);
      next[r].stability = initStability(r, w);
    }

    next[Rating.Again].scheduledDays = 0;
    next[Rating.Again].intervalMs = 1 * MINUTE_MS;
    next[Rating.Again].due = nowMs + next[Rating.Again].intervalMs;

    next[Rating.Hard].scheduledDays = 0;
    next[Rating.Hard].intervalMs = 5 * MINUTE_MS;
    next[Rating.Hard].due = nowMs + next[Rating.Hard].intervalMs;

    next[Rating.Good].scheduledDays = 0;
    next[Rating.Good].intervalMs = 10 * MINUTE_MS;
    next[Rating.Good].due = nowMs + next[Rating.Good].intervalMs;

    const easyDays = nextIntervalDays(next[Rating.Easy].stability, params);
    next[Rating.Easy].scheduledDays = easyDays;
    next[Rating.Easy].intervalMs = easyDays * DAY_MS;
    next[Rating.Easy].due = nowMs + next[Rating.Easy].intervalMs;
    return next;
  }

  if (card.state === CardState.Learning || card.state === CardState.Relearning) {
    next[Rating.Again].state = card.state;
    next[Rating.Hard].state = card.state;
    next[Rating.Good].state = CardState.Review;
    next[Rating.Easy].state = CardState.Review;

    const goodDays = nextIntervalDays(card.stability, params);
    const easyDays = Math.max(nextIntervalDays(card.stability, params), goodDays + 1);

    next[Rating.Again].scheduledDays = 0;
    next[Rating.Again].intervalMs = 5 * MINUTE_MS;
    next[Rating.Again].due = nowMs + next[Rating.Again].intervalMs;

    next[Rating.Hard].scheduledDays = 0;
    next[Rating.Hard].intervalMs = 10 * MINUTE_MS;
    next[Rating.Hard].due = nowMs + next[Rating.Hard].intervalMs;

    next[Rating.Good].scheduledDays = goodDays;
    next[Rating.Good].intervalMs = goodDays * DAY_MS;
    next[Rating.Good].due = nowMs + next[Rating.Good].intervalMs;

    next[Rating.Easy].scheduledDays = easyDays;
    next[Rating.Easy].intervalMs = easyDays * DAY_MS;
    next[Rating.Easy].due = nowMs + next[Rating.Easy].intervalMs;
    return next;
  }

  // CardState.Review
  next[Rating.Again].state = CardState.Relearning;
  next[Rating.Again].lapses = card.lapses + 1;
  next[Rating.Hard].state = CardState.Review;
  next[Rating.Good].state = CardState.Review;
  next[Rating.Easy].state = CardState.Review;

  const retrievability = Math.pow(1 + elapsedDays / (9 * Math.max(card.stability, 0.1)), -1);

  next[Rating.Again].difficulty = nextDifficulty(card.difficulty, Rating.Again, w);
  next[Rating.Again].stability = nextForgetStability(
    card.difficulty,
    card.stability,
    retrievability,
    w
  );

  for (const r of [Rating.Hard, Rating.Good, Rating.Easy]) {
    next[r].difficulty = nextDifficulty(card.difficulty, r, w);
    next[r].stability = nextRecallStability(
      card.difficulty,
      card.stability,
      retrievability,
      r,
      w
    );
  }

  let hardDays = nextIntervalDays(next[Rating.Hard].stability, params);
  let goodDays = nextIntervalDays(next[Rating.Good].stability, params);
  hardDays = Math.min(hardDays, goodDays);
  goodDays = Math.max(goodDays, hardDays + 1);
  const easyDays = Math.max(nextIntervalDays(next[Rating.Easy].stability, params), goodDays + 1);

  next[Rating.Again].scheduledDays = 0;
  next[Rating.Again].intervalMs = 5 * MINUTE_MS;
  next[Rating.Again].due = nowMs + next[Rating.Again].intervalMs;

  next[Rating.Hard].scheduledDays = hardDays;
  next[Rating.Hard].intervalMs = hardDays * DAY_MS;
  next[Rating.Hard].due = nowMs + next[Rating.Hard].intervalMs;

  next[Rating.Good].scheduledDays = goodDays;
  next[Rating.Good].intervalMs = goodDays * DAY_MS;
  next[Rating.Good].due = nowMs + next[Rating.Good].intervalMs;

  next[Rating.Easy].scheduledDays = easyDays;
  next[Rating.Easy].intervalMs = easyDays * DAY_MS;
  next[Rating.Easy].due = nowMs + next[Rating.Easy].intervalMs;

  return next;
}

/**
 * Pure review transition returning the updated card and deterministic review log entry.
 */
export function review(card, rating, now, params = DEFAULT_FSRS_PARAMS) {
  if (!card || typeof card.id !== 'string') {
    throw new TypeError('review requires a valid card object');
  }
  const numericRating = normalizeRating(rating);
  const nowMs = toTimestampMs(now);
  const stateBefore = snapshotCardState(card);
  const outcomes = computeAllOutcomes(card, nowMs, params);
  const updatedCard = outcomes[numericRating];
  const stateAfter = snapshotCardState(updatedCard);

  const logEntry = {
    id: `rev_${card.id}_${nowMs}_${updatedCard.reps}`,
    cardId: card.id,
    rating: numericRating,
    timestamp: nowMs,
    stateBefore,
    stateAfter
  };

  return { card: updatedCard, logEntry };
}

/**
 * Returns previewed next intervals (ms and days) for all 4 ratings at `now`.
 */
export function previewRatings(card, now, params = DEFAULT_FSRS_PARAMS) {
  const nowMs = toTimestampMs(now);
  const outcomes = computeAllOutcomes(card, nowMs, params);
  return {
    [Rating.Again]: { intervalMs: outcomes[Rating.Again].intervalMs, scheduledDays: outcomes[Rating.Again].scheduledDays },
    [Rating.Hard]: { intervalMs: outcomes[Rating.Hard].intervalMs, scheduledDays: outcomes[Rating.Hard].scheduledDays },
    [Rating.Good]: { intervalMs: outcomes[Rating.Good].intervalMs, scheduledDays: outcomes[Rating.Good].scheduledDays },
    [Rating.Easy]: { intervalMs: outcomes[Rating.Easy].intervalMs, scheduledDays: outcomes[Rating.Easy].scheduledDays }
  };
}

/**
 * Builds a deterministically ordered queue of due cards (`card.due <= now`).
 */
export function buildDueQueue(cards, now, limit = Infinity) {
  if (!Array.isArray(cards)) {
    throw new TypeError('cards must be an array');
  }
  const nowMs = toTimestampMs(now);
  const maxItems = limit === undefined || limit === null ? Infinity : Math.max(0, Number(limit));
  if (maxItems === 0) return [];

  return cards
    .filter((card) => card && typeof card.due === 'number' && card.due <= nowMs)
    .sort((a, b) => {
      if (a.due !== b.due) return a.due - b.due;
      return String(a.id).localeCompare(String(b.id));
    })
    .slice(0, maxItems)
    .map((card) => ({ ...card }));
}

/**
 * Recalculates a card's exact state from its initial creation time and review log entries.
 */
export function recalculateCardFromLog(cardId, createdAt, logEntries, params = DEFAULT_FSRS_PARAMS) {
  let card = createCard(cardId, createdAt);
  const relevant = [...logEntries]
    .filter((entry) => entry && entry.cardId === cardId)
    .sort((a, b) => a.timestamp - b.timestamp || a.stateAfter.reps - b.stateAfter.reps);

  for (const entry of relevant) {
    card = review(card, entry.rating, entry.timestamp, params).card;
  }
  return card;
}
