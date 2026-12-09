import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';
import {
  WRITING_LEVELS,
  getStrokePackUrl,
  normalizeWritingLevel,
  fetchCharacterStrokeData
} from '../src/core/writing.js';
import {
  STUDY_MODES,
  buildClozePrompt,
  createDeckService
} from '../src/core/deck.js';
import {
  stripPinyinToneMarks,
  collectTopRadicals,
  searchDictionary,
  saveDictionaryWordToDeck
} from '../src/core/dictionary.js';
import { createFlashcardElement } from '../src/ui/components/flashcard-view.js';
import { PLANNED_SPECS } from '../src/screens/routes.js';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const CJK_REGEX = /[\u4e00-\u9fff]/;

function installMiniDom() {
  const prevDoc = globalThis.document;
  const makeNode = (tag) => {
    const node = {
      tagName: String(tag).toUpperCase(),
      className: '',
      textContent: '',
      lang: '',
      href: '',
      type: '',
      hidden: false,
      disabled: false,
      children: [],
      dataset: {},
      style: {},
      attributes: {},
      setAttribute(k, v) {
        this.attributes[k] = String(v);
      },
      getAttribute(k) {
        return this.attributes[k] ?? null;
      },
      addEventListener() {},
      append(...items) {
        for (const it of items) {
          if (typeof it === 'string') {
            this.children.push({ nodeType: 3, textContent: it });
          } else if (it) {
            this.children.push(it);
          }
        }
      },
      appendChild(it) {
        this.append(it);
        return it;
      }
    };
    return node;
  };
  globalThis.document = {
    createElement: (tag) => makeNode(tag),
    createTextNode: (text) => ({ nodeType: 3, textContent: String(text) })
  };
  return () => {
    globalThis.document = prevDoc;
  };
}

function collectText(node) {
  if (!node) return '';
  if (node.nodeType === 3) return node.textContent || '';
  const own = node.children?.length ? '' : node.textContent || '';
  const kids = (node.children || []).map(collectText).join(' ');
  return `${own} ${kids}`.trim();
}

test('writing HSK 1-6: all HSK 1-6 stroke packs exist and cover every character in hsk1-hsk6', async () => {
  assert.deepEqual(WRITING_LEVELS, [1, 2, 3, 4, 5, 6]);
  assert.equal(normalizeWritingLevel(7), 6);
  assert.equal(getStrokePackUrl(4), './data/hsk4-strokes.json');

  for (const lvl of WRITING_LEVELS) {
    const words = JSON.parse(await fs.readFile(path.join(ROOT_DIR, `data/hsk${lvl}.json`), 'utf8'));
    const strokes = JSON.parse(
      await fs.readFile(path.join(ROOT_DIR, `data/hsk${lvl}-strokes.json`), 'utf8')
    );

    for (const w of words) {
      for (const ch of w.hanzi.simplified) {
        if (!CJK_REGEX.test(ch)) continue;
        assert.ok(
          strokes[ch] && Array.isArray(strokes[ch].strokes) && strokes[ch].strokes.length > 0,
          `Missing stroke data for HSK ${lvl} character "${ch}"`
        );
      }
    }
  }
});

test('writing HSK 1-6: fetchCharacterStrokeData requests level pack and falls back across levels', async () => {
  const requestedUrls = [];
  const mockFetch = async (url) => {
    requestedUrls.push(url);
    if (url.endsWith('hsk3-strokes.json')) {
      return { ok: true, json: async () => ({}) };
    }
    if (url.endsWith('hsk2-strokes.json')) {
      return { ok: true, json: async () => ({ 懂: { strokes: ['M 0 0'] } }) };
    }
    return { ok: false, status: 404 };
  };

  const data = await fetchCharacterStrokeData('懂', mockFetch, {
    level: 3,
    fallbackAcrossLevels: true
  });
  assert.deepEqual(data, { strokes: ['M 0 0'] });
  assert.equal(requestedUrls[0], './data/hsk3-strokes.json');
  assert.ok(requestedUrls.includes('./data/hsk2-strokes.json'));
});

