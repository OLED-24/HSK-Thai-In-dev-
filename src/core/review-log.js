/**
 * Append-only review log and card persistence backed by the storage interface.
 * Never mutates or deletes past log entries; supports deterministic state replay.
 */

import { recalculateCardFromLog } from './scheduler.js';

export const REVIEW_LOG_KEY = 'logs.review';
export const CARDS_MAP_KEY = 'srs.cards';

export function validateLogEntry(entry) {
  if (!entry || typeof entry !== 'object') {
    throw new TypeError('Review log entry must be an object');
  }
  if (typeof entry.id !== 'string' || !entry.id) {
    throw new TypeError('Review log entry requires a string `id`');
  }
  if (typeof entry.cardId !== 'string' || !entry.cardId) {
    throw new TypeError('Review log entry requires a string `cardId`');
  }
  if (![1, 2, 3, 4].includes(entry.rating)) {
    throw new RangeError('Review log entry `rating` must be 1, 2, 3, or 4');
  }
  if (typeof entry.timestamp !== 'number' || !Number.isFinite(entry.timestamp)) {
    throw new TypeError('Review log entry requires a numeric `timestamp`');
  }
  if (!entry.stateBefore || !entry.stateAfter) {
    throw new TypeError('Review log entry requires `stateBefore` and `stateAfter` snapshots');
  }
  return true;
}

/**
 * Creates a review-log store bound to a `storage` adapter.
 * @param {{ get: Function, set: Function, append: Function }} storageInstance
 */
export function createReviewStore(storageInstance) {
  if (!storageInstance) {
    throw new TypeError('Review store requires a storage instance');
  }

  async function appendReviewLog(logEntry) {
    validateLogEntry(logEntry);
    await storageInstance.append(REVIEW_LOG_KEY, logEntry);
    return logEntry;
  }

  async function getReviewLogs(cardId = null) {
    const all = await storageInstance.get(REVIEW_LOG_KEY, []);
    if (!Array.isArray(all)) return [];
    if (!cardId) return all;
    return all.filter((entry) => entry.cardId === cardId);
  }

  async function getCardsMap() {
    const stored = await storageInstance.get(CARDS_MAP_KEY, {});
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  }

  async function getAllCards() {
    const map = await getCardsMap();
    return Object.values(map);
  }

  async function saveCards(cards) {
    const map = await getCardsMap();
    for (const card of cards) {
      map[card.id] = card;
    }
    await storageInstance.set(CARDS_MAP_KEY, map);
    return map;
  }

  /**
   * Persists both the append-only log entry and the updated card snapshot.
   */
  async function recordReview({ card, logEntry }) {
    await appendReviewLog(logEntry);
    await saveCards([card]);
    return { card, logEntry };
  }

  /**
   * Rebuilds a card from its append-only log history to verify or repair state.
   */
  async function rebuildCardState(cardId, createdAt) {
    const logs = await getReviewLogs(cardId);
    return recalculateCardFromLog(cardId, createdAt, logs);
  }

  return {
    appendReviewLog,
    getReviewLogs,
    getCardsMap,
    getAllCards,
    saveCards,
    recordReview,
    rebuildCardState
  };
}
