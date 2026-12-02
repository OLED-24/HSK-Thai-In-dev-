/**
 * Phase 12 AI Conversation & Pronunciation Coach Screen (#/coach).
 * Provides HSK-scoped 5-turn scenarios, Thai sentence corrections, usage quota display,
 * PDPA voice recording consent & deletion, syllable-level tone scoring, and pitch overlay.
 */

import { storage } from '../core/storage.js';
import { speakChinese, triggerHaptic } from '../core/audio.js';
import { getSelectedHskLevel } from '../core/curriculum.js';
import {
  COACH_LIMITS,
  COACH_SCENARIOS,
  PDPA_NOTICE_THAI,
  consumeCoachQuota,
  deleteAllVoiceRecordings,
  deleteVoiceRecording,
  getCoachUsage,
  getScenarioById,
  getVoiceConsent,
  listVoiceRecordings,
  saveVoiceRecording,
  sendCoachTurn,
  setVoiceConsent
} from '../core/coach.js';
import {
  PRONUNCIATION_DRILLS,
  assessPronunciation
} from '../core/pronunciation.js';
import { renderPitchOverlayCard } from '../ui/components/pitch-overlay.js';

export function createCoachScreen() {
  const root = document.createElement('section');
  root.className = 'coach-screen';
  root.dataset.screen = '/coach';

  let activeTab = 'chat';
  let activeScenarioId = COACH_SCENARIOS[0].id;
  let activeHskLevel = 1;
  let messages = [];
  let usage = { turns: 0, pronunciations: 0 };
  let sending = false;
  let errorMsg = '';

  let consentGranted = false;
  let recordings = [];
  let selectedDrillIdx = 0;
  let lastAssessment = null;
  let isRecording = false;
  let activeMediaRecorder = null;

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
      render();
    }
  }

  async function runPronunciationAssessment(audioBase64 = '') {
    const drill = PRONUNCIATION_DRILLS[selectedDrillIdx];
    errorMsg = '';
    const quota = await consumeCoachQuota(storage, 'pronunciation');
    if (!quota.allowed) {
      errorMsg = quota.error;
      render();
      return;
    }
    usage = quota.usage;

    const result = await assessPronunciation({
      targetHanzi: drill.hanzi,
      pinyinMarks: drill.pinyinMarks,
      pinyinNumbers: drill.pinyinNumbers,
      audioBase64
    });

    lastAssessment = result;
    recordings = await saveVoiceRecording(storage, {
      id: `rec_${Date.now()}`,
      hanzi: drill.hanzi,
      score: result.overallScore,
      createdAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
    });
    triggerHaptic(15);
    render();
  }

  async function toggleRecording() {
    if (!consentGranted) {
      errorMsg = 'กรุณากดยินยอมการบันทึกเสียงตาม PDPA ก่อนเริ่มอัดเสียง';
      render();
      return;
    }

    if (isRecording && activeMediaRecorder) {
      activeMediaRecorder.stop();
      isRecording = false;
      render();
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        const recorder = new MediaRecorder(stream);
        activeMediaRecorder = recorder;
        isRecording = true;
        render();

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data);
        };
        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          activeMediaRecorder = null;
          const blob = new Blob(chunks, { type: 'audio/webm' });
          const reader = new FileReader();
          reader.onloadend = () => {
            const b64 = typeof reader.result === 'string' ? reader.result.split(',')[1] || '' : '';
            runPronunciationAssessment(b64);
          };
          reader.readAsDataURL(blob);
        };
        recorder.start();
        return;
      } catch {
        // Graceful fallback if mic permission denied or headless environment
      }
    }

    await runPronunciationAssessment('');
  }

  function renderChatTab(container) {
    const scenario = getScenarioById(activeScenarioId);

    const scBar = document.createElement('div');
    scBar.className = 'coach-scenario-bar';
    for (const sc of COACH_SCENARIOS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coach-chip';
      btn.setAttribute('aria-pressed', String(sc.id === activeScenarioId));
      btn.textContent = sc.titleThai;
      btn.addEventListener('click', () => {
        resetScenario(sc.id);
        render();
      });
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
        speakBtn.textContent = '🔊 ฟังเสียง';
        speakBtn.addEventListener('click', () => speakChinese(msg.hanzi, { itemKey: `coach-${msg.hanzi}` }));
        bubble.appendChild(speakBtn);
      }

      if (msg.correction) {
        const corr = document.createElement('div');
        corr.className = `coach-correction ${msg.correction.hasIssue ? 'has-issue' : 'is-good'}`;
        corr.textContent = msg.correction.hasIssue
          ? `💡 คำแนะนำ: ${msg.correction.explanationThai}`
          : `✓ ${msg.correction.explanationThai}`;
        bubble.appendChild(corr);
      }

      thread.appendChild(bubble);
    }

    // Quick-reply suggestion chips
    const sugRow = document.createElement('div');
    sugRow.className = 'coach-suggestions';
    for (const sug of scenario.suggestions) {
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.className = 'coach-suggestion-chip';
      sBtn.lang = 'zh-CN';
      sBtn.textContent = sug;
      sBtn.disabled = sending;
      sBtn.addEventListener('click', () => handleSendMessage(sug));
      sugRow.appendChild(sBtn);
    }

    // Input form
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
      handleSendMessage(input.value);
    });
    form.append(input, sendBtn);

    container.append(scBar, thread, sugRow, form);
  }

  function renderPronunciationTab(container) {
    const pdpaBox = document.createElement('div');
    pdpaBox.className = 'coach-pdpa-box';
    pdpaBox.dataset.testid = 'coach-pdpa-notice';

    const pdpaText = document.createElement('p');
    pdpaText.className = 'coach-pdpa-text';
    pdpaText.textContent = PDPA_NOTICE_THAI;

    const consentLabel = document.createElement('label');
    consentLabel.className = 'coach-consent-label';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = consentGranted;
    cb.addEventListener('change', async () => {
      consentGranted = await setVoiceConsent(storage, cb.checked);
      errorMsg = '';
      render();
    });
    const cbSpan = document.createElement('span');
    cbSpan.textContent = 'ยินยอมให้บันทึกเสียงชั่วคราวเพื่อวิเคราะห์โทนเสียง (PDPA)';
    consentLabel.append(cb, cbSpan);
    pdpaBox.append(pdpaText, consentLabel);

    // Drill selector
    const drillRow = document.createElement('div');
    drillRow.className = 'coach-scenario-bar';
    PRONUNCIATION_DRILLS.forEach((d, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coach-chip';
      btn.lang = 'zh-CN';
      btn.setAttribute('aria-pressed', String(idx === selectedDrillIdx));
      btn.textContent = d.hanzi;
      btn.addEventListener('click', () => {
        selectedDrillIdx = idx;
        lastAssessment = null;
        render();
      });
      drillRow.appendChild(btn);
    });

    const drill = PRONUNCIATION_DRILLS[selectedDrillIdx];
    const targetCard = document.createElement('div');
    targetCard.className = 'coach-pron-card';

    const hz = document.createElement('div');
    hz.className = 'coach-pron-hanzi';
    hz.lang = 'zh-CN';
    hz.textContent = drill.hanzi;

    const py = document.createElement('div');
    py.className = 'coach-pron-pinyin';
    py.textContent = `${drill.pinyinMarks} · ${drill.thai}`;

    const btnRow = document.createElement('div');
    btnRow.className = 'coach-pron-actions';

    const listenBtn = document.createElement('button');
    listenBtn.type = 'button';
    listenBtn.className = 'coach-secondary-btn';
    listenBtn.textContent = '🔊 ฟังเสียงต้นแบบ';
    listenBtn.addEventListener('click', () => speakChinese(drill.hanzi, { itemKey: `pron-${drill.hanzi}` }));

    const recBtn = document.createElement('button');
    recBtn.type = 'button';
    recBtn.className = 'coach-primary-btn';
    recBtn.dataset.testid = 'coach-record-btn';
    recBtn.textContent = isRecording ? '⏹ หยุดและวิเคราะห์' : '🎙️ อัดเสียงวัดโทน';
    recBtn.addEventListener('click', toggleRecording);

    btnRow.append(listenBtn, recBtn);
    targetCard.append(hz, py, btnRow);

    container.append(pdpaBox, drillRow, targetCard);

    if (lastAssessment) {
      container.appendChild(renderPitchOverlayCard(lastAssessment));
    }

    // Recordings list + PDPA delete button
    if (recordings.length > 0) {
      const recSection = document.createElement('div');
      recSection.className = 'coach-recordings-box';

      const recHead = document.createElement('div');
      recHead.className = 'coach-recordings-head';
      const title = document.createElement('span');
      title.textContent = `ประวัติเสียงที่บันทึก (${recordings.length})`;
      const delAll = document.createElement('button');
      delAll.type = 'button';
      delAll.className = 'coach-danger-btn';
      delAll.dataset.testid = 'coach-delete-all-btn';
      delAll.textContent = 'ลบเสียงทั้งหมด (PDPA)';
      delAll.addEventListener('click', async () => {
        recordings = await deleteAllVoiceRecordings(storage);
        lastAssessment = null;
        render();
      });
      recHead.append(title, delAll);
      recSection.appendChild(recHead);

      for (const rec of recordings.slice(0, 5)) {
        const row = document.createElement('div');
        row.className = 'coach-recording-row';
        const info = document.createElement('span');
        info.textContent = `${rec.hanzi} · ${rec.score}% (${rec.createdAt})`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'coach-mini-del';
        del.textContent = 'ลบ';
        del.addEventListener('click', async () => {
          recordings = await deleteVoiceRecording(storage, rec.id);
          render();
        });
        row.append(info, del);
        recSection.appendChild(row);
      }

      container.appendChild(recSection);
    }
  }

  function render() {
    root.replaceChildren();

    const header = document.createElement('header');
    header.className = 'coach-header';
    const h1 = document.createElement('h1');
    h1.className = 'coach-title';
    h1.textContent = 'โค้ชสนทนา AI & วิเคราะห์โทนเสียง';
    const quota = document.createElement('p');
    quota.className = 'coach-quota';
    quota.textContent = `โควตาวันนี้: สนทนา ${usage.turns}/${COACH_LIMITS.maxDailyTurns} · ออกเสียง ${usage.pronunciations}/${COACH_LIMITS.maxDailyPronunciations} · ระดับ HSK ${activeHskLevel}`;
    header.append(h1, quota);

    const tabs = document.createElement('div');
    tabs.className = 'coach-tabs';
    for (const [id, label] of [
      ['chat', '💬 สนทนาสถานการณ์'],
      ['pronunciation', '🎙️ วัดโทนเสียง']
    ]) {
      const tBtn = document.createElement('button');
      tBtn.type = 'button';
      tBtn.className = 'coach-tab-btn';
      tBtn.setAttribute('aria-pressed', String(activeTab === id));
      tBtn.textContent = label;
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
      renderChatTab(body);
    } else {
      renderPronunciationTab(body);
    }
    root.appendChild(body);
  }

  async function init() {
    activeHskLevel = await getSelectedHskLevel(storage);
    usage = await getCoachUsage(storage);
    consentGranted = await getVoiceConsent(storage);
    recordings = await listVoiceRecordings(storage);
    resetScenario(COACH_SCENARIOS[0].id);
    render();
  }

  init();

  return {
    element: root,
    destroy() {
      if (activeMediaRecorder && activeMediaRecorder.state !== 'inactive') {
        activeMediaRecorder.stop();
      }
    }
  };
}