test('study recall modes: persists studyMode, builds Cloze prompts, and renders all 4 front-face modes', async () => {
  const storage = createStorage(createMemoryStorageAdapter('phase18_study_modes'));
  const sampleWord = {
    id: 'hsk1-001',
    hanzi: { simplified: '爱' },
    pinyinNumbers: 'ai4',
    pinyinMarks: 'ài',
    thaiMeaning: 'รัก',
    englishMeaning: 'love',
    hsk2Level: 1,
    hsk3Level: 1,
    partOfSpeech: 'verb',
    example: {
      hanzi: '我爱学习汉语。',
      pinyin: 'wǒ ài xué xí hàn yǔ.',
      thai: 'ฉันรักการเรียนภาษาจีน'
    },
    audioRef: { type: 'tts', lang: 'zh-CN', text: '爱' },
    radicals: [{ radical: '爪', meaningThai: 'กรงเล็บ' }],
    reviewed: 'human'
  };
  const noExampleWord = {
    ...sampleWord,
    id: 'hsk2-099',
    hanzi: { simplified: '帮助' },
    pinyinNumbers: 'bang1 zhu4',
    pinyinMarks: 'bāng zhù',
    thaiMeaning: 'ช่วยเหลือ',
    example: null
  };

  const deck = createDeckService({
    storage,
    loadWords: async () => [sampleWord]
  });

  assert.equal(STUDY_MODES.length, 4);
  assert.equal(await deck.getStudyMode(), 'cn-to-th');
  assert.equal(await deck.setStudyMode('cloze'), 'cloze');
  assert.equal(await deck.getStudyMode(), 'cloze');
  assert.equal(await deck.setStudyMode('invalid-mode'), 'cn-to-th');

  const clozeEx = buildClozePrompt(sampleWord);
  assert.equal(clozeEx.hasExample, true);
  assert.equal(clozeEx.maskedHanzi, '我＿＿＿学习汉语。');
  assert.equal(clozeEx.thaiClue, 'ฉันรักการเรียนภาษาจีน');

  const clozeFallback = buildClozePrompt(noExampleWord);
  assert.equal(clozeFallback.hasExample, false);
  assert.equal(clozeFallback.charCount, 2);
  assert.equal(clozeFallback.thaiClue, 'ช่วยเหลือ');

  const restoreDom = installMiniDom();
  try {
    const thToCn = createFlashcardElement({
      word: sampleWord,
      pinyinMode: 'always',
      studyMode: 'th-to-cn',
      tapRevealed: false,
      isFlipped: false,
      onFlip: () => {},
      onSpeakWord: () => ({ isSlow: false }),
      onSpeakExample: () => ({ isSlow: false }),
      onRevealPinyin: () => {}
    });
    const thFrontText = collectText(thToCn.front);
    assert.ok(thFrontText.includes('รัก'));
    assert.equal(thFrontText.includes('我爱学习汉语'), false);

    const audioOnly = createFlashcardElement({
      word: sampleWord,
      pinyinMode: 'always',
      studyMode: 'audio-only',
      tapRevealed: false,
      isFlipped: false,
      onFlip: () => {},
      onSpeakWord: () => ({ isSlow: false }),
      onSpeakExample: () => ({ isSlow: false }),
      onRevealPinyin: () => {}
    });
    const audioFrontText = collectText(audioOnly.front);
    assert.ok(audioFrontText.includes('ฟังเสียง'));
    assert.equal(audioFrontText.includes('รัก'), false);

    const clozeCard = createFlashcardElement({
      word: sampleWord,
      pinyinMode: 'hidden',
      studyMode: 'cloze',
      tapRevealed: false,
      isFlipped: false,
      onFlip: () => {},
      onSpeakWord: () => ({ isSlow: false }),
      onSpeakExample: () => ({ isSlow: false }),
      onRevealPinyin: () => {}
    });
    const clozeFrontText = collectText(clozeCard.front);
    assert.ok(clozeFrontText.includes('＿＿＿'));
    assert.ok(clozeFrontText.includes('ฉันรักการเรียนภาษาจีน'));
    assert.equal(clozeFrontText.includes('我爱学习汉语'), false);
  } finally {
    restoreDom();
  }
});

test('global HSK 1-9 dictionary: searches 11,000 words by Hanzi, plain Pinyin, Thai, level, tone, radical and saves to deck', async () => {
  const levels = [
    'data/hsk1.json',
    'data/hsk2.json',
    'data/hsk3.json',
    'data/hsk4.json',
    'data/hsk5.json',
    'data/hsk6.json',
    'data/hsk7-9.json'
  ];
  const allWords = (
    await Promise.all(
      levels.map(async (rel) => JSON.parse(await fs.readFile(path.join(ROOT_DIR, rel), 'utf8')))
    )
  ).flat();

  assert.equal(allWords.length, 11000);
  assert.equal(stripPinyinToneMarks('Nǐ hǎo'), 'ni hao');

  // Plain pinyin search across HSK 1-9
  const pyRes = searchDictionary(allWords, { query: 'nihao', limit: 20 });
  assert.ok(pyRes.total >= 1);
  assert.equal(pyRes.items[0].hanzi.simplified, '你好');

  // Level + Tone + Radical combined filtering
  const topRads = collectTopRadicals(allWords, 20);
  assert.ok(topRads.length === 20);

  const hsk7Res = searchDictionary(allWords, { level: 7, tone: 4, limit: 10 });
  assert.ok(hsk7Res.total > 0);
  assert.ok(hsk7Res.items.every((w) => (w.hsk3Level ?? w.hsk2Level) === 7));

  const targetRad = topRads[0].radical;
  const radRes = searchDictionary(allWords, { radical: targetRad, limit: 10 });
  assert.ok(radRes.total > 0);
  assert.ok(radRes.items.every((w) => w.radicals.some((r) => r.radical === targetRad)));

  // Save an HSK 7-9 word from dictionary into an HSK 1 deck and verify it appears in study session
  const storage = createStorage(createMemoryStorageAdapter('phase18_dict_save'));
  const hsk1Words = allWords.filter((w) => w.hsk3Level === 1);
  const hsk7Word = hsk7Res.items[0];
  const saved = await saveDictionaryWordToDeck({ storage, word: hsk7Word, clock: () => 1000 });
  assert.equal(saved.alreadySaved, false);

  const deck = createDeckService({
    storage,
    loadWords: async () => hsk1Words,
    clock: () => 1000,
    sessionLimit: 10
  });
  const session = await deck.loadSession(20);
  assert.ok(session.queue.some((item) => item.word.id === hsk7Word.id));

  // Verify route registration & sw.js lazy stroke caching
  assert.ok(PLANNED_SPECS.some((spec) => spec.path === '/dictionary'));
  const swText = await fs.readFile(path.join(ROOT_DIR, 'sw.js'), 'utf8');
  assert.ok(swText.includes('./src/screens/dictionary-screen.js'));
  assert.ok(swText.includes('-strokes'));
});
