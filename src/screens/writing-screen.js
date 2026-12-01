/**
 * Phase 6 Stroke-Order Writing Screen (#/writing).
 * Integrates Hanzi Writer 3.7.2 with 3 modes (animation, faint-guide, no-guide),
 * 260x260 Mi-zi-ge grid, finger tracing, haptics + stroke hint on miss,
 * graceful fallback for unsupported characters, and review-log persistence.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { fetchHsk1Words } from '../core/deck.js';
import { createSpeechPlayer, triggerHaptic } from '../core/audio.js';
import { prefersReducedMotion } from '../ui/motion.js';
import {
  WRITING_MODES,
  buildCharacterCatalog,
  loadHanziWriterLibrary,
  fetchCharacterStrokeData,
  recordCharacterWritingQuiz
} from '../core/writing.js';

function createMiZiGeSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 260 260');
  svg.setAttribute('class', 'writing-grid-guides');
  svg.setAttribute('aria-hidden', 'true');

  const lines = [
    [130, 0, 130, 260],
    [0, 130, 260, 130],
    [0, 0, 260, 260],
    [260, 0, 0, 260]
  ];
  for (const [x1, y1, x2, y2] of lines) {
    const l = document.createElementNS(ns, 'line');
    l.setAttribute('x1', String(x1));
    l.setAttribute('y1', String(y1));
    l.setAttribute('x2', String(x2));
    l.setAttribute('y2', String(y2));
    l.setAttribute('class', 'writing-guide-line');
    svg.appendChild(l);
  }
  return svg;
}

function readCssColorVar(varName, fallback) {
  if (typeof getComputedStyle === 'undefined') return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return val || fallback;
}

export function createWritingScreen(options = {}) {
  const initialChar = options.initialChar || null;
  const loadWords = options.loadWords || (() => fetchHsk1Words());
  const loadWriter = options.loadWriter || (() => loadHanziWriterLibrary());
  const loadStrokeData = options.loadStrokeData || ((ch) => fetchCharacterStrokeData(ch));
  const speech = options.speech || createSpeechPlayer();

  const root = document.createElement('section');
  root.className = 'writing-screen';
  root.dataset.screen = '/writing';

  const modeBar = document.createElement('div');
  modeBar.className = 'writing-mode-group';
  modeBar.setAttribute('role', 'group');
  modeBar.setAttribute('aria-label', 'โหมดฝึกเขียนตัวจีน');

  const card = document.createElement('div');
  card.className = 'writing-card';

  const metaRow = document.createElement('div');
  metaRow.className = 'writing-meta';

  const charInfo = document.createElement('div');
  charInfo.className = 'writing-char-info';
  const charTitle = document.createElement('h1');
  charTitle.className = 'writing-char-title';
  const charSub = document.createElement('span');
  charSub.className = 'sub-meaning';
  charInfo.append(charTitle, charSub);

  const audioBtn = document.createElement('button');
  audioBtn.type = 'button';
  audioBtn.className = 'audio-btn';
  audioBtn.textContent = '🔊 ฟัง';
  metaRow.append(charInfo, audioBtn);

  const gridFrame = document.createElement('div');
  gridFrame.className = 'writing-grid-frame';
  gridFrame.dataset.testid = 'writing-grid-frame';

  const mountTarget = document.createElement('div');
  mountTarget.className = 'writing-target-mount';
  gridFrame.append(createMiZiGeSvg(), mountTarget);

  const statusBanner = document.createElement('div');
  statusBanner.className = 'writing-status-banner';
  statusBanner.dataset.testid = 'writing-status-banner';
  statusBanner.setAttribute('role', 'status');
  statusBanner.setAttribute('aria-live', 'polite');

  const navRow = document.createElement('div');
  navRow.className = 'writing-nav-row';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'secondary-action-btn';
  prevBtn.textContent = '← ก่อนหน้า';

  const replayBtn = document.createElement('button');
  replayBtn.type = 'button';
  replayBtn.className = 'primary-action-btn';
  replayBtn.dataset.testid = 'writing-replay-btn';
  replayBtn.textContent = 'เริ่มใหม่';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'secondary-action-btn';
  nextBtn.textContent = 'ถัดไป →';

  navRow.append(prevBtn, replayBtn, nextBtn);

  const strip = document.createElement('div');
  strip.className = 'char-strip';
  strip.setAttribute('aria-label', 'เลือกตัวอักษรจีน HSK 1');

  card.append(metaRow, gridFrame, statusBanner, navRow);
  root.append(modeBar, card, strip);

  let catalog = [];
  let currentIdx = 0;
  let activeMode = 'faint-guide';
  let writerInstance = null;
  let HanziWriterRef = null;
  let destroyed = false;

  function renderModeButtons() {
    modeBar.replaceChildren();
    for (const m of WRITING_MODES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pinyin-mode-btn';
      btn.dataset.writingMode = m.id;
      btn.setAttribute('aria-pressed', String(activeMode === m.id));
      btn.textContent = m.label;
      btn.addEventListener('click', () => {
        activeMode = m.id;
        renderModeButtons();
        mountActiveCharacter();
      });
      modeBar.appendChild(btn);
    }
  }

  function renderCharStrip() {
    strip.replaceChildren();
    // Render quick window of characters around currentIdx (plus full navigation via prev/next)
    const start = Math.max(0, currentIdx - 6);
    const end = Math.min(catalog.length, start + 24);
    for (let i = start; i < end; i += 1) {
      const item = catalog[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'char-pill-btn';
      btn.setAttribute('aria-pressed', String(i === currentIdx));
      btn.textContent = item.char;
      btn.addEventListener('click', () => {
        currentIdx = i;
        renderCharStrip();
        mountActiveCharacter();
      });
      strip.appendChild(btn);
    }
  }

  async function mountActiveCharacter() {
    if (!catalog.length) return;
    const item = catalog[currentIdx];
    charTitle.textContent = `${item.char} (${item.pinyin}) · ตัวที่ ${currentIdx + 1}/${catalog.length}`;
    charSub.textContent = `จากคำว่า "${item.sourceWord}" — ${item.thaiMeaning}`;
    mountTarget.replaceChildren();
    writerInstance = null;

    if (!HanziWriterRef) {
      statusBanner.textContent = 'กำลังโหลดระบบฝึกลำดับขีด...';
      try {
        HanziWriterRef = await loadWriter();
      } catch (err) {
        if (destroyed) return;
        statusBanner.textContent = err.message;
        return;
      }
    }
    if (destroyed) return;

    // Pre-verify stroke data so unsupported characters fail gracefully with a clear Thai message
    let strokeJson = null;
    try {
      strokeJson = await loadStrokeData(item.char);
    } catch {
      if (destroyed) return;
      const fallback = document.createElement('div');
      fallback.className = 'writing-fallback-msg';
      fallback.dataset.testid = 'writing-unsupported-msg';
      fallback.textContent = `ตัวอักษร "${item.char}" ยังไม่มีข้อมูลลำดับขีดในระบบ ลองกด "ถัดไป" เพื่อฝึกตัวอื่นได้เลยนะ`;
      mountTarget.replaceChildren(fallback);
      statusBanner.textContent = 'ไม่พบข้อมูลลำดับขีดของตัวอักษรนี้';
      return;
    }
    if (destroyed) return;

    const strokeColor = readCssColorVar('--text-primary', 'currentColor');
    const outlineColor = readCssColorVar('--border-subtle', 'gray');
    const highlightColor = readCssColorVar('--accent-primary', 'teal');
    const drawingColor = readCssColorVar('--accent-primary', 'teal');

    writerInstance = HanziWriterRef.create(mountTarget, item.char, {
      width: 260,
      height: 260,
      padding: 18,
      showCharacter: activeMode === 'animation',
      showOutline: activeMode !== 'no-guide',
      strokeColor,
      outlineColor,
      highlightColor,
      drawingColor,
      drawingWidth: 18,
      showHintAfterMisses: 1,
      highlightOnComplete: true,
      charDataLoader: (_ch, onComplete) => {
        onComplete(strokeJson);
      }
    });

    if (activeMode === 'animation') {
      statusBanner.textContent = 'กำลังเล่นลำดับขีดทีละเส้น — กด "เริ่มใหม่" เพื่อดูซ้ำ';
      writerInstance.animateCharacter();
    } else {
      statusBanner.textContent =
        activeMode === 'faint-guide'
          ? 'ใช้นิ้วหรือเมาส์ลากตามลำดับขีดบนตารางได้เลย'
          : 'โหมดท้าทาย! เขียนตัวอักษรจากความจำโดยไม่มีรอยจาง';

      writerInstance.quiz({
        showHintAfterMisses: 1,
        onMistake: (strokeData) => {
          triggerHaptic(18, { reducedMotion: prefersReducedMotion() });
          statusBanner.textContent = `ขีดที่ ${strokeData.strokeNum + 1} ยังไม่ตรงนะ — ดูเส้นไกด์ที่สว่างขึ้นแล้วลากตามเลย`;
        },
        onCorrectStroke: (strokeData) => {
          statusBanner.textContent = `เยี่ยม! ขีดที่ ${strokeData.strokeNum + 1} ถูกต้อง (เหลืออีก ${strokeData.strokesRemaining} ขีด)`;
        },
        onComplete: async (summaryData) => {
          triggerHaptic(12, { reducedMotion: prefersReducedMotion() });
          const misses = summaryData.totalMistakes || 0;
          await recordCharacterWritingQuiz({
            storage,
            char: item.char,
            totalMistakes: misses,
            mode: activeMode
          });
          if (destroyed) return;
          statusBanner.textContent =
            misses === 0
              ? `เขียน "${item.char}" ครบแม่นเป๊ะไร้ที่ติ! บันทึกผลลงระบบทบทวนแล้ว`
              : `เขียน "${item.char}" สำเร็จ! (พลาด ${misses} ครั้ง) บันทึกผลลงระบบทบทวนแล้ว`;
        }
      });
    }
  }

  audioBtn.addEventListener('click', () => {
    if (!catalog.length) return;
    const res = speech.speak(catalog[currentIdx].char, `write-${catalog[currentIdx].char}`);
    audioBtn.textContent = res.isSlow ? '🐢 ช้า' : '🔊 ฟัง';
  });

  prevBtn.addEventListener('click', () => {
    if (!catalog.length) return;
    currentIdx = (currentIdx - 1 + catalog.length) % catalog.length;
    renderCharStrip();
    mountActiveCharacter();
  });

  nextBtn.addEventListener('click', () => {
    if (!catalog.length) return;
    currentIdx = (currentIdx + 1) % catalog.length;
    renderCharStrip();
    mountActiveCharacter();
  });

  replayBtn.addEventListener('click', () => {
    mountActiveCharacter();
  });

  async function init() {
    renderModeButtons();
    statusBanner.textContent = 'กำลังโหลดรายการตัวอักษร HSK 1...';
    try {
      const words = await loadWords();
      if (destroyed) return;
      catalog = buildCharacterCatalog(words);
      if (initialChar) {
        const found = catalog.findIndex((c) => c.char === initialChar);
        if (found >= 0) currentIdx = found;
      }
      renderCharStrip();
      await mountActiveCharacter();
    } catch (err) {
      if (destroyed) return;
      statusBanner.textContent = `โหลดข้อมูลไม่สำเร็จ: ${err.message}`;
    }
  }

  const unsubTheme = events.on('theme:change', () => {
    if (!destroyed && catalog.length) mountActiveCharacter();
  });

  init();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      unsubTheme();
    }
  };
}
