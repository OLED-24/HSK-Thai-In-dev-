/**
 * Phase 11 Word Inspector Bottom Sheet.
 * Shows tone-colored ruby pinyin, meaning, TTS audio, Save-to-Deck action,
 * character radical breakdown, and per-character mnemonic text/image editor.
 */

import { speakChinese, triggerHaptic } from '../../core/audio.js';
import {
  buildWordFromSegment,
  getCharacterRadicals,
  getMnemonic,
  isSegmentInDeck,
  saveMnemonic,
  saveSegmentToDeck
} from '../../core/reader.js';
import { createRubyHanzi, createTonePinyinChips } from './ruby-pinyin.js';
import { createIcon } from './icons.js';

export function createReaderBottomSheet({ storage, vocabRadicalsByChar, onDeckUpdated }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'reader-sheet-backdrop';
  backdrop.hidden = true;

  const sheet = document.createElement('div');
  sheet.className = 'reader-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'รายละเอียดคำศัพท์และรากศัพท์');
  backdrop.appendChild(sheet);

  let currentSegment = null;
  let currentLevel = 1;
  let currentExample = null;
  let activeChar = '';

  function close() {
    backdrop.classList.remove('is-open');
    backdrop.hidden = true;
    currentSegment = null;
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  async function renderMnemonicEditor(container, char) {
    container.replaceChildren();
    const saved = await getMnemonic(storage, char);

    const label = document.createElement('label');
    label.className = 'reader-mnemonic-label';
    label.textContent = `คำช่วยจำสำหรับตัวอักษร「${char}」`;

    const textarea = document.createElement('textarea');
    textarea.className = 'reader-mnemonic-input';
    textarea.rows = 2;
    textarea.placeholder = 'เช่น เห็นรากศัพท์ 女+子 เหมือนแม่กอดลูก = ดี (好)';
    textarea.value = saved?.text || '';

    const imgRow = document.createElement('div');
    imgRow.className = 'reader-mnemonic-img-row';

    const imgInput = document.createElement('input');
    imgInput.type = 'url';
    imgInput.className = 'reader-mnemonic-url';
    imgInput.placeholder = 'ลิงก์ภาพช่วยจำ (URL) หรือเลือกไฟล์ภาพ';
    imgInput.value = saved?.imageUrl && !saved.imageUrl.startsWith('data:') ? saved.imageUrl : '';

    let pendingDataUrl = saved?.imageUrl || '';

    const fileLabel = document.createElement('label');
    fileLabel.className = 'reader-file-btn';
    fileLabel.textContent = '📎 รูปภาพ';
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;
    fileLabel.appendChild(fileInput);

    const preview = document.createElement('img');
    preview.className = 'reader-mnemonic-preview';
    preview.alt = `ภาพช่วยจำตัวอักษร ${char}`;
    if (pendingDataUrl) {
      preview.src = pendingDataUrl;
      preview.hidden = false;
    } else {
      preview.hidden = true;
    }

    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          pendingDataUrl = reader.result;
          preview.src = pendingDataUrl;
          preview.hidden = false;
        }
      };
      reader.readAsDataURL(file);
    });

    imgInput.addEventListener('input', () => {
      pendingDataUrl = imgInput.value.trim();
      if (pendingDataUrl) {
        preview.src = pendingDataUrl;
        preview.hidden = false;
      } else {
        preview.hidden = true;
      }
    });

    const saveRow = document.createElement('div');
    saveRow.className = 'reader-mnemonic-actions';

    const status = document.createElement('span');
    status.className = 'reader-mnemonic-status';
    status.setAttribute('role', 'status');

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'reader-secondary-btn';
    saveBtn.textContent = 'บันทึกคำช่วยจำ';
    saveBtn.addEventListener('click', async () => {
      await saveMnemonic(storage, char, {
        text: textarea.value,
        imageUrl: pendingDataUrl
      });
      triggerHaptic(12);
      status.textContent = 'บันทึกแล้ว ✓';
      setTimeout(() => {
        status.textContent = '';
      }, 1800);
    });

    imgRow.append(imgInput, fileLabel);
    saveRow.append(saveBtn, status);
    container.append(label, textarea, imgRow, preview, saveRow);
  }

  async function open(segment, hskLevel, passageExample = null) {
    currentSegment = segment;
    currentLevel = hskLevel;
    currentExample = passageExample;

    const word = buildWordFromSegment(segment, hskLevel, passageExample);
    const inDeck = await isSegmentInDeck(storage, segment, hskLevel);
    const radicals = getCharacterRadicals(segment, vocabRadicalsByChar);
    activeChar = radicals[0]?.char || '';

    sheet.replaceChildren();

    // Header row
    const header = document.createElement('div');
    header.className = 'reader-sheet-header';

    const wordHead = document.createElement('div');
    wordHead.className = 'reader-sheet-word';
    wordHead.append(createRubyHanzi(word), createTonePinyinChips(word));

    const headerActions = document.createElement('div');
    headerActions.className = 'reader-sheet-header-actions';

    const audioBtn = document.createElement('button');
    audioBtn.type = 'button';
    audioBtn.className = 'reader-icon-btn';
    audioBtn.setAttribute('aria-label', 'ฟังเสียงคำนี้');
    audioBtn.appendChild(createIcon('speaker', { size: 18 }));
    audioBtn.addEventListener('click', () => {
      speakChinese(segment.text, { itemKey: `reader-${segment.text}` });
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'reader-icon-btn';
    closeBtn.setAttribute('aria-label', 'ปิดหน้าต่างคำศัพท์');
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', close);

    headerActions.append(audioBtn, closeBtn);
    header.append(wordHead, headerActions);

    // Meaning block
    const meaningBox = document.createElement('div');
    meaningBox.className = 'reader-sheet-meaning';
    const th = document.createElement('p');
    th.className = 'reader-meaning-th';
    th.textContent = segment.thaiMeaning;
    const en = document.createElement('p');
    en.className = 'reader-meaning-en';
    en.textContent = segment.englishMeaning || '';
    meaningBox.append(th, en);

    // Save to Deck CTA
    const deckBtn = document.createElement('button');
    deckBtn.type = 'button';
    deckBtn.className = 'reader-primary-btn';
    deckBtn.dataset.testid = 'reader-save-deck-btn';
    deckBtn.textContent = inDeck ? 'อยู่ในเด็คทบทวนแล้ว ✓' : '＋ บันทึกเข้าเด็คทบทวน (FSRS)';
    deckBtn.disabled = inDeck;
    deckBtn.addEventListener('click', async () => {
      await saveSegmentToDeck({
        storage,
        segment: currentSegment,
        hskLevel: currentLevel,
        passageExample: currentExample
      });
      triggerHaptic(16);
      deckBtn.textContent = 'บันทึกแล้ว — พร้อมทบทวนรอบถัดไป ✓';
      deckBtn.disabled = true;
      if (onDeckUpdated) onDeckUpdated();
    });

    // Radical Breakdown & Mnemonics section
    const radSection = document.createElement('div');
    radSection.className = 'reader-radical-section';

    const radTitle = document.createElement('h3');
    radTitle.className = 'reader-section-title';
    radTitle.textContent = 'เจาะลึกรากศัพท์ & คำช่วยจำ';

    const charTabs = document.createElement('div');
    charTabs.className = 'reader-char-tabs';

    const radDetail = document.createElement('div');
    radDetail.className = 'reader-radical-detail';

    const mnemonicBox = document.createElement('div');
    mnemonicBox.className = 'reader-mnemonic-box';

    async function selectChar(info) {
      activeChar = info.char;
      for (const btn of charTabs.querySelectorAll('button')) {
        btn.setAttribute('aria-pressed', String(btn.dataset.char === activeChar));
      }
      radDetail.replaceChildren();
      const badge = document.createElement('span');
      badge.className = 'reader-radical-badge';
      badge.textContent = `รากศัพท์: ${info.radical}`;
      const desc = document.createElement('span');
      desc.className = 'reader-radical-desc';
      desc.textContent = info.meaningThai;
      const writeLink = document.createElement('a');
      writeLink.className = 'reader-write-link';
      writeLink.href = `#/writing?char=${encodeURIComponent(info.char)}`;
      writeLink.textContent = 'ฝึกคัดขีด →';
      radDetail.append(badge, desc, writeLink);
      await renderMnemonicEditor(mnemonicBox, info.char);
    }

    for (const info of radicals) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'reader-char-tab';
      tab.dataset.char = info.char;
      tab.setAttribute('aria-pressed', String(info.char === activeChar));
      tab.textContent = info.char;
      tab.addEventListener('click', () => selectChar(info));
      charTabs.appendChild(tab);
    }

    radSection.append(radTitle, charTabs, radDetail, mnemonicBox);
    sheet.append(header, meaningBox, deckBtn, radSection);

    if (radicals[0]) {
      await selectChar(radicals[0]);
    }

    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add('is-open'));
  }

  return { element: backdrop, open, close };
}
