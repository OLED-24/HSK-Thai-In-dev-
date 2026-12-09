/**
 * Curriculum & Multi-Level Registry (HSK 1 to HSK 7-9).
 * Centralizes per-level vocabulary & lesson paths, lazy caching, confidence metadata,
 * and active level persistence.
 */

export const SELECTED_LEVEL_KEY = 'curriculum.selectedLevel';

export const VOCAB_SOURCE_METADATA = Object.freeze({
  datasetName: 'HanFlow HSK 1–9 Community Vocabulary Pack (v2026.12)',
  referenceStandard: 'อ้างอิงแนวทาง New HSK 3.0 (มาตรฐานปี 2021: 500/772/973/1,000/1,071/1,140/5,636 คำ)',
  disclaimerThai:
    'ชุดคำศัพท์ปัจจุบันแบ่งเป็น 300/200/500/1,000/1,600/1,800/5,600 คำ (รวม 11,000 คำ) ซึ่งอยู่ระหว่างการตรวจทานและปรับเทียบให้ตรงกับรายการมาตรฐานทางการปี 2021'
});

export const HSK_LEVELS = Object.freeze([
  {
    level: 1,
    code: 'HSK 1',
    titleThai: 'พื้นฐานเริ่มต้น',
    vocabPath: './data/hsk1.json',
    lessonsPath: './data/lessons-hsk1-unit1.json',
    examDurationSec: 15 * 60,
    wordCount: 300,
    officialHsk3WordCount: 500,
    confidenceLevel: 'medium',
    confidenceLabelThai: 'ตรวจทานบางส่วน (146/300 คำมีตัวอย่างจริง)'
  },
  {
    level: 2,
    code: 'HSK 2',
    titleThai: 'ชีวิตประจำวัน',
    vocabPath: './data/hsk2.json',
    lessonsPath: './data/lessons-hsk2.json',
    examDurationSec: 20 * 60,
    wordCount: 200,
    officialHsk3WordCount: 772,
    confidenceLevel: 'draft',
    confidenceLabelThai: 'ฉบับร่าง (ตรวจทานคำเริ่มต้น 14/200 คำ)'
  },
  {
    level: 3,
    code: 'HSK 3',
    titleThai: 'ระดับกลางต้น',
    vocabPath: './data/hsk3.json',
    lessonsPath: './data/lessons-hsk3.json',
    examDurationSec: 25 * 60,
    wordCount: 500,
    officialHsk3WordCount: 973,
    confidenceLevel: 'draft',
    confidenceLabelThai: 'ฉบับร่าง (ตรวจทานคำเริ่มต้น 14/500 คำ)'
  },
  {
    level: 4,
    code: 'HSK 4',
    titleThai: 'ระดับกลาง',
    vocabPath: './data/hsk4.json',
    lessonsPath: './data/lessons-hsk4.json',
    examDurationSec: 30 * 60,
    wordCount: 1000,
    officialHsk3WordCount: 1000,
    confidenceLevel: 'draft',
    confidenceLabelThai: 'ฉบับร่าง (ตรวจทานคำเริ่มต้น 10/1,000 คำ)'
  },
  {
    level: 5,
    code: 'HSK 5',
    titleThai: 'ระดับสูงต้น',
    vocabPath: './data/hsk5.json',
    lessonsPath: './data/lessons-hsk5.json',
    examDurationSec: 35 * 60,
    wordCount: 1600,
    officialHsk3WordCount: 1071,
    confidenceLevel: 'draft',
    confidenceLabelThai: 'ฉบับร่าง (ตรวจทานคำเริ่มต้น 15/1,600 คำ)'
  },
  {
    level: 6,
    code: 'HSK 6',
    titleThai: 'ระดับสูง',
    vocabPath: './data/hsk6.json',
    lessonsPath: './data/lessons-hsk6.json',
    examDurationSec: 40 * 60,
    wordCount: 1800,
    officialHsk3WordCount: 1140,
    confidenceLevel: 'draft',
    confidenceLabelThai: 'ฉบับร่าง (ตรวจทานคำเริ่มต้น 10/1,800 คำ)'
  },
  {
    level: 7,
    code: 'HSK 7-9',
    titleThai: 'ระดับสูงพิเศษ',
    vocabPath: './data/hsk7-9.json',
    lessonsPath: './data/lessons-hsk7-9.json',
    examDurationSec: 45 * 60,
    wordCount: 5600,
    officialHsk3WordCount: 5636,
    confidenceLevel: 'draft',
    confidenceLabelThai: 'ฉบับร่าง (ตรวจทานคำเริ่มต้น 13/5,600 คำ)'
  }
]);

const vocabCache = new Map();
const lessonCache = new Map();

export function normalizeHskLevel(level) {
  const n = Number(level);
  if (Number.isInteger(n) && n >= 1 && n <= 7) return n;
  return 1;
}

export function formatHskCode(level) {
  const lvl = normalizeHskLevel(level);
  return lvl === 7 ? 'HSK 7-9' : `HSK ${lvl}`;
}

export function getLevelMeta(level) {
  const lvl = normalizeHskLevel(level);
  return HSK_LEVELS[lvl - 1];
}

export function resolveLevelFromLessonId(lessonId) {
  if (typeof lessonId !== 'string') return 1;
  const match = /^hsk([1-7])-/i.exec(lessonId.trim());
  return match ? Number(match[1]) : 1;
}

export async function fetchLevelWords(level, fetcher = globalThis.fetch) {
  const meta = getLevelMeta(level);
  if (fetcher === globalThis.fetch && vocabCache.has(meta.level)) {
    return vocabCache.get(meta.level);
  }
  const res = await fetcher(meta.vocabPath);
  if (!res.ok) {
    throw new Error(`โหลดคำศัพท์ ${meta.code} ไม่สำเร็จ (HTTP ${res.status})`);
  }
  const data = await res.json();
  if (fetcher === globalThis.fetch) {
    vocabCache.set(meta.level, data);
  }
  return data;
}

export async function fetchLevelLessons(level, fetcher = globalThis.fetch) {
  const meta = getLevelMeta(level);
  if (fetcher === globalThis.fetch && lessonCache.has(meta.level)) {
    return lessonCache.get(meta.level);
  }
  const res = await fetcher(meta.lessonsPath);
  if (!res.ok) {
    throw new Error(`โหลดบทเรียน ${meta.code} ไม่สำเร็จ (HTTP ${res.status})`);
  }
  const data = await res.json();
  if (fetcher === globalThis.fetch) {
    lessonCache.set(meta.level, data);
  }
  return data;
}

export async function getSelectedHskLevel(storage) {
  const saved = await storage.get(SELECTED_LEVEL_KEY, 1);
  return normalizeHskLevel(saved);
}

export async function setSelectedHskLevel(storage, level) {
  const lvl = normalizeHskLevel(level);
  await storage.set(SELECTED_LEVEL_KEY, lvl);
  return lvl;
}
