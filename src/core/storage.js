/**
 * Storage interface and adapters.
 * Exposes async methods (get, set, append, list) so swapping localStorage
 * for IndexedDB in Phase 9 requires zero changes to callers.
 */

import {
  createIndexedDbAdapter,
  createMigratingAdapter
} from './idb-storage.js';

const DEFAULT_NAMESPACE = 'hsk_thai_v1';

function assertKey(key) {
  if (typeof key !== 'string' || !key.trim()) {
    throw new TypeError('Storage key must be a non-empty string');
  }
}

function cloneValue(value) {
  if (value === undefined) return null;
  return JSON.parse(JSON.stringify(value));
}

/**
 * Creates a storage adapter backed by a Web Storage object (e.g. window.localStorage).
 * @param {object} [options]
 * @param {Storage} [options.backing]
 * @param {string} [options.namespace]
 */
export function createLocalStorageAdapter(options = {}) {
  const namespace = options.namespace || DEFAULT_NAMESPACE;
  const backing = options.backing || (typeof globalThis !== 'undefined' ? globalThis.localStorage : null);

  if (!backing) {
    throw new Error('localStorage is not available in this environment');
  }

  const prefix = `${namespace}:`;

  function fullKey(key) {
    assertKey(key);
    return `${prefix}${key}`;
  }

  async function get(key, fallback = null) {
    const raw = backing.getItem(fullKey(key));
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  async function set(key, value) {
    const serialized = JSON.stringify(value === undefined ? null : value);
    backing.setItem(fullKey(key), serialized);
    return JSON.parse(serialized);
  }

  async function append(key, item) {
    const current = await get(key, []);
    if (!Array.isArray(current)) {
      throw new Error(`Cannot append to non-array key "${key}"`);
    }
    const nextItem = cloneValue(item);
    current.push(nextItem);
    await set(key, current);
    return current;
  }

  async function list(keyPrefix = '') {
    if (typeof keyPrefix !== 'string') {
      throw new TypeError('keyPrefix must be a string');
    }
    const targetPrefix = `${prefix}${keyPrefix}`;
    const keys = [];
    for (let i = 0; i < backing.length; i += 1) {
      const k = backing.key(i);
      if (k && k.startsWith(targetPrefix)) {
        keys.push(k.slice(prefix.length));
      }
    }
    keys.sort();
    return keys;
  }

  async function remove(key) {
    if (typeof backing.removeItem === 'function') {
      backing.removeItem(fullKey(key));
    } else {
      await set(key, null);
    }
  }

  return { get, set, append, list, remove };
}

/**
 * In-memory storage adapter matching the exact same interface (used for tests or fallback).
 * @param {string} [namespace]
 */
export function createMemoryStorageAdapter(namespace = DEFAULT_NAMESPACE) {
  const map = new Map();
  const backing = {
    get length() {
      return map.size;
    },
    key(index) {
      return [...map.keys()][index] ?? null;
    },
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(String(k), String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
    clear() {
      map.clear();
    }
  };
  return createLocalStorageAdapter({ backing, namespace });
}

/**
 * Validates and wraps an adapter behind the canonical storage interface.
 * @param {{ get: Function, set: Function, append: Function, list: Function }} adapter
 */
export function createStorage(adapter) {
  const required = ['get', 'set', 'append', 'list'];
  for (const method of required) {
    if (!adapter || typeof adapter[method] !== 'function') {
      throw new TypeError(`Storage adapter is missing required method "${method}"`);
    }
  }
  return {
    backend: adapter.backend || 'localstorage',
    get: (key, fallback = null) => adapter.get(key, fallback),
    set: (key, value) => adapter.set(key, value),
    append: (key, item) => adapter.append(key, item),
    list: (keyPrefix = '') => adapter.list(keyPrefix),
    remove: (key) => (typeof adapter.remove === 'function' ? adapter.remove(key) : adapter.set(key, null))
  };
}

function createDefaultAdapter() {
  let localBacking = null;
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      const probeKey = `${DEFAULT_NAMESPACE}:__probe__`;
      globalThis.localStorage.setItem(probeKey, '1');
      globalThis.localStorage.removeItem(probeKey);
      localBacking = globalThis.localStorage;
    }
  } catch {
    localBacking = null;
  }

  try {
    if (typeof globalThis !== 'undefined' && globalThis.indexedDB) {
      const idbAdapter = createIndexedDbAdapter({ namespace: DEFAULT_NAMESPACE });
      return createMigratingAdapter({
        targetAdapter: idbAdapter,
        localBacking,
        namespace: DEFAULT_NAMESPACE
      });
    }
  } catch {
    // Fall back to localStorage or memory when IndexedDB is unavailable.
  }

  if (localBacking) {
    return createLocalStorageAdapter({ backing: localBacking, namespace: DEFAULT_NAMESPACE });
  }
  return createMemoryStorageAdapter();
}

export const storage = createStorage(createDefaultAdapter());
