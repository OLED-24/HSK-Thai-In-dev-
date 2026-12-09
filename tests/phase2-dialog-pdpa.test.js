import test from 'node:test';
import assert from 'node:assert/strict';

import { createMemoryStorageAdapter, createStorage, storage } from '../src/core/storage.js';
import {
  COACH_CONSENT_KEY,
  NOTICE_VERSION,
  getVoiceConsent,
  getVoiceConsentState,
  setVoiceConsent,
  withdrawVoiceConsent
} from '../src/core/coach.js';
import { showDialog } from '../src/ui/components/dialog.js';
import { createCoachScreen } from '../src/screens/coach-screen.js';

function createInteractiveFakeDocument() {
  const docListeners = new Map();
  const doc = {
    activeElement: null,
    body: null,
    createElement(tag) {
      return new FakeNode(tag, doc);
    },
    createElementNS(_ns, tag) {
      return new FakeNode(tag, doc);
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = docListeners.get(type) || [];
      docListeners.set(type, list.filter((f) => f !== fn));
    },
    dispatchKeydown(key, extra = {}) {
      let prevented = false;
      const evt = {
        key,
        shiftKey: Boolean(extra.shiftKey),
        preventDefault() { prevented = true; },
        stopPropagation() {}
      };
      for (const fn of [...(docListeners.get('keydown') || [])]) {
        fn(evt);
      }
      return prevented;
    }
  };

  class FakeNode {
    constructor(tag, ownerDoc) {
      this.tagName = tag.toUpperCase();
      this.ownerDoc = ownerDoc;
      this.parentNode = null;
      this.children = [];
      this.dataset = {};
      this.attributes = new Map();
      this.listeners = new Map();
      this.className = '';
      this.textContent = '';
      this.id = '';
      this.type = '';
      this.disabled = false;
      this.hidden = false;
      this.style = { setProperty() {} };
      const classes = new Set();
      this.classList = {
        add: (c) => classes.add(c),
        remove: (c) => classes.delete(c),
        contains: (c) => classes.has(c)
      };
    }
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    append(...nodes) {
      for (const n of nodes) this.appendChild(n);
    }
    removeChild(child) {
      this.children = this.children.filter((c) => c !== child);
      child.parentNode = null;
    }
    remove() {
      if (this.parentNode) this.parentNode.removeChild(this);
    }
    replaceChildren(...nodes) {
      this.children = [];
      for (const n of nodes) this.appendChild(n);
    }
    setAttribute(k, v) {
      this.attributes.set(k, String(v));
    }
    getAttribute(k) {
      return this.attributes.get(k) ?? null;
    }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    focus() {
      this.ownerDoc.activeElement = this;
    }
    async click(eventOverride = null) {
      const evt = eventOverride || { target: this, preventDefault() {} };
      for (const fn of [...(this.listeners.get('click') || [])]) {
        await fn(evt);
      }
    }
    find(predicate) {
      if (predicate(this)) return this;
      for (const c of this.children) {
        const hit = c.find(predicate);
        if (hit) return hit;
      }
      return null;
    }
  }

  doc.body = new FakeNode('body', doc);
  return doc;
}

test('phase2 dialog: role/aria, SFX nav on open, focus trap, Esc decline, and focus return', async () => {
  const doc = createInteractiveFakeDocument();
  const triggerBtn = doc.createElement('button');
  doc.body.appendChild(triggerBtn);
  triggerBtn.focus();

  const played = [];
  const fakeSfx = {
    isEnabled: () => true,
    play: (kind) => { played.push(kind); return true; }
  };

  const promise = showDialog({
    title: 'ยืนยันการลบ',
    body: ['ข้อ 1', 'ข้อ 2', 'ข้อ 3'],
    accept: 'ตกลง',
    decline: 'ยกเลิก',
    tone: 'danger',
    sfx: fakeSfx,
    doc,
    immediateClose: true
  });

  assert.deepEqual(played, ['nav'], 'Dialog must play sfx nav on open');

  const card = doc.body.find((n) => n.dataset?.testid === 'hf-dialog-card');
  assert.ok(card);
  assert.equal(card.getAttribute('role'), 'dialog');
  assert.equal(card.getAttribute('aria-modal'), 'true');
  const titleId = card.getAttribute('aria-labelledby');
  assert.ok(titleId);
  const titleEl = card.find((n) => n.id === titleId);
  assert.equal(titleEl.textContent, 'ยืนยันการลบ');

  const declineBtn = card.find((n) => n.dataset?.testid === 'hf-dialog-decline');
  const acceptBtn = card.find((n) => n.dataset?.testid === 'hf-dialog-accept');

  // Focus starts on first focusable button (declineBtn)
  assert.equal(doc.activeElement, declineBtn);

  // Shift+Tab from first button wraps to last button (focus trap)
  const wrappedBack = doc.dispatchKeydown('Tab', { shiftKey: true });
  assert.equal(wrappedBack, true);
  assert.equal(doc.activeElement, acceptBtn);

  // Tab from last button wraps to first button (focus trap)
  const wrappedForward = doc.dispatchKeydown('Tab', { shiftKey: false });
  assert.equal(wrappedForward, true);
  assert.equal(doc.activeElement, declineBtn);

  // Esc declines and restores focus to trigger
  doc.dispatchKeydown('Escape');
  const result = await promise;
  assert.equal(result, false);
  assert.equal(doc.activeElement, triggerBtn, 'Focus must return to trigger on close');
  assert.equal(doc.body.find((n) => n.dataset?.testid === 'hf-dialog-backdrop'), null);

  // Backdrop click also declines
  const backdropPromise = showDialog({
    title: 'ทดสอบฉากหลัง',
    body: 'รายละเอียด',
    doc,
    immediateClose: true
  });
  const backdrop = doc.body.find((n) => n.dataset?.testid === 'hf-dialog-backdrop');
  await backdrop.click({ target: backdrop });
  assert.equal(await backdropPromise, false);
});

