import test from 'node:test';
import assert from 'node:assert/strict';

import { createRouter } from '../src/core/router.js';
import { storage } from '../src/core/storage.js';
import { getCoachUsage, listVoiceRecordings, setVoiceConsent } from '../src/core/coach.js';
import { getCloudConfig } from '../src/core/cloud-config.js';
import { MAIN_NAV_ITEMS } from '../src/ui/components/bottom-nav.js';
import { PLANNED_SPECS } from '../src/screens/routes.js';
import { createCoachScreen } from '../src/screens/coach-screen.js';
import { createReaderScreen } from '../src/screens/reader-screen.js';

function createFakeDom() {
  class FakeElement {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.children = [];
      this.dataset = {};
      this.attributes = new Map();
      this.listeners = new Map();
      this.className = '';
      this.textContent = '';
      this.type = '';
      this.value = '';
      this.checked = false;
      this.disabled = false;
      this.hidden = false;
      this.lang = '';
      this.style = { setProperty() {} };
      this.classList = { add() {}, remove() {}, contains: () => false };
    }
    appendChild(child) {
      this.children.push(child);
      return child;
    }
    append(...nodes) {
      for (const n of nodes) this.children.push(n);
    }
    replaceChildren(...nodes) {
      this.children = [...nodes];
    }
    setAttribute(k, v) {
      this.attributes.set(k, String(v));
    }
    getAttribute(k) {
      return this.attributes.get(k) ?? null;
    }
    removeAttribute(k) {
      this.attributes.delete(k);
    }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    removeEventListener() {}
    async click() {
      const fns = this.listeners.get('click') || [];
      for (const fn of fns) {
        await fn({ preventDefault() {} });
      }
    }
    find(predicate) {
      if (predicate(this)) return this;
      for (const c of this.children) {
        if (c && typeof c.find === 'function') {
          const hit = c.find(predicate);
          if (hit) return hit;
        }
      }
      return null;
    }
  }

  return {
    createElement: (tag) => new FakeElement(tag),
    createElementNS: (_ns, tag) => new FakeElement(tag)
  };
}

function createFakeWindow(initialHash = '#/coach') {
  const listeners = new Map();
  let hash = initialHash;
  return {
    document: { title: '' },
    location: {
      get hash() {
        return hash;
      },
      set hash(val) {
        hash = val;
        for (const fn of listeners.get('hashchange') || []) fn();
      }
    },
    history: {
      replaceState(_s, _t, url) {
        hash = url;
      }
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = listeners.get(type) || [];
      listeners.set(type, list.filter((f) => f !== fn));
    }
  };
}

test('phase1 cleanup: router calls cleanup on coach & reader and stops MediaRecorder + all stream tracks', async () => {
  const prevDoc = globalThis.document;
  const prevNav = globalThis.navigator;
  const prevMR = globalThis.MediaRecorder;

  const fakeDoc = createFakeDom();
  globalThis.document = fakeDoc;

  let trackStops = 0;
  let recorderStops = 0;
  const fakeStream = {
    getTracks: () => [
      { stop() { trackStops += 1; } },
      { stop() { trackStops += 1; } }
    ]
  };

  class FakeMediaRecorder {
    constructor(stream) {
      this.stream = stream;
      this.state = 'inactive';
      this.mimeType = 'audio/webm';
    }
    start() {
      this.state = 'recording';
    }
    stop() {
      recorderStops += 1;
      this.state = 'inactive';
      if (typeof this.onstop === 'function') this.onstop();
    }
  }

  globalThis.MediaRecorder = FakeMediaRecorder;
  Object.defineProperty(globalThis, 'navigator', {
    value: {
      mediaDevices: {
        getUserMedia: async () => fakeStream
      }
    },
    configurable: true
  });

  try {
    await setVoiceConsent(storage, true);

    const coachScreen = createCoachScreen();
    const readerScreen = createReaderScreen({ loadTexts: async () => [], loadHsk1: async () => [] });
    assert.equal(typeof coachScreen.cleanup, 'function');
    assert.equal(typeof readerScreen.cleanup, 'function');
    assert.equal(coachScreen.destroy, undefined);
    assert.equal(readerScreen.destroy, undefined);

    const win = createFakeWindow('#/coach');
    const outlet = fakeDoc.createElement('main');
    const router = createRouter({
      outlet,
      win,
      routes: {
        '/coach': { title: 'Coach', render: () => coachScreen },
        '/reader': { title: 'Reader', render: () => readerScreen },
        '/home': { title: 'Home', render: () => fakeDoc.createElement('div') }
      }
    });
    router.start();

    // Wait for coach init() to finish
    await new Promise((r) => setTimeout(r, 15));

    // Switch to pronunciation tab and start recording
    const pronTabBtn = coachScreen.element.find((el) => el.dataset?.testid === 'coach-tab-pronunciation');
    assert.ok(pronTabBtn, 'Expected pronunciation tab button');
    await pronTabBtn.click();

    const recBtn = coachScreen.element.find((el) => el.dataset?.testid === 'coach-record-btn');
    assert.ok(recBtn, 'Expected record button');
    await recBtn.click();

    // Navigate away while recording -> router must call coach cleanup -> stop recorder + all stream tracks
    router.navigate('/reader');
    assert.equal(recorderStops, 1, 'MediaRecorder.stop() must be called on route leave');
    assert.ok(trackStops >= 2, 'Every MediaStreamTrack must be stopped on route leave');

    // Leaving reader should also succeed via cleanup()
    router.navigate('/home');
    router.stop();
  } finally {
    globalThis.document = prevDoc;
    globalThis.MediaRecorder = prevMR;
    Object.defineProperty(globalThis, 'navigator', { value: prevNav, configurable: true });
  }
});

