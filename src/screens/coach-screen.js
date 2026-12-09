/**
 * AI Conversation Coach Screen (#/coach).
 * Delegates chat rendering to coach-chat-tab.js and pronunciation to coach-pronunciation-tab.js.
 */

import { storage } from '../core/storage.js';
import { triggerHaptic } from '../core/audio.js';
import { getSelectedHskLevel } from '../core/curriculum.js';
import {
  COACH_LIMITS,
  COACH_SCENARIOS,
  getCoachUsage,
  getScenarioById,
  sendCoachTurn
} from '../core/coach.js';
import { renderCoachChatTab } from './coach-chat-tab.js';
import { createPronunciationController } from './coach-pronunciation-tab.js';
import { setIconLabel } from '../ui/components/icons.js';

export function createCoachScreen(options = {}) {
  const root = document.createElement('section');
  root.className = 'coach-screen';
  root.dataset.screen = '/coach';

  let activeTab = options.initialTab === 'pronunciation' ? 'pronunciation' : 'chat';
  let activeScenarioId = COACH_SCENARIOS[0].id;
  let activeHskLevel = 1;
  let messages = [];
  let usage = { turns: 0, pronunciations: 0 };
  let sending = false;
  let errorMsg = '';
  let cleanedUp = false;

  const pronCtrl = createPronunciationController({
    storage,
    onChange: () => { if (!cleanedUp) render(); },
    onError: (msg) => { errorMsg = msg; },
    onUsageUpdate: (nextUsage) => { usage = nextUsage; }
  });

  function resetScenario(scenarioId) {
    activeScenarioId = scenarioId;
    const scenario = getScenarioById(scenarioId);
    errorMsg = '';
    messages = [
      {
        role: 'assistant',
        hanzi: scenario.opener.hanzi,
        pinyin: scenario.opener.pinyin,
        thai: scenario.opener.thai,
        correction: null
      }
    ];
  }

  async function handleSendMessage(text) {
    const clean = String(text || '').trim();
    if (!clean || sending) return;
    sending = true;
    errorMsg = '';
    const historySnapshot = [...messages];
    messages.push({ role: 'user', hanzi: clean, pinyin: '', thai: '', correction: null });
    render();

    try {
      const result = await sendCoachTurn({
        storage,
        scenarioId: activeScenarioId,
        hskLevel: activeHskLevel,
        history: historySnapshot,
        userText: clean
      });
      if (cleanedUp) return;
      usage = result.usage;
      messages.push({
        role: 'assistant',
        hanzi: result.replyHanzi,
        pinyin: result.replyPinyin,
        thai: result.replyThai,
        correction: result.correction
      });
      triggerHaptic(12);
    } catch (err) {
      errorMsg = err?.message || 'ส่งข้อความไม่สำเร็จ ลองใหม่อีกครั้งนะ';
    } finally {
      sending = false;
      if (!cleanedUp) render();
    }
  }

  function render() {
    root.replaceChildren();

    const header = document.createElement('header');
    header.className = 'coach-header';
    const h1 = document.createElement('h1');
    h1.className = 'coach-title';
    h1.textContent = 'โค้ชสนทนา AI';
    const quota = document.createElement('p');
    quota.className = 'coach-quota';
    quota.textContent = `โควตาวันนี้: สนทนา ${usage.turns}/${COACH_LIMITS.maxDailyTurns} · ออกเสียง ${usage.pronunciations}/${COACH_LIMITS.maxDailyPronunciations} · ระดับ HSK ${activeHskLevel}`;
    header.append(h1, quota);

    const tabs = document.createElement('div');
    tabs.className = 'coach-tabs';
    for (const [id, iconName, label] of [
      ['chat', 'coach', 'สนทนาสถานการณ์'],
      ['pronunciation', 'mic', 'วัดโทนเสียง']
    ]) {
      const tBtn = document.createElement('button');
      tBtn.type = 'button';
      tBtn.className = 'coach-tab-btn';
      tBtn.dataset.testid = `coach-tab-${id}`;
      tBtn.setAttribute('aria-pressed', String(activeTab === id));
      setIconLabel(tBtn, iconName, label, 16);
      tBtn.addEventListener('click', () => {
        activeTab = id;
        errorMsg = '';
        render();
      });
      tabs.appendChild(tBtn);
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
    if (activeTab === 'chat') {
      renderCoachChatTab(body, {
        activeScenarioId,
        activeHskLevel,
        messages,
        sending,
        onSelectScenario: (id) => {
          resetScenario(id);
          render();
        },
        onSendMessage: handleSendMessage
      });
    } else {
      pronCtrl.renderInto(body);
    }
    root.appendChild(body);
  }

  async function init() {
    [activeHskLevel, usage] = await Promise.all([
      getSelectedHskLevel(storage),
      getCoachUsage(storage),
      pronCtrl.init()
    ]);
    if (cleanedUp) return;
    resetScenario(COACH_SCENARIOS[0].id);
    render();
  }

  init();

  return {
    element: root,
    cleanup() {
      cleanedUp = true;
      pronCtrl.cleanup();
    }
  };
}
