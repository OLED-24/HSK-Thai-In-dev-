import test from 'node:test';
import assert from 'node:assert/strict';

import * as themeMod from '../src/core/theme.js';
import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';
import { MAIN_NAV_ITEMS } from '../src/ui/components/bottom-nav.js';
import { PLANNED_SPECS } from '../src/screens/routes.js';
import { ICON_PATHS } from '../src/ui/components/icons.js';
import { MAX_SPLASH_MS, SPLASH_SEEN_KEY, mountSplashOverlay } from '../src/ui/components/hanflow-brand.js';

test('phase3 nav & routes: 5 primary tabs, coach top-level navGroup, speak/tones unified, no dead dev strings', () => {
  assert.deepEqual(
    MAIN_NAV_ITEMS.map((i) => i.path),
    ['/home', '/study', '/coach', '/speak', '/reader']
  );

  const coachSpec = PLANNED_SPECS.find((s) => s.path === '/coach');
  assert.equal(coachSpec.navGroup, '/coach');

  const speakSpec = PLANNED_SPECS.find((s) => s.path === '/speak');
  const tonesSpec = PLANNED_SPECS.find((s) => s.path === '/tones');
  assert.equal(speakSpec.navGroup, '/speak');
  assert.equal(tonesSpec.navGroup, '/speak');
  assert.equal(tonesSpec.redirectTo, '/speak');

  const serialized = JSON.stringify(PLANNED_SPECS);
  assert.equal(serialized.includes('โครงหน้าจอ'), false);
  assert.equal(serialized.includes('เฟส'), false);

  assert.ok(Object.keys(ICON_PATHS).length >= 20);
});

test('phase3 theme & splash: presets/bg removed and splash runs once per install (<=800ms)', async () => {
  assert.equal('THEME_PRESETS' in themeMod, false);
  assert.equal('BG_STYLES' in themeMod, false);
  assert.ok(MAX_SPLASH_MS <= 800);

  const store = createStorage(createMemoryStorageAdapter('phase3_splash'));
  const prevDoc = globalThis.document;
  const appended = [];
  const fakeEl = () => ({
    className: '',
    dataset: {},
    style: { setProperty() {} },
    classList: { add() {}, remove() {} },
    setAttribute() {},
    appendChild() {},
    append() {},
    addEventListener() {},
    remove() {}
  });
  globalThis.document = {
    createElement: fakeEl,
    createElementNS: fakeEl,
    body: { appendChild: (el) => appended.push(el) }
  };

  try {
    const first = await mountSplashOverlay({ storage: store, durationMs: 2400 });
    assert.ok(first, 'First install launch should show splash');
    assert.equal(appended.length, 1);
    assert.equal(await store.get(SPLASH_SEEN_KEY), true);
    first.dismiss();

    const second = await mountSplashOverlay({ storage: store });
    assert.equal(second, null, 'Returning user must skip splash');
    assert.equal(appended.length, 1);
  } finally {
    globalThis.document = prevDoc;
  }
});
