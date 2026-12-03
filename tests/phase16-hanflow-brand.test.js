import test from 'node:test';
import assert from 'node:assert/strict';

import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';
import {
  createThemeController,
  VALID_THEMES,
  resolveEffectiveTheme
} from '../src/core/theme.js';
import {
  HSK_WATER_THEMES,
  ENSO_GLYPHS,
  getHskWaterTheme
} from '../src/ui/components/hanflow-brand.js';

test('HanFlow theme: supports system, dark, and light modes with dark-first fallback', async () => {
  assert.deepEqual(VALID_THEMES, ['dark', 'light', 'system']);

  const store = createStorage(createMemoryStorageAdapter('hanflow_theme_test'));
  const attrs = new Map();
  const mockRoot = {
    setAttribute(k, v) {
      attrs.set(k, v);
    }
  };

  // System preference when OS prefers light
  const mockWinLight = {
    matchMedia: () => ({
      matches: true,
      addEventListener() {},
      removeEventListener() {}
    })
  };
  assert.equal(resolveEffectiveTheme('system', mockWinLight), 'light');
  assert.equal(resolveEffectiveTheme('system', null), 'dark');

  const ctrl = createThemeController({ storage: store, root: mockRoot, win: mockWinLight });
  assert.equal(await ctrl.init(), 'light');
  assert.equal(ctrl.getThemePreference(), 'system');
  assert.equal(attrs.get('data-theme'), 'light');
  assert.equal(attrs.get('data-theme-pref'), 'system');

  await ctrl.setTheme('dark');
  assert.equal(ctrl.getTheme(), 'dark');
  assert.equal(ctrl.getThemePreference(), 'dark');
  assert.equal(attrs.get('data-theme'), 'dark');
});

test('HanFlow HSK 0-9 water theme tokens and Enso glyphs match handoff spec', () => {
  assert.equal(HSK_WATER_THEMES.length, 10);
  assert.equal(getHskWaterTheme(0).hex, '#A5F3FC');
  assert.equal(getHskWaterTheme(0).nameThai, 'ต้นน้ำ');
  assert.equal(getHskWaterTheme(1).hex, '#67E8F9');
  assert.equal(getHskWaterTheme(1).nameThai, 'หยดน้ำ');
  assert.equal(getHskWaterTheme(5).hex, '#A78BFA');
  assert.equal(getHskWaterTheme(5).nameThai, 'ทะเล');
  assert.equal(getHskWaterTheme(9).hex, '#FB7185');
  assert.equal(getHskWaterTheme(9).nameThai, 'ห้วงน้ำลึก');
  assert.deepEqual(ENSO_GLYPHS, ['你', '好', '学', '汉', '流']);
});
