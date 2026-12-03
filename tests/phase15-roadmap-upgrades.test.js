import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';
import { createDeckService, countDueCards } from '../src/core/deck.js';
import { setSelectedHskLevel } from '../src/core/curriculum.js';
import {
  exportProgressSnapshot,
  importProgressSnapshot,
  downloadOfflineVocabPacks,
  getCachedOfflinePacks
} from '../src/core/backup.js';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');

test('phase15 multi-level deck: switches between HSK 1 and HSK 2 cohorts cleanly', async () => {
  const storage = createStorage(createMemoryStorageAdapter('p15_deck'));
  const hsk1 = JSON.parse(await fs.readFile(path.join(ROOT_DIR, 'data/hsk1.json'), 'utf8'));
  const hsk2 = JSON.parse(await fs.readFile(path.join(ROOT_DIR, 'data/hsk2.json'), 'utf8'));

  const now = 1700000000000;
  let activeWords = hsk1;
  const deck = createDeckService({
    storage,
    loadWords: async () => activeWords,
    clock: () => now,
    sessionLimit: 5
  });

  await setSelectedHskLevel(storage, 1);
  const s1 = await deck.loadSession(5);
  assert.equal(s1.queue.length, 5);
  assert.equal(s1.queue[0].word.hsk3Level, 1);

  // Switch to HSK 2: should seed HSK 2 starter cohort instead of returning empty queue
  await setSelectedHskLevel(storage, 2);
  activeWords = hsk2;
  const s2 = await deck.loadSession(5);
  assert.equal(s2.queue.length, 5);
  assert.equal(s2.queue[0].word.hsk3Level, 2);

  const dueCount = await countDueCards(storage, now);
  assert.equal(dueCount, 10);
});

test('phase15 backup: exports and imports JSON snapshot while union-merging review.log', async () => {
  const storageA = createStorage(createMemoryStorageAdapter('p15_bak_a'));
  const storageB = createStorage(createMemoryStorageAdapter('p15_bak_b'));

  await storageA.set('curriculum.selectedLevel', 3);
  await storageA.set('review.log', [
    { id: 'rev-1', cardId: 'hsk1-001', rating: 3, reviewedAt: 1000 },
    { id: 'rev-2', cardId: 'hsk1-002', rating: 4, reviewedAt: 2000 }
  ]);

  const snap = await exportProgressSnapshot(storageA);
  assert.equal(snap.app, 'hsk-thai');
  assert.equal(snap.data['curriculum.selectedLevel'], 3);

  await storageB.set('review.log', [
    { id: 'rev-2', cardId: 'hsk1-002', rating: 4, reviewedAt: 2000 },
    { id: 'rev-3', cardId: 'hsk1-003', rating: 3, reviewedAt: 3000 }
  ]);

  const res = await importProgressSnapshot(storageB, JSON.stringify(snap));
  assert.equal(res.restoredKeys, 2);
  assert.equal(await storageB.get('curriculum.selectedLevel'), 3);

  const mergedLogs = await storageB.get('review.log', []);
  assert.equal(mergedLogs.length, 3);
  assert.deepEqual(
    mergedLogs.map((e) => e.id),
    ['rev-1', 'rev-2', 'rev-3']
  );

  await assert.rejects(
    () => importProgressSnapshot(storageB, '{"wrong":true}'),
    /รูปแบบไฟล์สำรองข้อมูลไม่ตรง/
  );
});

test('phase15 offline packs & PNG icons: caches HSK 2-6 packs and verifies PNG PWA icons exist', async () => {
  const store = new Map();
  const mockCaches = {
    async open() {
      return {
        async match(key) {
          return store.get(key) || null;
        },
        async put(key, val) {
          store.set(key, val);
        }
      };
    }
  };

  const mockFetch = async (url) => ({
    ok: true,
    url,
    clone() {
      return { ok: true, url };
    }
  });

  const downloaded = await downloadOfflineVocabPacks({
    levels: [2, 3, 4, 5, 6, 7],
    fetcher: mockFetch,
    cacheStorage: mockCaches
  });
  assert.deepEqual(downloaded, ['HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'HSK 7-9']);

  const status = await getCachedOfflinePacks(mockCaches);
  assert.equal(status.length, 6);
  assert.equal(status.every((p) => p.cached), true);

  for (const iconFile of ['icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png']) {
    const stat = await fs.stat(path.join(ROOT_DIR, iconFile));
    assert.ok(stat.size > 1000, `${iconFile} should be a valid non-empty PNG`);
  }
});
