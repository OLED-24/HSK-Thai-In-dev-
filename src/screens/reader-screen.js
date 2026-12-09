/**
 * Phase 11 Graded Reader Screen (#/reader).
 * Displays pre-segmented short texts per HSK 1–6 level, tap-to-inspect word bottom sheet,
 * Save-to-Deck FSRS integration, radical breakdown, and per-character mnemonics.
 */

import { storage } from '../core/storage.js';
import { speakChinese } from '../core/audio.js';
import { HSK_LEVELS, getSelectedHskLevel, setSelectedHskLevel } from '../core/curriculum.js';
import { fetchHsk1Words } from '../core/deck.js';
import { fetchReaderTexts } from '../core/reader.js';
import { createReaderBottomSheet } from '../ui/components/reader-sheet.js';
import { createIcon } from '../ui/components/icons.js';
import {
  createSkeletonCard,
  createEmptyStateCard,
  createErrorStateCard
} from '../ui/components/state-cards.js';

export function createReaderScreen(options = {}) {
  const loadTexts = options.loadTexts || (() => fetchReaderTexts());
  const loadHsk1 = options.loadHsk1 || (() => fetchHsk1Words());

  const root = document.createElement('section');
  root.className = 'reader-screen';
  root.dataset.screen = '/reader';

  let destroyed = false;
  let activeLoader = null;
  let allTexts = [];
  let activeLevel = 1;
  let showPinyinInline = false;
  let showTranslation = false;
  const vocabRadicalsByChar = new Map();

  const sheet = createReaderBottomSheet({
    storage,
    vocabRadicalsByChar
  });

  function getPassagePlainText(passage) {
    return passage.paragraphs
      .map((para) => para.map((seg) => seg.text).join(''))
      .join(' ');
  }

  function clearLoader() {
    if (activeLoader && typeof activeLoader._destroyEnso === 'function') {
      activeLoader._destroyEnso();
    }
    activeLoader = null;
  }

  function render() {
    clearLoader();
    root.replaceChildren();

    const header = document.createElement('header');
    header.className = 'reader-header';
    const h1 = document.createElement('h1');
    h1.className = 'reader-title';
    h1.textContent = 'อ่านจีนตามระดับ & รากศัพท์';
    const sub = document.createElement('p');
    sub.className = 'reader-subtitle';
    sub.textContent = 'แตะคำไหนก็ได้เพื่อดูพินอิน รากศัพท์ คำช่วยจำ และบันทึกเข้าเด็คทบทวน';
    header.append(h1, sub);
    root.appendChild(header);

    // Level Switcher (HSK 1-6)
    const levelBar = document.createElement('div');
    levelBar.className = 'level-switcher';
    levelBar.setAttribute('role', 'group');
    levelBar.setAttribute('aria-label', 'เลือกระดับบทอ่าน HSK');
    for (const meta of HSK_LEVELS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-chip';
      btn.dataset.readerLevel = String(meta.level);
      btn.setAttribute('aria-pressed', String(meta.level === activeLevel));
      btn.textContent = meta.code;
      btn.addEventListener('click', async () => {
        activeLevel = await setSelectedHskLevel(storage, meta.level);
        showTranslation = false;
        render();
      });
      levelBar.appendChild(btn);
    }
    root.appendChild(levelBar);

    const passage = allTexts.find((t) => t.hskLevel === activeLevel);
    if (!passage) {
      root.appendChild(
        createEmptyStateCard(
          `ยังไม่มีบทอ่านระดับ ${activeLevel === 7 ? 'HSK 7-9' : `HSK ${activeLevel}`}`,
          'ลองเลือกระดับ HSK อื่นด้านบนเพื่อฝึกอ่านได้เลย'
        )
      );
      root.appendChild(sheet.element);
      return;
    }

    // Passage Card
    const card = document.createElement('article');
    card.className = 'reader-card';
    card.dataset.testid = 'reader-passage-card';

    const cardHead = document.createElement('div');
    cardHead.className = 'reader-card-head';

    const titleWrap = document.createElement('div');
    const titleHz = document.createElement('h2');
    titleHz.className = 'reader-passage-hanzi';
    titleHz.lang = 'zh-CN';
    titleHz.textContent = passage.titleHanzi;
    const titleTh = document.createElement('p');
    titleTh.className = 'reader-passage-thai';
    titleTh.textContent = `${passage.titleThai} · HSK ${passage.hskLevel}`;
    titleWrap.append(titleHz, titleTh);

    const listenBtn = document.createElement('button');
    listenBtn.type = 'button';
    listenBtn.className = 'reader-icon-btn';
    listenBtn.dataset.sfx = 'none';
    listenBtn.setAttribute('aria-label', 'ฟังเสียงทั้งบทความ');
    listenBtn.appendChild(createIcon('speaker', { size: 18 }));
    listenBtn.addEventListener('click', () => {
      speakChinese(getPassagePlainText(passage), { itemKey: `passage-${passage.id}` });
    });

    cardHead.append(titleWrap, listenBtn);

    // Controls bar (inline pinyin toggle + translation toggle)
    const controls = document.createElement('div');
    controls.className = 'reader-controls';

    const pinyinToggle = document.createElement('button');
    pinyinToggle.type = 'button';
    pinyinToggle.className = 'reader-toggle-btn';
    pinyinToggle.setAttribute('aria-pressed', String(showPinyinInline));
    pinyinToggle.textContent = showPinyinInline ? 'ซ่อนพินอินบนข้อความ' : 'แสดงพินอินบนข้อความ';
    pinyinToggle.addEventListener('click', () => {
      showPinyinInline = !showPinyinInline;
      render();
    });

    const transToggle = document.createElement('button');
    transToggle.type = 'button';
    transToggle.className = 'reader-toggle-btn';
    transToggle.setAttribute('aria-pressed', String(showTranslation));
    transToggle.textContent = showTranslation ? 'ซ่อนคำแปลไทย' : 'ดูคำแปลไทย';
    transToggle.addEventListener('click', () => {
      showTranslation = !showTranslation;
      render();
    });

    controls.append(pinyinToggle, transToggle);

    // Pre-segmented paragraphs
    const body = document.createElement('div');
    body.className = 'reader-body';
    body.lang = 'zh-CN';

    const passageExample = {
      hanzi: getPassagePlainText(passage).slice(0, 60),
      pinyin: passage.titlePinyin,
      thai: passage.translationThai
    };

    for (const para of passage.paragraphs) {
      const p = document.createElement('p');
      p.className = 'reader-paragraph';

      for (const seg of para) {
        if (seg.isPunctuation) {
          const punct = document.createElement('span');
          punct.className = 'reader-punct';
          punct.textContent = seg.text;
          p.appendChild(punct);
          continue;
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'reader-word-token';
        btn.dataset.wordText = seg.text;
        btn.setAttribute('aria-label', `${seg.text} (${seg.pinyinMarks}) — แตะเพื่อดูความหมาย`);

        if (showPinyinInline) {
          const ruby = document.createElement('ruby');
          const base = document.createElement('span');
          base.textContent = seg.text;
          const rt = document.createElement('rt');
          rt.className = 'reader-inline-rt';
          rt.textContent = seg.pinyinMarks;
          ruby.append(base, rt);
          btn.appendChild(ruby);
        } else {
          btn.textContent = seg.text;
        }

        btn.addEventListener('click', () => {
          sheet.open(seg, passage.hskLevel, passageExample);
        });
        p.appendChild(btn);
      }

      body.appendChild(p);
    }

    card.append(cardHead, controls, body);

    if (showTranslation && passage.translationThai) {
      const transBox = document.createElement('div');
      transBox.className = 'reader-translation';
      transBox.textContent = passage.translationThai;
      card.appendChild(transBox);
    }

    root.append(card, sheet.element);
  }

  async function init() {
    clearLoader();
    root.replaceChildren(createSkeletonCard({ rows: 5, label: 'กำลังโหลดบทอ่านตามระดับ...' }));
    try {
      const [texts, level, hsk1] = await Promise.all([
        loadTexts(),
        getSelectedHskLevel(storage),
        loadHsk1().catch(() => [])
      ]);
      if (destroyed) return;
      allTexts = texts;
      activeLevel = level;

      for (const w of hsk1) {
        if (w?.hanzi?.simplified?.length === 1 && Array.isArray(w.radicals) && w.radicals[0]) {
          vocabRadicalsByChar.set(w.hanzi.simplified, w.radicals[0]);
        }
      }

      render();
    } catch (err) {
      if (destroyed) return;
      root.replaceChildren(
        createErrorStateCard({
          title: 'โหลดบทอ่านไม่สำเร็จ',
          message: err?.message || 'ไม่สามารถเปิดไฟล์บทอ่านได้',
          onRetry: init
        })
      );
    }
  }

  init();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      clearLoader();
      sheet.close();
    }
  };
}
