/**
 * Coach Chat Tab view renderer (split from coach-screen.js).
 * Uses inline SVG icons from icons.js (zero emojis).
 */

import { speakChinese } from '../core/audio.js';
import { COACH_SCENARIOS, getScenarioById } from '../core/coach.js';
import { setIconLabel } from '../ui/components/icons.js';

export function renderCoachChatTab(
  container,
  {
    activeScenarioId,
    activeHskLevel,
    messages,
    sending,
    onSelectScenario,
    onSendMessage
  }
) {
  const scenario = getScenarioById(activeScenarioId);

  const scBar = document.createElement('div');
  scBar.className = 'coach-scenario-bar';
  for (const sc of COACH_SCENARIOS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'coach-chip';
    btn.setAttribute('aria-pressed', String(sc.id === activeScenarioId));
    btn.textContent = sc.titleThai;
    btn.addEventListener('click', () => onSelectScenario(sc.id));
    scBar.appendChild(btn);
  }

  const thread = document.createElement('div');
  thread.className = 'coach-thread';
  thread.dataset.testid = 'coach-thread';

  for (const msg of messages) {
    const bubble = document.createElement('div');
    bubble.className = `coach-bubble is-${msg.role}`;

    const hz = document.createElement('p');
    hz.className = 'coach-msg-hanzi';
    hz.lang = 'zh-CN';
    hz.textContent = msg.hanzi;
    bubble.appendChild(hz);

    if (msg.pinyin) {
      const py = document.createElement('p');
      py.className = 'coach-msg-pinyin';
      py.textContent = msg.pinyin;
      bubble.appendChild(py);
    }
    if (msg.thai) {
      const th = document.createElement('p');
      th.className = 'coach-msg-thai';
      th.textContent = msg.thai;
      bubble.appendChild(th);
    }

    if (msg.role === 'assistant') {
      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'coach-mini-audio';
      setIconLabel(speakBtn, 'speaker', 'ฟังเสียง', 15);
      speakBtn.addEventListener('click', () =>
        speakChinese(msg.hanzi, { itemKey: `coach-${msg.hanzi}` })
      );
      bubble.appendChild(speakBtn);
    }

    if (msg.correction) {
      const corr = document.createElement('div');
      corr.className = `coach-correction ${msg.correction.hasIssue ? 'has-issue' : 'is-good'}`;
      if (msg.correction.hasIssue) {
        setIconLabel(corr, 'bulb', `คำแนะนำ: ${msg.correction.explanationThai}`, 15);
      } else {
        setIconLabel(corr, 'check', msg.correction.explanationThai, 15);
      }
      bubble.appendChild(corr);
    }

    thread.appendChild(bubble);
  }

  const sugRow = document.createElement('div');
  sugRow.className = 'coach-suggestions';
  for (const sug of scenario.suggestions) {
    const sBtn = document.createElement('button');
    sBtn.type = 'button';
    sBtn.className = 'coach-suggestion-chip';
    sBtn.lang = 'zh-CN';
    sBtn.textContent = sug;
    sBtn.disabled = sending;
    sBtn.addEventListener('click', () => onSendMessage(sug));
    sugRow.appendChild(sBtn);
  }

  const form = document.createElement('form');
  form.className = 'coach-input-row';
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'coach-text-input';
  input.placeholder = `พิมพ์ภาษาจีน (คุมคำศัพท์ HSK ${activeHskLevel})...`;
  input.disabled = sending;

  const sendBtn = document.createElement('button');
  sendBtn.type = 'submit';
  sendBtn.className = 'coach-send-btn';
  sendBtn.disabled = sending;
  sendBtn.textContent = sending ? '...' : 'ส่ง';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    onSendMessage(input.value);
  });
  form.append(input, sendBtn);

  container.append(scBar, thread, sugRow, form);
}
