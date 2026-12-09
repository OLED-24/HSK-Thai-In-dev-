import test from 'node:test';
import assert from 'node:assert/strict';

import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';
import { createSfxController, DEFAULT_SFX_ENABLED } from '../src/core/sfx.js';
import { animateScreenEnter } from '../src/ui/motion.js';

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
