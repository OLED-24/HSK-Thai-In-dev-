/**
 * Unified Speak Screen (#/speak).
 * Merges the Tones listening trainer and the Pronunciation pitch-contour recorder
 * under one area. Legacy #/tones redirects here seamlessly.
 */

import { storage } from '../core/storage.js';
import { createTonesScreen } from './tones-screen.js';
import { createPronunciationController } from './coach-pronunciation-tab.js';
import { setIconLabel } from '../ui/components/icons.js';

export function createSpeakScreen(options = {}) {
  const root = document.createElement('section');
  root.className = 'coach-screen speak-screen';
  root.dataset.screen = '/speak';

  let activeTab = options.initialTab === 'pronunciation' ? 'pronunciation' : 'tones';
  let errorMsg = '';
  let cleanedUp = false;
  let activeTonesInstance = null;

  const pronCtrl = createPronunciationController({
    storage,
    onChange: () => { if (!cleanedUp && activeTab === 'pronunciation') render(); },
    onError: (msg) => { errorMsg = msg; },
    onUsageUpdate: null
  });

  function teardownTones() {
    if (activeTonesInstance && typeof activeTonesInstance.cleanup === 'function') {
      activeTonesInstance.cleanup();
    }
    activeTonesInstance = null;
  }

  function render() {
    teardownTones();
    root.replaceChildren();

    const header = document.createElement('header');
    header.className = 'coach-header';
    const h1 = document.createElement('h1');
    h1.className = 'coach-title';
    h1.textContent = 'ฝึกโทนเสียงและออกเสียง';
    header.appendChild(h1);

    const tabs = document.createElement('div');
    tabs.className = 'coach-tabs';
    for (const [id, iconName, label] of [
      ['tones', 'tones', 'ฟังแยกโทน'],
      ['pronunciation', 'mic', 'วัดโทนเสียงพูด']
    ]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coach-tab-btn';
      btn.dataset.testid = `speak-tab-${id}`;
      btn.setAttribute('aria-pressed', String(activeTab === id));
      setIconLabel(btn, iconName, label, 16);
      btn.addEventListener('click', () => {
        if (activeTab === id) return;
        activeTab = id;
        errorMsg = '';
        render();
      });
      tabs.appendChild(btn);
    }

    root.append(header, tabs);

    if (errorMsg) {
      const alert = document.createElement('div');
      alert.className = 'coach-error-banner';
      alert.setAttribute('role', 'alert');
      alert.textContent = errorMsg;
      root.appendChild(alert);
    }

    const body = document.createElement('div');
    body.className = 'coach-body';
    if (activeTab === 'tones') {
      activeTonesInstance = createTonesScreen({ sfxController: options.sfxController || null });
      body.appendChild(activeTonesInstance.element);
    } else {
      pronCtrl.renderInto(body);
    }
    root.appendChild(body);
  }

  async function init() {
    await pronCtrl.init();
    if (!cleanedUp) render();
  }

  init();

  return {
    element: root,
    cleanup() {
      cleanedUp = true;
      teardownTones();
      pronCtrl.cleanup();
    }
  };
}
