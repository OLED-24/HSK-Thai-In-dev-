import test from 'node:test';
import assert from 'node:assert/strict';

import { createEventBus } from '../src/core/events.js';
import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';
import {
  createThemeController,
  THEME_PRESETS,
  BG_STYLES,
  DEFAULT_PRESET,
  DEFAULT_BG_STYLE
} from '../src/core/theme.js';
import { createSfxController, DEFAULT_SFX_ENABLED } from '../src/core/sfx.js';
import { animateScreenEnter } from '../src/ui/motion.js';

test('theme presets & background styles: persist and sanitize invalid values', async () => {
  const store = createStorage(createMemoryStorageAdapter('theme_preset_test'));
  const bus = createEventBus();
  const attrs = new Map();
  const eventsSeen = [];
  bus.on('theme:change', (payload) => eventsSeen.push(payload));

  const mockRoot = {
    setAttribute(k, v) {
      attrs.set(k, v);
    }
  };

  const ctrl = createThemeController({ storage: store, eventBus: bus, root: mockRoot });
  await ctrl.init();
  assert.equal(ctrl.getPreset(), DEFAULT_PRESET);
  assert.equal(ctrl.getBgStyle(), DEFAULT_BG_STYLE);
  assert.equal(attrs.get('data-theme-preset'), 'jade');
  assert.equal(attrs.get('data-bg-style'), 'solid');

  await ctrl.setPreset('orchid');
  await ctrl.setBgStyle('hanzi-grid');
  assert.equal(attrs.get('data-theme-preset'), 'orchid');
  assert.equal(attrs.get('data-bg-style'), 'hanzi-grid');

  // Invalid values fall back safely
  await ctrl.setPreset('non-existent');
  await ctrl.setBgStyle('bad-style');
  assert.equal(ctrl.getPreset(), DEFAULT_PRESET);
  assert.equal(ctrl.getBgStyle(), DEFAULT_BG_STYLE);

  // Restore valid values and verify reload persistence
  await ctrl.setPreset('lotus');
  await ctrl.setBgStyle('lantern-glow');
  const reloaded = createThemeController({ storage: store, root: mockRoot });
  await reloaded.init();
  assert.equal(reloaded.getPreset(), 'lotus');
  assert.equal(reloaded.getBgStyle(), 'lantern-glow');
  assert.equal(THEME_PRESETS.length, 5);
  assert.equal(BG_STYLES.length, 5);
  assert.ok(eventsSeen.length >= 4);
});

test('sfx controller: synthesizes click/success/celebrate and persists toggle', async () => {
  const store = createStorage(createMemoryStorageAdapter('sfx_test'));
  const startedOscillators = [];

  const mockAudioCtx = {
    currentTime: 0,
    state: 'running',
    destination: {},
    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: {
          setValueAtTime() {},
          exponentialRampToValueAtTime() {}
        },
        connect() {},
        start(t) {
          startedOscillators.push(t);
        },
        stop() {}
      };
      return osc;
    },
    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          linearRampToValueAtTime() {},
          exponentialRampToValueAtTime() {}
        },
        connect() {}
      };
    }
  };

  const sfx = createSfxController({
    storage: store,
    createAudioContext: () => mockAudioCtx
  });

  assert.equal(await sfx.init(), DEFAULT_SFX_ENABLED);
  assert.equal(sfx.play('click'), true);
  assert.equal(startedOscillators.length, 1);

  assert.equal(sfx.play('celebrate'), true);
  assert.equal(startedOscillators.length, 5);

  await sfx.setEnabled(false);
  assert.equal(sfx.isEnabled(), false);
  assert.equal(sfx.play('click'), false);
  assert.equal(startedOscillators.length, 5);

  // Persist across reload
  const reloaded = createSfxController({
    storage: store,
    createAudioContext: () => mockAudioCtx
  });
  assert.equal(await reloaded.init(), false);
});

test('motion: animateScreenEnter adds entrance class and cleans up on animationend', () => {
  const classes = new Set();
  let endListener = null;
  const mockEl = {
    classList: {
      add(c) {
        classes.add(c);
      },
      remove(c) {
        classes.delete(c);
      }
    },
    addEventListener(ev, fn) {
      if (ev === 'animationend') endListener = fn;
    }
  };

  animateScreenEnter(mockEl);
  assert.equal(classes.has('screen-enter-anim'), true);
  assert.equal(typeof endListener, 'function');
  endListener();
  assert.equal(classes.has('screen-enter-anim'), false);
});
