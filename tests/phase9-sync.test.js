import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { Rating, createCard, review } from '../src/core/scheduler.js';
import { createReviewStore } from '../src/core/review-log.js';
import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';
import {
  createIndexedDbAdapter,
  createMigratingAdapter
} from '../src/core/idb-storage.js';
import {
  validatePublicSupabaseConfig,
  createCloudSyncService
} from '../src/core/cloud-sync.js';

function createFakeIndexedDB() {
  const dbs = new Map();
  return {
    open(name) {
      const req = { result: null, onupgradeneeded: null, onsuccess: null, onerror: null };
      queueMicrotask(() => {
        let storeMap = dbs.get(name);
        const isNew = !storeMap;
        if (!storeMap) {
          storeMap = new Map();
          dbs.set(name, storeMap);
        }
        const db = {
          objectStoreNames: {
            contains: (s) => storeMap.has(s)
          },
          createObjectStore: (s) => {
            storeMap.set(s, new Map());
          },
          transaction: (s) => ({
            objectStore: () => {
              const table = storeMap.get(s);
              return {
                get(k) {
                  const r = { result: table.get(k), onsuccess: null, onerror: null };
                  queueMicrotask(() => r.onsuccess && r.onsuccess());
                  return r;
                },
                put(v, k) {
                  table.set(k, v);
                  const r = { result: k, onsuccess: null, onerror: null };
                  queueMicrotask(() => r.onsuccess && r.onsuccess());
                  return r;
                },
                getAllKeys() {
                  const r = { result: [...table.keys()], onsuccess: null, onerror: null };
                  queueMicrotask(() => r.onsuccess && r.onsuccess());
                  return r;
                }
              };
            }
          })
        };
        req.result = db;
        if (isNew && req.onupgradeneeded) req.onupgradeneeded();
        if (req.onsuccess) req.onsuccess();
      });
      return req;
    }
  };
}

test('idb-storage: migrates localStorage keys once into IndexedDB behind identical interface', async () => {
  const localMap = new Map([
    ['hsk_thai_v1:settings.theme', JSON.stringify('light')],
    ['hsk_thai_v1:logs.review', JSON.stringify([{ id: 'rev_legacy_1', cardId: 'hsk1-001', rating: 3, timestamp: 100 }])]
  ]);
  const fakeLocal = {
    get length() { return localMap.size; },
    key: (i) => [...localMap.keys()][i] ?? null,
    getItem: (k) => (localMap.has(k) ? localMap.get(k) : null)
  };

  const idb = createIndexedDbAdapter({
    indexedDBRef: createFakeIndexedDB(),
    namespace: 'hsk_thai_v1'
  });
  const migrating = createStorage(
    createMigratingAdapter({
      targetAdapter: idb,
      localBacking: fakeLocal,
      namespace: 'hsk_thai_v1'
    })
  );

  assert.equal(migrating.backend, 'indexeddb');
  assert.equal(await migrating.get('settings.theme'), 'light');

  await migrating.append('logs.review', { id: 'rev_idb_2', cardId: 'hsk1-002', rating: 4, timestamp: 200 });
  const logs = await migrating.get('logs.review');
  assert.equal(logs.length, 2);

  const keys = await migrating.list('logs.');
  assert.deepEqual(keys, ['logs.review']);
});