test('phase1 coach recording error: denied getUserMedia shows Thai error without consuming quota or saving entry', async () => {
  const prevDoc = globalThis.document;
  const prevNav = globalThis.navigator;
  const prevMR = globalThis.MediaRecorder;

  const fakeDoc = createFakeDom();
  globalThis.document = fakeDoc;
  globalThis.MediaRecorder = class {};
  Object.defineProperty(globalThis, 'navigator', {
    value: {
      mediaDevices: {
        getUserMedia: async () => {
          const err = new Error('Permission denied');
          err.name = 'NotAllowedError';
          throw err;
        }
      }
    },
    configurable: true
  });

  try {
    await setVoiceConsent(storage, true);
    const usageBefore = await getCoachUsage(storage);
    const recsBefore = await listVoiceRecordings(storage);

    const coachScreen = createCoachScreen();
    await new Promise((r) => setTimeout(r, 15));

    const pronTabBtn = coachScreen.element.find((el) => el.dataset?.testid === 'coach-tab-pronunciation');
    await pronTabBtn.click();

    const recBtn = coachScreen.element.find((el) => el.dataset?.testid === 'coach-record-btn');
    await recBtn.click();

    const alertEl = coachScreen.element.find((el) => el.getAttribute?.('role') === 'alert');
    assert.ok(alertEl && alertEl.textContent.includes('ไมโครโฟน'), 'Should display clear Thai mic error');

    const usageAfter = await getCoachUsage(storage);
    const recsAfter = await listVoiceRecordings(storage);
    assert.equal(usageAfter.pronunciations, usageBefore.pronunciations, 'Must not consume pronunciation quota on mic denial');
    assert.equal(recsAfter.length, recsBefore.length, 'Must not save a recording entry on mic denial');

    coachScreen.cleanup();
  } finally {
    globalThis.document = prevDoc;
    globalThis.MediaRecorder = prevMR;
    Object.defineProperty(globalThis, 'navigator', { value: prevNav, configurable: true });
  }
});

test('phase1 nav & cloud-config: leagues removed from nav/routes and cloud-config reads env without secrets', () => {
  assert.equal(MAIN_NAV_ITEMS.some((i) => i.path === '/leagues'), false);
  assert.equal(PLANNED_SPECS.some((s) => s.path === '/leagues'), false);

  const cfg = getCloudConfig({
    HANFLOW_SUPABASE_URL: 'https://demo.supabase.co/',
    HANFLOW_SUPABASE_ANON_KEY: 'anon_public_123'
  });
  assert.equal(cfg.url, 'https://demo.supabase.co');
  assert.equal(cfg.anonKey, 'anon_public_123');
});
