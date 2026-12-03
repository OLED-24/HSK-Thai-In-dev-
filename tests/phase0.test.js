import test from 'node:test';
import assert from 'node:assert/strict';

import { createEventBus } from '../src/core/events.js';
import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';
import { normalizeHash, createRouter } from '../src/core/router.js';
import { createThemeController } from '../src/core/theme.js';
import { initMotion, MOTION_TOKENS, REDUCED_MOTION_TOKENS } from '../src/ui/motion.js';

test('events: on, off, once, emit, and safe unsubscribe inside handler', () => {
  const bus = createEventBus();
  const received = [];

  const unsubA = bus.on('ping', (val) => {
    received.push(`A:${val}`);
    unsubA();
  });
  bus.on('ping', (val) => received.push(`B:${val}`));
  bus.once('ping', (val) => received.push(`ONCE:${val}`));

  bus.emit('ping', 1);
  bus.emit('ping', 2);

  assert.deepEqual(received, ['A:1', 'B:1', 'ONCE:1', 'B:2']);
});

test('storage: get, set, append, and list isolate namespaces and preserve types', async () => {
  const storageA = createStorage(createMemoryStorageAdapter('ns_a'));
  const storageB = createStorage(createMemoryStorageAdapter('ns_b'));

  assert.equal(await storageA.get('missing', 'fallback'), 'fallback');

  await storageA.set('settings.theme', 'light');
  assert.equal(await storageA.get('settings.theme'), 'light');
  assert.equal(await storageB.get('settings.theme'), null);

  await storageA.append('logs.review', { id: 'r1', rating: 3 });
  await storageA.append('logs.review', { id: 'r2', rating: 4 });

  const logs = await storageA.get('logs.review');
  assert.equal(logs.length, 2);
  assert.deepEqual(logs[0], { id: 'r1', rating: 3 });

  const listed = await storageA.list('logs.');
  assert.deepEqual(listed, ['logs.review']);

  await assert.rejects(
    () => storageA.append('settings.theme', { bad: true }),
    /Cannot append to non-array/
  );
});

test('router: normalizeHash and hash navigation without reload', () => {
  assert.equal(normalizeHash(''), '/home');
  assert.equal(normalizeHash('#'), '/home');
  assert.equal(normalizeHash('#/study/'), '/study');
  assert.equal(normalizeHash('#tones?drill=1'), '/tones');

  const listeners = new Map();
  const mockWin = {
    location: { hash: '' },
    document: { title: '' },
    history: {
      replaceState(_s, _t, url) {
        mockWin.location.hash = url;
      }
    },
    addEventListener(type, fn) {
      listeners.set(type, fn);
    },
    removeEventListener(type) {
      listeners.delete(type);
    }
  };

  let mounted = null;
  const outlet = {
    replaceChildren() {
      mounted = null;
    },
    appendChild(node) {
      mounted = node;
    }
  };

  const bus = createEventBus();
  const routeEvents = [];
  bus.on('route:change', (e) => routeEvents.push(e.path));

  const router = createRouter({
    outlet,
    win: mockWin,
    eventBus: bus,
    defaultPath: '/home',
    routes: {
      '/home': { title: 'หน้าแรก', render: () => ({ tag: 'home-screen' }) },
      '/study': { title: 'ทบทวน', render: () => ({ tag: 'study-screen' }) }
    }
  });

  router.start();
  assert.equal(router.getCurrentPath(), '/home');
  assert.deepEqual(mounted, { tag: 'home-screen' });

  mockWin.location.hash = '#/study';
  listeners.get('hashchange')();
  assert.equal(router.getCurrentPath(), '/study');
  assert.deepEqual(mounted, { tag: 'study-screen' });

  // Unknown route falls back to /home
  mockWin.location.hash = '#/unknown';
  listeners.get('hashchange')();
  assert.equal(router.getCurrentPath(), '/home');
  assert.equal(mockWin.location.hash, '#/home');
  assert.deepEqual(routeEvents, ['/home', '/study', '/home']);

  router.stop();
});

