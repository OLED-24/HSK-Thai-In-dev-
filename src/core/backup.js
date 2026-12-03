/**
 * Local JSON Backup (Export / Import) & On-Demand Offline HSK 2-6 Vocabulary Pack Caching.
 * Allows learners to back up IndexedDB progress without an account and cache HSK 2-6 offline.
 */

import { HSK_LEVELS } from './curriculum.js';

export const BACKUP_FORMAT_VERSION = 1;
export const OFFLINE_DATA_CACHE = 'hsk-thai-data-v2';

/**
 * Exports all keys currently persisted in storage into a versioned JSON-serializable snapshot.
 * @param {{ list: Function, get: Function }} storage
 */
export async function exportProgressSnapshot(storage) {
  const keys = await storage.list('');
  const data = {};
  for (const key of keys) {
    data[key] = await storage.get(key, null);
  }
  return {
    app: 'hsk-thai',
    version: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    keyCount: keys.length,
    data
  };
}

/**
 * Validates and imports a previously exported JSON snapshot into storage.
 * Merges append-only review logs by entry.id union so local history is never lost.
 * @param {{ get: Function, set: Function }} storage
 * @param {object|string} input
 */
export async function importProgressSnapshot(storage, input) {
  let parsed = input;
  if (typeof input === 'string') {
    try {
      parsed = JSON.parse(input);
    } catch {
      throw new Error('ไฟล์สำรองข้อมูลไม่ใช่ JSON ที่ถูกต้อง');
    }
  }
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    parsed.app !== 'hsk-thai' ||
    !parsed.data ||
    typeof parsed.data !== 'object'
  ) {
    throw new Error('รูปแบบไฟล์สำรองข้อมูลไม่ตรงกับแอป HSK ไทย');
  }

  let restoredKeys = 0;
  for (const [key, value] of Object.entries(parsed.data)) {
    if (key === 'review.log' && Array.isArray(value)) {
      const existing = (await storage.get('review.log', [])) || [];
      const byId = new Map();
      for (const entry of [...existing, ...value]) {
        if (entry && entry.id) byId.set(entry.id, entry);
      }
      const merged = [...byId.values()].sort(
        (a, b) => (a.reviewedAt || 0) - (b.reviewedAt || 0)
      );
      await storage.set('review.log', merged);
      restoredKeys += 1;
      continue;
    }
    await storage.set(key, value);
    restoredKeys += 1;
  }

  return {
    restoredKeys,
    exportedAt: parsed.exportedAt || null
  };
}

/**
 * Returns which HSK 2-6 vocabulary packs are currently cached in Cache Storage.
 */
export async function getCachedOfflinePacks(cacheStorage = globalThis.caches) {
  const targets = HSK_LEVELS.filter((m) => m.level >= 2);
  if (!cacheStorage || typeof cacheStorage.open !== 'function') {
    return targets.map((m) => ({ level: m.level, code: m.code, cached: false }));
  }
  const cache = await cacheStorage.open(OFFLINE_DATA_CACHE);
  const results = [];
  for (const meta of targets) {
    const match = await cache.match(meta.vocabPath);
    results.push({
      level: meta.level,
      code: meta.code,
      vocabPath: meta.vocabPath,
      cached: Boolean(match)
    });
  }
  return results;
}

/**
 * Downloads and caches HSK 2-6 vocabulary JSON packs on demand for offline study.
 */
export async function downloadOfflineVocabPacks({
  levels = [2, 3, 4, 5, 6, 7],
  fetcher = globalThis.fetch,
  cacheStorage = globalThis.caches
} = {}) {
  if (!cacheStorage || typeof cacheStorage.open !== 'function') {
    throw new Error('เบราว์เซอร์นี้ไม่รองรับ Cache Storage สำหรับแพ็กออฟไลน์');
  }
  const cache = await cacheStorage.open(OFFLINE_DATA_CACHE);
  const selected = HSK_LEVELS.filter((m) => levels.includes(m.level));
  const downloaded = [];

  for (const meta of selected) {
    const res = await fetcher(meta.vocabPath);
    if (!res || !res.ok) {
      throw new Error(`ดาวน์โหลด ${meta.code} ไม่สำเร็จ`);
    }
    await cache.put(meta.vocabPath, res.clone ? res.clone() : res);
    downloaded.push(meta.code);
  }
  return downloaded;
}