test('phase2 consent: accept, decline, withdraw, and re-ask when NOTICE_VERSION changes', async () => {
  const store = createStorage(createMemoryStorageAdapter('phase2_consent'));

  const initial = await getVoiceConsentState(store);
  assert.equal(initial.granted, false);
  assert.equal(initial.declined, false);
  assert.equal(initial.needsConsent, true);

  await setVoiceConsent(store, true);
  const raw = await store.get(COACH_CONSENT_KEY);
  assert.equal(raw.granted, true);
  assert.equal(raw.noticeVersion, NOTICE_VERSION);
  assert.equal(typeof raw.updatedAt, 'number');
  assert.equal(await getVoiceConsent(store), true);

  // Version change invalidates previous consent -> must re-ask
  const afterNoticeChange = await getVoiceConsentState(store, '2027-01-v2');
  assert.equal(afterNoticeChange.granted, false);
  assert.equal(afterNoticeChange.needsConsent, true);

  // Withdraw sets granted: false
  await withdrawVoiceConsent(store);
  const afterWithdraw = await getVoiceConsentState(store);
  assert.equal(afterWithdraw.granted, false);
  assert.equal(afterWithdraw.declined, true);
});

test('phase2 coach PDPA popup: no static PDPA box; decline never opens mic and shows reconsider link', async () => {
  const prevDoc = globalThis.document;
  const prevNav = globalThis.navigator;
  const prevMR = globalThis.MediaRecorder;

  const doc = createInteractiveFakeDocument();
  globalThis.document = doc;

  let getUserMediaCalls = 0;
  globalThis.MediaRecorder = class {
    constructor() { this.state = 'inactive'; }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; }
  };
  Object.defineProperty(globalThis, 'navigator', {
    value: {
      mediaDevices: {
        getUserMedia: async () => {
          getUserMediaCalls += 1;
          return { getTracks: () => [{ stop() {} }] };
        }
      }
    },
    configurable: true
  });

  try {
    await storage.set(COACH_CONSENT_KEY, null);
    const coach = createCoachScreen();
    await new Promise((r) => setTimeout(r, 15));

    // Switch to pronunciation tab
    const pronTab = coach.element.find((n) => n.dataset?.testid === 'coach-tab-pronunciation');
    await pronTab.click();

    // No static .coach-pdpa-box should exist
    assert.equal(coach.element.find((n) => n.dataset?.testid === 'coach-pdpa-notice'), null);

    // First tap of record button opens PDPA dialog
    const recBtn = coach.element.find((n) => n.dataset?.testid === 'coach-record-btn');
    const clickPromise = recBtn.click();

    const dialogTitle = doc.body.find((n) => n.className === 'hf-dialog-title');
    assert.ok(dialogTitle && dialogTitle.textContent === 'ขออนุญาตบันทึกเสียงของคุณ');

    // Decline consent -> never opens mic, disables record button, shows hint + เปลี่ยนใจ
    const declineBtn = doc.body.find((n) => n.dataset?.testid === 'hf-dialog-decline');
    await declineBtn.click();
    await clickPromise;
    await new Promise((r) => setTimeout(r, 170));

    assert.equal(getUserMediaCalls, 0, 'Declining PDPA must never call getUserMedia');
    const recBtnAfterDecline = coach.element.find((n) => n.dataset?.testid === 'coach-record-btn');
    assert.equal(recBtnAfterDecline.disabled, true);
    const hint = coach.element.find((n) => n.dataset?.testid === 'coach-consent-hint');
    assert.ok(hint);

    // Click เปลี่ยนใจ -> reopens dialog -> accept -> re-enables record button
    const reconsiderBtn = coach.element.find((n) => n.dataset?.testid === 'coach-reconsider-consent-btn');
    assert.ok(reconsiderBtn && reconsiderBtn.textContent === 'เปลี่ยนใจ');
    const reOpenPromise = reconsiderBtn.click();
    const acceptBtn = doc.body.find((n) => n.dataset?.testid === 'hf-dialog-accept');
    assert.ok(acceptBtn && acceptBtn.textContent === 'ยินยอม');
    await acceptBtn.click();
    await reOpenPromise;
    await new Promise((r) => setTimeout(r, 170));

    assert.equal(await getVoiceConsent(storage), true);
    const recBtnAfterAccept = coach.element.find((n) => n.dataset?.testid === 'coach-record-btn');
    assert.equal(recBtnAfterAccept.disabled, false);

    coach.cleanup();
  } finally {
    globalThis.document = prevDoc;
    globalThis.MediaRecorder = prevMR;
    Object.defineProperty(globalThis, 'navigator', { value: prevNav, configurable: true });
  }
});
