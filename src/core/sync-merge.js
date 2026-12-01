/**
 * Phase 9 Deterministic Union-Merge Engine for Offline Multi-Device Sync.
 * Rule: Merge the append-only review log by union on entry `id` so two devices
 * never overwrite each other, then deterministically replay FSRS card states.
 */

import { createCard, recalculateCardFromLog } from './scheduler.js';
import { sanitizeProgressState } from './progression.js';
import { sanitizeToneStats } from './tone-drill.js';

/**
 * Merges two append-only review log arrays by set union on `entry.id`.
 * Commutative, associative, and idempotent.
 */
export function mergeReviewLogsByUnion(localLogs = [], remoteLogs = []) {
  const safeLocal = Array.isArray(localLogs) ? localLogs : [];
  const safeRemote = Array.isArray(remoteLogs) ? remoteLogs : [];

  const localIds = new Set();
  const remoteIds = new Set();
  const localCardsTouched = new Map();
  const byId = new Map();

  for (const entry of safeLocal) {
    if (!entry || typeof entry.id !== 'string') continue;
    localIds.add(entry.id);
    byId.set(entry.id, entry);
    localCardsTouched.set(entry.cardId, (localCardsTouched.get(entry.cardId) || 0) + 1);
  }

  let addedFromRemote = 0;
  const concurrentCardIds = new Set();

  for (const entry of safeRemote) {
    if (!entry || typeof entry.id !== 'string') continue;
    remoteIds.add(entry.id);
    if (!byId.has(entry.id)) {
      byId.set(entry.id, entry);
      addedFromRemote += 1;
      // Check if local also had unique entries not on remote for the same card
      const hasUniqueLocalForSameCard = safeLocal.some(
        (l) => l && l.cardId === entry.cardId && !remoteIds.has(l.id)
      );
      if (hasUniqueLocalForSameCard) {
        concurrentCardIds.add(entry.cardId);
      }
    }
  }

  let addedFromLocal = 0;
  for (const id of localIds) {
    if (!remoteIds.has(id)) {
      addedFromLocal += 1;
    }
  }

  const mergedLogs = [...byId.values()].sort(
    (a, b) =>
      a.timestamp - b.timestamp ||
      (a.stateAfter?.reps || 0) - (b.stateAfter?.reps || 0) ||
      String(a.id).localeCompare(String(b.id))
  );

  return {
    mergedLogs,
    addedFromRemote,
    addedFromLocal,
    hadConcurrentEdits: addedFromLocal > 0 && addedFromRemote > 0,
    concurrentCardIds: [...concurrentCardIds]
  };
}

/**
 * Rebuilds the combined `srs.cards` map from local + remote cards and the unioned review logs.
 */
export function rebuildMergedCardsMap(localCards = {}, remoteCards = {}, mergedLogs = []) {
  const lMap = localCards && typeof localCards === 'object' ? localCards : {};
  const rMap = remoteCards && typeof remoteCards === 'object' ? remoteCards : {};

  const logsByCard = new Map();
  for (const entry of mergedLogs) {
    if (!entry?.cardId) continue;
    if (!logsByCard.has(entry.cardId)) {
      logsByCard.set(entry.cardId, []);
    }
    logsByCard.get(entry.cardId).push(entry);
  }

  const allCardIds = new Set([
    ...Object.keys(lMap),
    ...Object.keys(rMap),
    ...logsByCard.keys()
  ]);

  const result = {};
  for (const cardId of allCardIds) {
    const lc = lMap[cardId];
    const rc = rMap[cardId];
    const cardLogs = logsByCard.get(cardId) || [];

    const createdCandidates = [
      lc?.createdAt,
      rc?.createdAt,
      cardLogs[0]?.timestamp
    ].filter((t) => typeof t === 'number' && Number.isFinite(t));

    const createdAt =
      createdCandidates.length > 0 ? Math.min(...createdCandidates) : Date.now();

    if (cardLogs.length > 0) {
      result[cardId] = recalculateCardFromLog(cardId, createdAt, cardLogs);
    } else {
      result[cardId] = lc || rc || createCard(cardId, createdAt);
    }
  }

  return result;
}

/**
 * Merges progression state across devices without losing completed lessons, XP, or streaks.
 */
export function mergeProgressStates(localRaw, remoteRaw) {
  const local = sanitizeProgressState(localRaw);
  const remote = sanitizeProgressState(remoteRaw);

  const completedLessonIds = [
    ...new Set([...local.completedLessonIds, ...remote.completedLessonIds])
  ];

  const newerIsLocal =
    !remote.lastActiveDate ||
    (local.lastActiveDate && local.lastActiveDate >= remote.lastActiveDate);
  const primary = newerIsLocal ? local : remote;

  return {
    ...primary,
    totalXp: Math.max(local.totalXp, remote.totalXp),
    streakDays: Math.max(local.streakDays, remote.streakDays),
    streakFreezes: Math.max(local.streakFreezes, remote.streakFreezes),
    completedLessonIds,
    onboarding: local.onboarding.completed ? local.onboarding : remote.onboarding
  };
}

/**
 * Merges full local and remote sync payloads into a single canonical state.
 */
export function mergeSyncPayloads(localPayload = {}, remotePayload = {}) {
  const logMerge = mergeReviewLogsByUnion(
    localPayload.reviewLogs,
    remotePayload.reviewLogs
  );

  const cardsMap = rebuildMergedCardsMap(
    localPayload.cardsMap,
    remotePayload.cardsMap,
    logMerge.mergedLogs
  );

  const progress = mergeProgressStates(
    localPayload.progress,
    remotePayload.progress
  );

  // For tone stats, take element-wise max so neither device drops practiced counts
  const lTones = sanitizeToneStats(localPayload.toneStats);
  const rTones = sanitizeToneStats(remotePayload.toneStats);
  const toneStats = sanitizeToneStats(null);
  for (const t of [1, 2, 3, 4]) {
    toneStats.perTone[t].attempts = Math.max(
      lTones.perTone[t].attempts,
      rTones.perTone[t].attempts
    );
    toneStats.perTone[t].correct = Math.max(
      lTones.perTone[t].correct,
      rTones.perTone[t].correct
    );
    for (const c of [1, 2, 3, 4]) {
      toneStats.confusion[t][c] = Math.max(
        lTones.confusion[t][c],
        rTones.confusion[t][c]
      );
    }
  }

  return {
    snapshot: {
      reviewLogs: logMerge.mergedLogs,
      cardsMap,
      progress,
      toneStats
    },
    meta: {
      addedFromRemote: logMerge.addedFromRemote,
      addedFromLocal: logMerge.addedFromLocal,
      hadConcurrentEdits: logMerge.hadConcurrentEdits,
      concurrentCardIds: logMerge.concurrentCardIds
    }
  };
}
