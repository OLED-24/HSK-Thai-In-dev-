/**
 * Phase 9 IndexedDB storage adapter + automatic one-time migration from localStorage.
 * Implements the exact same async { get, set, append, list } contract as Phase 0 storage.js.
 */

const DEFAULT_NAMESPACE = 'hsk_thai_v1';
const DEFAULT_DB_NAME = 'hsk_thai_db';
const DEFAULT_STORE_NAME = 'kv_store';
export const MIGRATION_MARKER_KEY = '__migrated_from_localstorage_v1__';

function assertKey(key) {
  if (typeof key !== 'string' || !key.trim()) {
    throw new TypeError('Storage key must be a non-empty string');
  }
}

function cloneJson(value) {
  if (value === undefined) return null;
  return JSON.parse(JSON.stringify(value));
}

function wrapRequest(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB request failed'));
  });
}

/**
 * Creates an IndexedDB-backed storage adapter matching { get, set, append, list }.
 * @param {object} [options]
 * @param {IDBFactory} [options.indexedDBRef]
 * @param {string} [options.dbName]
 * @param {string} [options.storeName]
 * @param {string} [options.namespace]
 */
export function createIndexedDbAdapter(options = {}) {
  const idb =
    options.indexedDBRef ||
    (typeof globalThis !== 'undefined' ? globalThis.indexedDB : null);

  if (!idb || typeof idb.open !== 'function') {
    throw new Error('IndexedDB is not available in this environment');
  }

  const dbName = options.dbName || DEFAULT_DB_NAME;
  const storeName = options.storeName || DEFAULT_STORE_NAME;
  const namespace = options.namespace || DEFAULT_NAMESPACE;
  const prefix = `${namespace}:`;

  let dbPromise = null;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = idb.open(dbName, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error || new Error('Failed to open IndexedDB'));
      };
    });
    return dbPromise;
  }

  function fullKey(key) {
    assertKey(key);
    return `${prefix}${key}`;
  }

  async function get(key, fallback = null) {
    const db = await openDb();
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const val = await wrapRequest(store.get(fullKey(key)));
    return val === undefined ? fallback : cloneJson(val);
  }

  async function set(key, value) {
    const db = await openDb();
    const clean = cloneJson(value);
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    await wrapRequest(store.put(clean, fullKey(key)));
    return clean;
  }

  async function append(key, item) {
    const db = await openDb();
    const fk = fullKey(key);
    const nextItem = cloneJson(item);

    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const getReq = store.get(fk);
      getReq.onerror = () => reject(getReq.error);
      getReq.onsuccess = () => {
        const current = getReq.result === undefined ? [] : getReq.result;
        if (!Array.isArray(current)) {
          reject(new Error(`Cannot append to non-array key "${key}"`));
          return;
        }
        const updated = [...current, nextItem];
        const putReq = store.put(updated, fk);
        putReq.onerror = () => reject(putReq.error);
        putReq.onsuccess = () => resolve(cloneJson(updated));
      };
    });
  }

  async function list(keyPrefix = '') {
    if (typeof keyPrefix !== 'string') {
      throw new TypeError('keyPrefix must be a string');
    }
    const db = await openDb();
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const allKeys = await wrapRequest(store.getAllKeys());
    const targetPrefix = `${prefix}${keyPrefix}`;
    return allKeys
      .map(String)
      .filter((k) => k.startsWith(targetPrefix))
      .map((k) => k.slice(prefix.length))
      .sort();
  }

  async function remove(key) {
    const db = await openDb();
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    await wrapRequest(store.delete(fullKey(key)));
  }

  return { get, set, append, list, remove, backend: 'indexeddb' };
}

/**
 * Migrates all namespaced keys from a Web Storage (`localStorage`) backing into a target adapter
 * once, without losing or overwriting newer data already written to the target adapter.
 */
export async function migrateFromLocalStorage({
  localBacking,
  targetAdapter,
  namespace = DEFAULT_NAMESPACE
}) {
  if (!localBacking || !targetAdapter) {
    return { migrated: false, migratedKeys: [] };
  }

  const alreadyMigrated = await targetAdapter.get(MIGRATION_MARKER_KEY, false);
  if (alreadyMigrated) {
    return { migrated: false, migratedKeys: [] };
  }

  const prefix = `${namespace}:`;
  const migratedKeys = [];

  for (let i = 0; i < localBacking.length; i += 1) {
    const rawKey = localBacking.key(i);
    if (!rawKey || !rawKey.startsWith(prefix)) continue;
    const shortKey = rawKey.slice(prefix.length);
    if (shortKey === '__probe__' || shortKey === MIGRATION_MARKER_KEY) continue;

    const rawVal = localBacking.getItem(rawKey);
    if (rawVal === null) continue;

    let parsed;
    try {
      parsed = JSON.parse(rawVal);
    } catch {
      continue;
    }

    const existing = await targetAdapter.get(shortKey, undefined);
    if (existing === undefined || existing === null) {
      await targetAdapter.set(shortKey, parsed);
      migratedKeys.push(shortKey);
    } else if (shortKey === 'logs.review' && Array.isArray(existing) && Array.isArray(parsed)) {
      const seen = new Set(existing.map((e) => e?.id));
      const merged = [...existing];
      for (const item of parsed) {
        if (item?.id && !seen.has(item.id)) {
          seen.add(item.id);
          merged.push(item);
        }
      }
      await targetAdapter.set(shortKey, merged);
      migratedKeys.push(shortKey);
    }
  }

  await targetAdapter.set(MIGRATION_MARKER_KEY, {
    completedAt: Date.now(),
    count: migratedKeys.length
  });

  return { migrated: true, migratedKeys };
}

/**
 * Wraps a target async adapter so `migrateFromLocalStorage` runs automatically before
 * any `get`/`set`/`append`/`list` call resolves.
 */
export function createMigratingAdapter({ targetAdapter, localBacking, namespace = DEFAULT_NAMESPACE }) {
  let readyPromise = null;

  function ensureReady() {
    if (!readyPromise) {
      readyPromise = migrateFromLocalStorage({
        localBacking,
        targetAdapter,
        namespace
      }).catch(() => ({ migrated: false, migratedKeys: [] }));
    }
    return readyPromise;
  }

  return {
    backend: targetAdapter.backend || 'indexeddb',
    async get(key, fallback = null) {
      await ensureReady();
      return targetAdapter.get(key, fallback);
    },
    async set(key, value) {
      await ensureReady();
      return targetAdapter.set(key, value);
    },
    async append(key, item) {
      await ensureReady();
      return targetAdapter.append(key, item);
    },
    async list(keyPrefix = '') {
      await ensureReady();
      return targetAdapter.list(keyPrefix);
    },
    async remove(key) {
      await ensureReady();
      if (typeof targetAdapter.remove === 'function') {
        return targetAdapter.remove(key);
      }
      return targetAdapter.set(key, null);
    }
  };
}
