/**
 * Global HSK 1–9 Dictionary Screen (#/dictionary).
 * Search & filter 11,000 words by Hanzi, Pinyin, Thai, English, HSK level, tone, and radical.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { HSK_LEVELS, formatHskCode } from '../core/curriculum.js';
import { TONE_META } from '../core/tones.js';
import { createSpeechPlayer, triggerHaptic } from '../core/audio.js';
import { createReviewStore } from '../core/review-log.js';
import { prefersReducedMotion } from '../ui/motion.js';
import {
  DICTIONARY_PAGE_SIZE,
  loadAllHskWords,
  collectTopRadicals,
  searchDictionary,
  saveDictionaryWordToDeck
} from '../core/dictionary.js';
import { createRubyHanzi } from '../ui/components/ruby-pinyin.js';
import {
  createLoadingCard,
  createEmptyStateCard,
  createErrorStateCard
} from '../ui/components/state-cards.js';
import { getHskWaterTheme } from '../ui/components/hanflow-brand.js';
import { setIconLabel } from '../ui/components/icons.js';

export function createDictionaryScreen(options = {}) {
  const loadWords = options.loadWords || (() => loadAllHskWords());
  const speech = options.speech || createSpeechPlayer();

  const root = document.createElement('section');
  root.className = 'dictionary-screen';
  root.dataset.screen = '/dictionary';

  let destroyed = false;
  let allWords = [];
  let topRadicals = [];
  let deckWordIds = new Set();
  let searchTimer = null;

  let filters = {
    query: '',
    level: 'all',
    tone: 'all',
    radical: 'all',
    limit: DICTIONARY_PAGE_SIZE
  };

  const header = document.createElement('header');
  header.className = 'dict-header';
  const title = document.createElement('h1');
  title.className = 'dict-title';
  title.textContent = 'พจนานุกรม HSK 1–9';
  const subtitle = document.createElement('p');
  subtitle.className = 'dict-subtitle';
  subtitle.textContent = 'ค้นหาคำศัพท์ทั้งหมด 11,000 คำ จากภาษาจีน พินอิน ไทย หรืออังกฤษ';
  header.append(title, subtitle);

  const controlsCard = document.createElement('div');
  controlsCard.className = 'dict-controls-card';

  const searchWrap = document.createElement('div');
  searchWrap.className = 'dict-search-wrap';
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'dict-search-input';
  searchInput.dataset.testid = 'dict-search-input';
  searchInput.placeholder = 'พิมพ์คำจีน, nihao, พินอิน, ภาษาไทย หรือ English...';
  searchInput.setAttribute('aria-label', 'ค้นหาในพจนานุกรม HSK 1–9');

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'dict-clear-btn';
  clearBtn.textContent = 'ล้าง';
  clearBtn.hidden = true;
  searchWrap.append(searchInput, clearBtn);

  const levelBar = document.createElement('div');
  levelBar.className = 'dict-chip-row';
  levelBar.setAttribute('role', 'group');
  levelBar.setAttribute('aria-label', 'กรองตามระดับ HSK');

  const toneBar = document.createElement('div');
  toneBar.className = 'dict-chip-row';
  toneBar.setAttribute('role', 'group');
  toneBar.setAttribute('aria-label', 'กรองตามเสียงวรรณยุกต์');

  const radicalRow = document.createElement('div');
  radicalRow.className = 'dict-radical-row';
  const radicalLabel = document.createElement('label');
  radicalLabel.className = 'dict-radical-label';
  radicalLabel.htmlFor = 'dict-radical-select';
  radicalLabel.textContent = 'รากศัพท์:';
  const radicalSelect = document.createElement('select');
  radicalSelect.id = 'dict-radical-select';
  radicalSelect.className = 'dict-radical-select';
  radicalSelect.dataset.testid = 'dict-radical-select';
  radicalRow.append(radicalLabel, radicalSelect);

  controlsCard.append(searchWrap, levelBar, toneBar, radicalRow);

  const statusRow = document.createElement('div');
  statusRow.className = 'dict-status-row';
  statusRow.dataset.testid = 'dict-status-row';

  const resultsList = document.createElement('div');
  resultsList.className = 'dict-results-list';
  resultsList.dataset.testid = 'dict-results-list';

  const loadMoreBtn = document.createElement('button');
  loadMoreBtn.type = 'button';
  loadMoreBtn.className = 'secondary-action-btn';
  loadMoreBtn.dataset.testid = 'dict-load-more-btn';
  loadMoreBtn.textContent = `แสดงเพิ่มอีก ${DICTIONARY_PAGE_SIZE} คำ`;
  loadMoreBtn.hidden = true;

  function renderFilterChips() {
    levelBar.replaceChildren();
    const allLevelBtn = document.createElement('button');
    allLevelBtn.type = 'button';
    allLevelBtn.className = 'dict-filter-chip';
    allLevelBtn.dataset.dictLevel = 'all';
    allLevelBtn.setAttribute('aria-pressed', String(filters.level === 'all'));
    allLevelBtn.textContent = 'ทั้งหมด';
    allLevelBtn.addEventListener('click', () => {
      filters.level = 'all';
      filters.limit = DICTIONARY_PAGE_SIZE;
      renderFilterChips();
      renderResults();
    });
    levelBar.appendChild(allLevelBtn);

    for (const meta of HSK_LEVELS) {
      const water = getHskWaterTheme(meta.level);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dict-filter-chip';
      btn.dataset.dictLevel = String(meta.level);
      btn.style.setProperty('--chip-accent', water.hex);
      btn.setAttribute('aria-pressed', String(filters.level === meta.level));
      btn.textContent = meta.code;
      btn.addEventListener('click', () => {
        filters.level = meta.level;
        filters.limit = DICTIONARY_PAGE_SIZE;
        renderFilterChips();
        renderResults();
      });
      levelBar.appendChild(btn);
    }

    toneBar.replaceChildren();
    const allToneBtn = document.createElement('button');
    allToneBtn.type = 'button';
    allToneBtn.className = 'dict-filter-chip';
    allToneBtn.setAttribute('aria-pressed', String(filters.tone === 'all'));
    allToneBtn.textContent = 'ทุกเสียง';
    allToneBtn.addEventListener('click', () => {
      filters.tone = 'all';
      filters.limit = DICTIONARY_PAGE_SIZE;
      renderFilterChips();
      renderResults();
    });
    toneBar.appendChild(allToneBtn);

    for (const toneNum of [1, 2, 3, 4, 5]) {
      const meta = TONE_META[toneNum];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dict-filter-chip';
      btn.dataset.dictTone = String(toneNum);
      btn.style.setProperty('--chip-tone-color', meta.colorToken);
      btn.setAttribute('aria-pressed', String(filters.tone === toneNum));
      btn.textContent = `${meta.markSymbol} ${meta.labelThai}`;
      btn.addEventListener('click', () => {
        filters.tone = toneNum;
        filters.limit = DICTIONARY_PAGE_SIZE;
        renderFilterChips();
        renderResults();
      });
      toneBar.appendChild(btn);
    }
  }

  function renderRadicalOptions() {
    radicalSelect.replaceChildren();
    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = 'ทุกรากศัพท์ (ทั้งหมด)';
    radicalSelect.appendChild(allOpt);

    for (const rad of topRadicals) {
      const opt = document.createElement('option');
      opt.value = rad.radical;
      opt.textContent = rad.meaningThai
        ? `${rad.radical} — ${rad.meaningThai} (${rad.count} คำ)`
        : `${rad.radical} (${rad.count} คำ)`;
      radicalSelect.appendChild(opt);
    }
    radicalSelect.value = filters.radical;
  }

  function createWordCard(word) {
    const card = document.createElement('article');
    card.className = 'dict-word-card';
    card.dataset.wordId = word.id;

    const topRow = document.createElement('div');
    topRow.className = 'dict-word-top';

    const rubyWrap = createRubyHanzi(word);
    const lvl = word.hsk3Level ?? word.hsk2Level ?? 1;
    const badge = document.createElement('span');
    badge.className = 'hsk-pill';
    badge.textContent = formatHskCode(lvl);

    topRow.append(rubyWrap, badge);

    const thaiEl = document.createElement('p');
    thaiEl.className = 'dict-thai-meaning';
    thaiEl.textContent = word.thaiMeaning;

    const engEl = document.createElement('p');
    engEl.className = 'dict-eng-meaning';
    const pos = word.partOfSpeech ? ` · ${word.partOfSpeech}` : '';
    const rad = Array.isArray(word.radicals) && word.radicals[0]
      ? ` · รากศัพท์ ${word.radicals[0].radical} (${word.radicals[0].meaningThai})`
      : '';
    engEl.textContent = `${word.englishMeaning}${pos}${rad}`;

    card.append(topRow, thaiEl, engEl);

    if (word.example && word.example.hanzi) {
      const exBox = document.createElement('div');
      exBox.className = 'dict-example';
      const exHz = document.createElement('span');
      exHz.className = 'dict-example-hanzi';
      exHz.lang = 'zh-CN';
      exHz.textContent = word.example.hanzi;
      const exTh = document.createElement('span');
      exTh.className = 'dict-example-thai';
      exTh.textContent = word.example.thai;
      exBox.append(exHz, exTh);
      card.appendChild(exBox);
    }

    const actions = document.createElement('div');
    actions.className = 'dict-word-actions';

    const speakBtn = document.createElement('button');
    speakBtn.type = 'button';
    speakBtn.className = 'dict-action-btn';
    speakBtn.dataset.sfx = 'none';
    setIconLabel(speakBtn, 'speaker', 'ฟัง', 16);
    speakBtn.setAttribute('aria-label', `ฟังเสียงคำว่า ${word.hanzi.simplified}`);
    speakBtn.addEventListener('click', () => {
      const res = speech.speak(word.audioRef?.text || word.hanzi.simplified, `dict:${word.id}`);
      setIconLabel(speakBtn, res.isSlow ? 'slow' : 'speaker', res.isSlow ? 'ช้า' : 'ฟัง', 16);
    });

    const firstHanzi = [...(word.hanzi?.simplified || '')][0] || '';
    const writeLink = document.createElement('a');
    writeLink.className = 'dict-action-btn';
    writeLink.href = `#/writing?char=${encodeURIComponent(firstHanzi)}`;
    setIconLabel(writeLink, 'write', 'คัดอักษร', 16);

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'dict-action-btn is-save';
    const isSaved = deckWordIds.has(word.id);
    saveBtn.dataset.saved = String(isSaved);
    saveBtn.textContent = isSaved ? '✓ อยู่ในเด็ค' : '+ เข้าเด็ค';
    saveBtn.disabled = isSaved;
    saveBtn.addEventListener('click', async () => {
      saveBtn.disabled = true;
      await saveDictionaryWordToDeck({ storage, word });
      deckWordIds.add(word.id);
      triggerHaptic(12, { reducedMotion: prefersReducedMotion() });
      saveBtn.dataset.saved = 'true';
      saveBtn.textContent = '✓ อยู่ในเด็ค';
      events.emit('deck:updated', { addedFromDictionary: word.id });
    });

    actions.append(speakBtn, writeLink, saveBtn);
    card.appendChild(actions);
    return card;
  }

  function renderResults() {
    const { total, items, hasMore } = searchDictionary(allWords, filters);
    statusRow.textContent =
      total > 0
        ? `พบ ${total.toLocaleString('th-TH')} คำ (แสดง ${items.length} คำ)`
        : 'ไม่พบคำศัพท์ที่ตรงกับตัวกรอง';

    resultsList.replaceChildren();
    if (items.length === 0) {
      resultsList.appendChild(
        createEmptyStateCard(
          'ไม่พบคำศัพท์ที่ค้นหา',
          'ลองเปลี่ยนคำค้นหา ลบตัวกรองเสียงวรรณยุกต์ หรือเลือกระดับ HSK เป็น "ทั้งหมด"'
        )
      );
      loadMoreBtn.hidden = true;
      return;
    }

    const frag = document.createDocumentFragment();
    for (const word of items) {
      frag.appendChild(createWordCard(word));
    }
    resultsList.appendChild(frag);
    loadMoreBtn.hidden = !hasMore;
  }

  searchInput.addEventListener('input', () => {
    clearBtn.hidden = !searchInput.value;
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      filters.query = searchInput.value;
      filters.limit = DICTIONARY_PAGE_SIZE;
      renderResults();
    }, 120);
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearBtn.hidden = true;
    filters.query = '';
    filters.limit = DICTIONARY_PAGE_SIZE;
    renderResults();
    searchInput.focus();
  });

  radicalSelect.addEventListener('change', () => {
    filters.radical = radicalSelect.value;
    filters.limit = DICTIONARY_PAGE_SIZE;
    renderResults();
  });

  loadMoreBtn.addEventListener('click', () => {
    filters.limit += DICTIONARY_PAGE_SIZE;
    renderResults();
  });

  async function init() {
    root.replaceChildren(header, createLoadingCard('กำลังโหลดคลังคำศัพท์ HSK 1–9 (11,000 คำ)...'));
    try {
      const reviewStore = createReviewStore(storage);
      const [words, cardsMap] = await Promise.all([
        loadWords(),
        reviewStore.getCardsMap().catch(() => ({}))
      ]);
      if (destroyed) return;
      allWords = words;
      deckWordIds = new Set(Object.keys(cardsMap || {}));
      topRadicals = collectTopRadicals(allWords, 30);

      root.replaceChildren(header, controlsCard, statusRow, resultsList, loadMoreBtn);
      renderFilterChips();
      renderRadicalOptions();
      renderResults();
    } catch (err) {
      if (destroyed) return;
      root.replaceChildren(
        header,
        createErrorStateCard(
          'โหลดพจนานุกรมไม่สำเร็จ',
          err.message,
          () => init()
        )
      );
    }
  }

  init();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      if (searchTimer) clearTimeout(searchTimer);
    }
  };
}
