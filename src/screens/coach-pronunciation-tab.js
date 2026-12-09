/**
 * Pronunciation & Pitch Contour Tab controller (shared between Speak and Coach screens).
 * Handles just-in-time PDPA popup, real mic recording, YIN pitch extraction, and cleanup.
 */

import { speakChinese, triggerHaptic } from '../core/audio.js';
import {
  PDPA_CONSENT_BULLETS,
  consumeCoachQuota,
  deleteAllVoiceRecordings,
  deleteVoiceRecording,
  getVoiceConsentState,
  listVoiceRecordings,
  saveVoiceRecording,
  setVoiceConsent
} from '../core/coach.js';
import { PRONUNCIATION_DRILLS, assessPronunciation } from '../core/pronunciation.js';
import { decodeAudioBlobToPCM } from '../core/pitch-extractor.js';
import { renderPitchOverlayCard } from '../ui/components/pitch-overlay.js';
import { showDialog } from '../ui/components/dialog.js';
import { setIconLabel } from '../ui/components/icons.js';
import { prefersReducedMotion } from '../ui/motion.js';

function blobToBase64(blob) {
  return new Promise((resolve) => {
    if (!blob || typeof FileReader === 'undefined') {
      resolve('');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(typeof reader.result === 'string' ? reader.result.split(',')[1] || '' : '');
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(blob);
  });
}

function stopStreamTracks(stream) {
  if (stream && typeof stream.getTracks === 'function') {
    stream.getTracks().forEach((t) => t.stop());
  }
}

export function createPronunciationController({ storage, onChange, onError, onUsageUpdate }) {
  let consentState = { granted: false, declined: false, noticeVersion: null, updatedAt: null, needsConsent: true };
  let recordings = [];
  let selectedDrillIdx = 0;
  let lastAssessment = null;
  let isRecording = false;
  let activeMediaRecorder = null;
  let activeStream = null;
  let activeAnalyserCtx = null;
  let waveformRafId = null;
  let waveformBars = [];
  let cleanedUp = false;

  function stopWaveformMonitor() {
    if (waveformRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(waveformRafId);
    }
    waveformRafId = null;
    if (activeAnalyserCtx && typeof activeAnalyserCtx.close === 'function') {
      activeAnalyserCtx.close().catch(() => {});
    }
    activeAnalyserCtx = null;
  }

  function startWaveformMonitor(stream) {
    stopWaveformMonitor();
    if (prefersReducedMotion()) return;
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (typeof AudioCtx !== 'function' || typeof requestAnimationFrame !== 'function') return;
    try {
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      activeAnalyserCtx = ctx;
      const bins = new Uint8Array(analyser.frequencyBinCount);
      const step = () => {
        if (!isRecording || cleanedUp) {
          stopWaveformMonitor();
          return;
        }
        analyser.getByteFrequencyData(bins);
        for (let i = 0; i < waveformBars.length; i += 1) {
          const val = bins[Math.min(bins.length - 1, i * 2 + 1)] || 0;
          const scale = Math.max(0.18, Math.min(1, val / 220));
          waveformBars[i].style.transform = `scaleY(${scale.toFixed(2)})`;
        }
        waveformRafId = requestAnimationFrame(step);
      };
      waveformRafId = requestAnimationFrame(step);
    } catch {
      // AudioContext unavailable in headless/restricted environment
    }
  }

  async function init() {
    [consentState, recordings] = await Promise.all([
      getVoiceConsentState(storage),
      listVoiceRecordings(storage)
    ]);
  }

  async function promptVoiceConsent() {
    const accepted = await showDialog({
      title: 'ขออนุญาตบันทึกเสียงของคุณ',
      body: [...PDPA_CONSENT_BULLETS],
      accept: 'ยินยอม',
      decline: 'ไม่ยินยอม'
    });
    if (cleanedUp) return false;
    await setVoiceConsent(storage, accepted);
    consentState = await getVoiceConsentState(storage);
    onError('');
    onChange();
    return accepted;
  }

  async function runPronunciationAssessment({ audioBase64 = '', pcmSamples = null, sampleRate = 16000 } = {}) {
    if (cleanedUp) return;
    const drill = PRONUNCIATION_DRILLS[selectedDrillIdx];
    onError('');
    const quota = await consumeCoachQuota(storage, 'pronunciation');
    if (cleanedUp) return;
    if (!quota.allowed) {
      onError(quota.error);
      onChange();
      return;
    }
    if (onUsageUpdate) onUsageUpdate(quota.usage);

    const result = await assessPronunciation({
      targetHanzi: drill.hanzi,
      pinyinMarks: drill.pinyinMarks,
      pinyinNumbers: drill.pinyinNumbers,
      audioBase64,
      pcmSamples,
      sampleRate
    });
    if (cleanedUp) return;

    lastAssessment = result;
    if (result.mode !== 'unavailable' && typeof result.overallScore === 'number') {
      recordings = await saveVoiceRecording(storage, {
        id: `rec_${Date.now()}`,
        hanzi: drill.hanzi,
        score: result.overallScore,
        createdAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
      });
      if (cleanedUp) return;
    }
    triggerHaptic(15);
    onChange();
  }

  async function toggleRecording() {
    if (isRecording && activeMediaRecorder) {
      activeMediaRecorder.stop();
      isRecording = false;
      onChange();
      return;
    }

    if (!consentState.granted) {
      const accepted = await promptVoiceConsent();
      if (!accepted || cleanedUp) return;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      onError('อุปกรณ์หรือเบราว์เซอร์นี้ไม่รองรับการอัดเสียงผ่านไมโครโฟน');
      onChange();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (cleanedUp) {
        stopStreamTracks(stream);
        return;
      }
      const chunks = [];
      const recorder = new MediaRecorder(stream);
      activeStream = stream;
      activeMediaRecorder = recorder;
      isRecording = true;
      onError('');
      onChange();
      startWaveformMonitor(stream);

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = async () => {
        stopWaveformMonitor();
        stopStreamTracks(stream);
        if (activeStream === stream) activeStream = null;
        if (activeMediaRecorder === recorder) activeMediaRecorder = null;
        isRecording = false;
        if (cleanedUp) return;

        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        const [audioBase64, decoded] = await Promise.all([
          blobToBase64(blob),
          decodeAudioBlobToPCM(blob)
        ]);
        if (cleanedUp) return;

        await runPronunciationAssessment({
          audioBase64,
          pcmSamples: decoded?.samples || null,
          sampleRate: decoded?.sampleRate || 16000
        });
      };
      recorder.start();
    } catch (err) {
      isRecording = false;
      activeMediaRecorder = null;
      if (activeStream) {
        stopStreamTracks(activeStream);
        activeStream = null;
      }
      const denied = err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError';
      onError(
        denied
          ? 'ไม่ได้รับอนุญาตให้ใช้ไมโครโฟน กรุณาเปิดสิทธิ์ไมโครโฟนในการตั้งค่าเบราว์เซอร์แล้วลองใหม่'
          : 'ไม่สามารถเปิดไมโครโฟนได้ในขณะนี้ กรุณาตรวจสอบอุปกรณ์แล้วลองใหม่'
      );
      onChange();
    }
  }

  function renderInto(container) {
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
        onChange();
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
    setIconLabel(listenBtn, 'speaker', 'ฟังเสียงต้นแบบ', 18);
    listenBtn.addEventListener('click', () => speakChinese(drill.hanzi, { itemKey: `pron-${drill.hanzi}` }));

    const recBtn = document.createElement('button');
    recBtn.type = 'button';
    recBtn.className = `coach-primary-btn${isRecording ? ' is-recording' : ''}`;
    recBtn.dataset.testid = 'coach-record-btn';
    recBtn.disabled = consentState.declined;
    setIconLabel(recBtn, isRecording ? 'stop' : 'mic', isRecording ? 'หยุดและวิเคราะห์' : 'อัดเสียงวัดโทน', 18);
    recBtn.addEventListener('click', toggleRecording);

    btnRow.append(listenBtn, recBtn);
    targetCard.append(hz, py, btnRow);

    waveformBars = [];
    if (isRecording) {
      const wave = document.createElement('div');
      wave.className = 'rec-waveform';
      wave.dataset.testid = 'rec-waveform';
      wave.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 5; i += 1) {
        const bar = document.createElement('span');
        bar.className = 'waveform-bar';
        bar.style.transform = 'scaleY(0.25)';
        wave.appendChild(bar);
        waveformBars.push(bar);
      }
      targetCard.appendChild(wave);
    }

    if (consentState.declined) {
      const hintRow = document.createElement('div');
      hintRow.className = 'coach-consent-hint';
      hintRow.dataset.testid = 'coach-consent-hint';

      const hintText = document.createElement('span');
      hintText.textContent = 'ต้องยินยอมก่อนจึงอัดเสียงได้';

      const changeMindBtn = document.createElement('button');
      changeMindBtn.type = 'button';
      changeMindBtn.className = 'coach-reconsider-link';
      changeMindBtn.dataset.testid = 'coach-reconsider-consent-btn';
      changeMindBtn.textContent = 'เปลี่ยนใจ';
      changeMindBtn.addEventListener('click', () => promptVoiceConsent());

      hintRow.append(hintText, changeMindBtn);
      targetCard.appendChild(hintRow);
    }

    container.append(drillRow, targetCard);

    if (lastAssessment) {
      container.appendChild(renderPitchOverlayCard(lastAssessment));
    }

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
        const confirmed = await showDialog({
          title: 'ลบประวัติเสียงทั้งหมด?',
          body: 'ประวัติการวัดโทนเสียงทั้งหมดในเครื่องจะถูกลบถาวรและไม่สามารถกู้คืนได้',
          accept: 'ลบทั้งหมด',
          decline: 'ยกเลิก',
          tone: 'danger'
        });
        if (!confirmed || cleanedUp) return;
        recordings = await deleteAllVoiceRecordings(storage);
        lastAssessment = null;
        onChange();
      });
      recHead.append(title, delAll);
      recSection.appendChild(recHead);

      recordings.slice(0, 5).forEach((rec, idx) => {
        const row = document.createElement('div');
        row.className = 'coach-recording-row';
        row.style.setProperty('--stagger-idx', String(Math.min(idx, 7)));
        const info = document.createElement('span');
        info.textContent = `${rec.hanzi} · ${rec.score}% (${rec.createdAt})`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'coach-mini-del';
        del.textContent = 'ลบ';
        del.addEventListener('click', async () => {
          recordings = await deleteVoiceRecording(storage, rec.id);
          onChange();
        });
        row.append(info, del);
        recSection.appendChild(row);
      });

      container.appendChild(recSection);
    }
  }

  function cleanup() {
    cleanedUp = true;
    isRecording = false;
    stopWaveformMonitor();
    if (activeMediaRecorder && activeMediaRecorder.state !== 'inactive') {
      activeMediaRecorder.stop();
    }
    activeMediaRecorder = null;
    if (activeStream) {
      stopStreamTracks(activeStream);
      activeStream = null;
    }
  }

  return { init, renderInto, cleanup };
}