test('router: guard forces first-time users onto /home until unlocked', () => {
  const listeners = new Map();
  const mockWin = {
    location: { hash: '#/study' },
    document: { title: '' },
    history: {
      replaceState(_s, _t, url) {
        mockWin.location.hash = url;
      }
    },
    addEventListener(type, fn) {
      listeners.set(type, fn);
    },
    removeEventListener(type) {
      listeners.delete(type);
    }
  };

  const outlet = {
    replaceChildren() {},
    appendChild() {}
  };

  let locked = true;
  const router = createRouter({
    outlet,
    win: mockWin,
    defaultPath: '/home',
    guard: (requestedPath) => (locked && requestedPath !== '/home' ? '/home' : null),
    routes: {
      '/home': { title: 'หน้าแรก', render: () => ({ tag: 'home-screen' }) },
      '/study': { title: 'ทบทวน', render: () => ({ tag: 'study-screen' }) },
      '/settings': { title: 'ตั้งค่า', render: () => ({ tag: 'settings-screen' }) }
    }
  });

  router.start();
  assert.equal(router.getCurrentPath(), '/home');
  assert.equal(mockWin.location.hash, '#/home');

  mockWin.location.hash = '#/settings';
  listeners.get('hashchange')();
  assert.equal(router.getCurrentPath(), '/home');
  assert.equal(mockWin.location.hash, '#/home');

  // Once onboarding completes, other routes become accessible
  locked = false;
  mockWin.location.hash = '#/study';
  listeners.get('hashchange')();
  assert.equal(router.getCurrentPath(), '/study');

  router.stop();
});

test('theme: defaults to dark and persists toggled theme across reload', async () => {
  const store = createStorage(createMemoryStorageAdapter('theme_test'));
  const attrs = new Map();
  const mockRoot = {
    setAttribute(k, v) {
      attrs.set(k, v);
    }
  };

  const firstSession = createThemeController({ storage: store, root: mockRoot });
  assert.equal(await firstSession.init(), 'dark');
  assert.equal(attrs.get('data-theme'), 'dark');

  await firstSession.toggle();
  assert.equal(firstSession.getTheme(), 'light');
  assert.equal(attrs.get('data-theme'), 'light');

  // Simulate reload with fresh controller reading same storage
  const secondSession = createThemeController({ storage: store, root: mockRoot });
  assert.equal(await secondSession.init(), 'light');
  assert.equal(attrs.get('data-theme'), 'light');
});

test('motion: exposes CSS variables and disables large motion when reduced-motion is set', () => {
  const vars = new Map();
  const attrs = new Map();
  const mockRoot = {
    setAttribute(k, v) {
      attrs.set(k, v);
    },
    style: {
      setProperty(k, v) {
        vars.set(k, v);
      }
    }
  };

  let reduced = false;
  let changeHandler = null;
  const mockWin = {
    matchMedia() {
      return {
        get matches() {
          return reduced;
        },
        addEventListener(_ev, fn) {
          changeHandler = fn;
        },
        removeEventListener() {
          changeHandler = null;
        }
      };
    }
  };

  const motion = initMotion({ root: mockRoot, win: mockWin });
  assert.equal(motion.canAnimateLargeMotion(), true);
  assert.equal(vars.get('--duration-normal'), MOTION_TOKENS.durationNormal);
  assert.equal(attrs.get('data-reduced-motion'), 'false');

  reduced = true;
  changeHandler({ matches: true });
  assert.equal(motion.canAnimateLargeMotion(), false);
  assert.equal(vars.get('--duration-normal'), REDUCED_MOTION_TOKENS.durationNormal);
  assert.equal(vars.get('--ease-spring'), 'linear');
  assert.equal(attrs.get('data-reduced-motion'), 'true');

  motion.destroy();
});
