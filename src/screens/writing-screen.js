/**
 * Phase 6 Stroke-Order Writing Screen (#/writing).
 * Integrates Hanzi Writer 3.7.2 with 3 modes (animation, faint-guide, no-guide),
 * 260x260 Mi-zi-ge grid, finger tracing, haptics + stroke hint on miss,
 * graceful fallback for unsupported characters, and review-log persistence.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import {
  HSK_LEVELS,
  fetchLevelWords,
  getSelectedHskLevel,
  setSelectedHskLevel
} from '../core/curriculum.js';
import { createSpeechPlayer, triggerHaptic } from '../core/audio.js';
import { prefersReducedMotion } from '../ui/motion.js';
import {
  WRITING_MODES,
  WRITING_LEVELS,
  normalizeWritingLevel,
  buildCharacterCatalog,
  loadHanziWriterLibrary,
  fetchCharacterStrokeData,
  recordCharacterWritingQuiz
} from '../core/writing.js';
import {
  createMiZiGeSvg,
  readCssColorVar
} from '../ui/components/state-cards.js';
import { setIconLabel } from '../ui/components/icons.js';
import { getHskWaterTheme } from '../ui/components/hanflow-brand.js';

export function createWritingScreen(options = {}) {
  const initialChar = options.initialChar || null;
  const customLoadWords = typeof options.loadWords === 'function' ? options.loadWords : null;
  const loadWriter = options.loadWriter || (() => loadHanziWriterLibrary());
  const loadStrokeData =
    options.loadStrokeData ||
    ((ch, lvl) => fetchCharacterStrokeData(ch, { level: lvl, fallbackAcrossLevels: true }));
  const speech = options.speech || createSpeechPlayer();

  const root = document.createElement('section');
  root.className = 'writing-screen';
  root.dataset.screen = '/writing';

  const levelBar = document.createElement('div');
  levelBar.className = 'level-switcher writing-level-bar';
  levelBar.setAttribute('role', 'group');
  levelBar.setAttribute('aria-label', 'เลือกระดับตัวอักษร HSK 1–6');

  const modeBar = document.createElement('div');
  modeBar.className = 'writing-mode-group';
  modeBar.setAttribute('role', 'group');
  modeBar.setAttribute('aria-label', 'โหมดฝึกเขียนตัวจีน');

  const searchRow = document.createElement('div');
  searchRow.className = 'writing-search-row';
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'writing-search-input';
  searchInput.dataset.testid = 'writing-search-input';
  searchInput.placeholder = 'ค้นหาตัวอักษร / พินอิน / ความหมายไทย...';
  searchInput.setAttribute('aria-label', 'ค้นหาตัวอักษรสำหรับฝึกเขียน');
  searchRow.appendChild(searchInput);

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
  audioBtn.setAttribute('aria-label', 'ฟังเสียงอ่านตัวอักษรนี้ แตะซ้ำเพื่อฟังช้าลง');
  setIconLabel(audioBtn, 'speaker', 'ฟัง', 16);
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
  prevBtn.setAttribute('aria-label', 'ตัวอักษรก่อนหน้า');
  prevBtn.textContent = '← ก่อนหน้า';

  const replayBtn = document.createElement('button');
  replayBtn.type = 'button';
  replayBtn.className = 'primary-action-btn';
  replayBtn.dataset.testid = 'writing-replay-btn';
  replayBtn.setAttribute('aria-label', 'เริ่มเขียนตัวอักษรนี้ใหม่');
  replayBtn.textContent = 'เริ่มใหม่';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'secondary-action-btn';
  nextBtn.setAttribute('aria-label', 'ตัวอักษรถัดไป');
  nextBtn.textContent = 'ถัดไป →';

  navRow.append(prevBtn, replayBtn, nextBtn);

  const strip = document.createElement('div');
  strip.className = 'char-strip';
  strip.setAttribute('aria-label', 'เลือกตัวอักษรจีน HSK 1–6');

  card.append(metaRow, gridFrame, statusBanner, navRow);
  root.append(levelBar, modeBar, searchRow, card, strip);

  let activeLevel = 1;
  let fullCatalog = [];
  let catalog = [];
  let currentIdx = 0;
  let activeMode = 'faint-guide';
  let writerInstance = null;
  let HanziWriterRef = null;
  let destroyed = false;

  function renderLevelButtons() {
    levelBar.replaceChildren();
    for (const lvl of WRITING_LEVELS) {
      const meta = HSK_LEVELS[lvl - 1];
      const water = getHskWaterTheme(lvl);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'level-chip';
      chip.dataset.writingLevel = String(lvl);
      chip.style.setProperty('--hsk-chip-bg', water.hex);
      chip.setAttribute('aria-pressed', String(lvl === activeLevel));
      chip.textContent = meta ? meta.code : `HSK ${lvl}`;
      chip.addEventListener('click', async () => {
        if (lvl === activeLevel) return;
        activeLevel = await setSelectedHskLevel(storage, lvl);
        events.emit('curriculum:levelChange', { level: activeLevel });
        searchInput.value = '';
        await loadLevelCatalog(activeLevel);
      });
      levelBar.appendChild(chip);
    }
  }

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

  function applySearchFilter() {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      catalog = fullCatalog;
    } else {
      catalog = fullCatalog.filter(
        (item) =>
          item.char.includes(q) ||
          item.sourceWord.includes(q) ||
          item.pinyin.toLowerCase().includes(q) ||
          item.thaiMeaning.toLowerCase().includes(q)
      );
    }
    currentIdx = 0;
    renderCharStrip();
    if (catalog.length === 0) {
      charTitle.textContent = `ไม่พบตัวอักษรที่ตรงกับ "${searchInput.value.trim()}"`;
      charSub.textContent = 'ลองค้นหาด้วยตัวอักษรจีน พินอิน หรือความหมายไทยอื่น';
      mountTarget.replaceChildren();
      statusBanner.textContent = 'ไม่พบตัวอักษรที่ตรงกับการค้นหา';
      return;
    }
    mountActiveCharacter();
  }

  function renderCharStrip() {
    strip.replaceChildren();
    if (!catalog.length) return;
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
    const lvlLabel = `HSK ${item.hskLevel || activeLevel}`;
    charTitle.textContent = `${item.char} (${item.pinyin}) · ${lvlLabel} · ตัวที่ ${currentIdx + 1}/${catalog.length}`;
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
      strokeJson = await loadStrokeData(item.char, item.hskLevel || activeLevel);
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
    setIconLabel(audioBtn, res.isSlow ? 'slow' : 'speaker', res.isSlow ? 'ช้า' : 'ฟัง', 16);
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

  searchInput.addEventListener('input', () => {
    applySearchFilter();
  });

  async function loadLevelCatalog(level, targetInitialChar = null) {
    activeLevel = normalizeWritingLevel(level);
    renderLevelButtons();
    statusBanner.textContent = `กำลังโหลดรายการตัวอักษร HSK ${activeLevel}...`;
    try {
      const words = customLoadWords ? await customLoadWords(activeLevel) : await fetchLevelWords(activeLevel);
      if (destroyed) return;
      fullCatalog = buildCharacterCatalog(words);
      catalog = fullCatalog;
      currentIdx = 0;

      if (targetInitialChar) {
        let found = catalog.findIndex((c) => c.char === targetInitialChar);
        if (found === -1 && !customLoadWords) {
          for (const lvl of WRITING_LEVELS) {
            if (lvl === activeLevel) continue;
            const lvlWords = await fetchLevelWords(lvl).catch(() => []);
            if (destroyed) return;
            const lvlCatalog = buildCharacterCatalog(lvlWords);
            const lvlIdx = lvlCatalog.findIndex((c) => c.char === targetInitialChar);
            if (lvlIdx >= 0) {
              activeLevel = lvl;
              renderLevelButtons();
              fullCatalog = lvlCatalog;
              catalog = lvlCatalog;
              found = lvlIdx;
              break;
            }
          }
        }
        if (found >= 0) {
          currentIdx = found;
        } else {
          fullCatalog.unshift({
            char: targetInitialChar,
            cardId: `char:${targetInitialChar}`,
            pinyin: '—',
            sourceWord: targetInitialChar,
            thaiMeaning: 'ตัวอักษรจากคลังคำศัพท์',
            radical: null,
            hskLevel: activeLevel
          });
          catalog = fullCatalog;
          currentIdx = 0;
        }
      }

      renderCharStrip();
      await mountActiveCharacter();
    } catch (err) {
      if (destroyed) return;
      statusBanner.textContent = `โหลดข้อมูลไม่สำเร็จ: ${err.message}`;
    }
  }

  async function init() {
    renderModeButtons();
    const savedLevel = await getSelectedHskLevel(storage);
    if (destroyed) return;
    await loadLevelCatalog(savedLevel, initialChar);
  }

  const unsubTheme = events.on('theme:change', () => {
    if (!destroyed && catalog.length) mountActiveCharacter();
  });

  const unsubLevel = events.on('curriculum:levelChange', ({ level }) => {
    if (destroyed) return;
    const norm = normalizeWritingLevel(level);
    if (norm !== activeLevel) {
      searchInput.value = '';
      loadLevelCatalog(norm);
    }
  });

  init();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      unsubTheme();
      unsubLevel();
    }
  };
}