test('cloud-sync: reviews made offline on two devices appear on both after union sync without overwrite', async () => {
  let cloudRow = null;
  const mockTransport = {
    signUp: async (_cfg, email) => ({ accessToken: 'tok_public_jwt', email, userId: 'u_123' }),
    signIn: async (_cfg, email) => ({ accessToken: 'tok_public_jwt', email, userId: 'u_123' }),
    pullSnapshot: async () => (cloudRow ? JSON.parse(JSON.stringify(cloudRow)) : null),
    pushSnapshot: async (_cfg, _session, snapshot) => {
      cloudRow = JSON.parse(JSON.stringify(snapshot));
      return true;
    }
  };

  const storeA = createStorage(createMemoryStorageAdapter('dev_a'));
  const storeB = createStorage(createMemoryStorageAdapter('dev_b'));
  let onlineA = false;
  let onlineB = false;
  const T0 = Date.UTC(2026, 11, 1, 12, 0, 0);

  const syncA = createCloudSyncService({ storage: storeA, transport: mockTransport, isOnline: () => onlineA });
  const syncB = createCloudSyncService({ storage: storeB, transport: mockTransport, isOnline: () => onlineB });

  await syncA.saveConfig('https://demo.supabase.co', 'eyJhbGciOiJIUzI1NiJ9.anon_public');
  await syncB.saveConfig('https://demo.supabase.co', 'eyJhbGciOiJIUzI1NiJ9.anon_public');
  await storeA.set('sync.authSession', { accessToken: 'tok', email: 'a@b.com', userId: 'u_123' });
  await storeB.set('sync.authSession', { accessToken: 'tok', email: 'a@b.com', userId: 'u_123' });

  // While offline, syncNow returns clear Thai offline status
  const offRes = await syncA.syncNow();
  assert.equal(offRes.state, 'offline');
  assert.ok(offRes.messageThai.includes('ออฟไลน์'));

  // Device A reviews hsk1-001 (Good) and hsk1-002 (Easy) offline
  const revStoreA = createReviewStore(storeA);
  const c1A = createCard('hsk1-001', T0);
  const c2A = createCard('hsk1-002', T0);
  await revStoreA.recordReview(review(c1A, Rating.Good, T0 + 1000));
  await revStoreA.recordReview(review(c2A, Rating.Easy, T0 + 2000));

  // Device B independently reviews hsk1-003 (Hard) AND hsk1-001 (Good) offline
  const revStoreB = createReviewStore(storeB);
  const c3B = createCard('hsk1-003', T0);
  const c1B = createCard('hsk1-001', T0);
  await revStoreB.recordReview(review(c3B, Rating.Hard, T0 + 3000));
  await revStoreB.recordReview(review(c1B, Rating.Good, T0 + 650_000));

  // Bring both devices online and sync: A pushes -> B merges & pushes -> A pulls merged
  onlineA = true;
  onlineB = true;

  const resA1 = await syncA.syncNow();
  assert.equal(resA1.state, 'synced');

  const resB1 = await syncB.syncNow();
  assert.equal(resB1.state, 'conflict_merged');
  assert.ok(resB1.messageThai.includes('รวมประวัติ'));

  const resA2 = await syncA.syncNow();
  assert.equal(resA2.state, 'synced');

  const finalLogsA = await revStoreA.getReviewLogs();
  const finalLogsB = await revStoreB.getReviewLogs();
  assert.equal(finalLogsA.length, 4);
  assert.deepEqual(finalLogsA, finalLogsB);

  const finalCardsA = await revStoreA.getCardsMap();
  const finalCardsB = await revStoreB.getCardsMap();
  assert.deepEqual(finalCardsA, finalCardsB);
  assert.equal(finalCardsA['hsk1-001'].reps, 2);
});

test('cloud-sync & sw: blocks secret keys, handles sync failures cleanly, and verifies all precache files exist', async () => {
  assert.throws(
    () => validatePublicSupabaseConfig('https://demo.supabase.co', 'service_role_secret_123'),
    /ห้ามใช้ Secret Key/
  );

  // Sync failure preserves local data and returns clear Thai error message
  const store = createStorage(createMemoryStorageAdapter('fail_test'));
  await store.append('logs.review', { id: 'r1', cardId: 'hsk1-001', rating: 3, timestamp: 1000, stateBefore: {}, stateAfter: {} });
  const failingTransport = {
    pullSnapshot: async () => { throw new Error('Network timeout'); }
  };
  const sync = createCloudSyncService({ storage: store, transport: failingTransport, isOnline: () => true });
  await sync.saveConfig('https://demo.supabase.co', 'anon_public_token');
  await store.set('sync.authSession', { accessToken: 'tok', email: 'a@b.com', userId: 'u_1' });

  const errRes = await sync.syncNow();
  assert.equal(errRes.state, 'error');
  assert.ok(errRes.messageThai.includes('ซิงก์ไม่สำเร็จ'));
  assert.equal((await store.get('logs.review')).length, 1);

  // Verify every URL in sw.js PRECACHE_URLS exists on disk so cache.addAll never 404s
  const swText = await readFile(resolve(process.cwd(), 'sw.js'), 'utf8');
  const match = swText.match(/const PRECACHE_URLS = \[([\s\S]*?)\];/);
  assert.ok(match, 'PRECACHE_URLS array must exist in sw.js');
  const urls = [...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.ok(urls.length >= 30);

  for (const rel of urls) {
    if (rel === './') continue;
    const diskPath = resolve(process.cwd(), rel.replace(/^\.\//, ''));
    await access(diskPath);
  }
});
