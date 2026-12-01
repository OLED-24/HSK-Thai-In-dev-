/**
 * Phase 4 Tone Trainer core logic:
 * - Per-tone accuracy & 4x4 confusion matrix persisted via storage interface
 * - Weak-spot detector returning the tone pairs the learner confuses most
 * - 10-question minimal-pair / onset-matched drill generator from HSK 1 words
 * - Short, kind Thai immediate feedback
 */

import { deriveToneNumber, TONE_META } from './tones.js';
import { fetchHsk1Words } from './deck.js';

export const TONE_STATS_KEY = 'tones.stats';
export const DRILL_QUESTION_COUNT = 10;

const DEFAULT_PAIR_ORDER = Object.freeze([
  [2, 3],
  [1, 4],
  [1, 2],
  [1, 3],
  [2, 4],
  [3, 4]
]);

const TONE_TIPS_THAI = Object.freeze({
  1: 'เสียง 1 (ˉ) ลากสูงคงที่ เหมือนเสียงร้องโน้ตสูงยาวๆ',
  2: 'เสียง 2 (ˊ) พุ่งขึ้นจากกลางไปสูง เหมือนถามสั้นๆ ว่า "หา?"',
  3: 'เสียง 3 (ˇ) กดต่ำลงแล้วช้อนขึ้นคล้ายเสียงเอกต่ำลึก',
  4: 'เสียง 4 (ˋ) ทิ้งดิ่งลงเร็วและชัด เหมือนพูดสั้นๆ อย่างมั่นใจ'
});

export function createEmptyToneStats() {
  return {
    perTone: {
      1: { attempts: 0, correct: 0 },
      2: { attempts: 0, correct: 0 },
      3: { attempts: 0, correct: 0 },
      4: { attempts: 0, correct: 0 }
    },
    confusion: {
      1: { 1: 0, 2: 0, 3: 0, 4: 0 },
      2: { 1: 0, 2: 0, 3: 0, 4: 0 },
      3: { 1: 0, 2: 0, 3: 0, 4: 0 },
      4: { 1: 0, 2: 0, 3: 0, 4: 0 }
    }
  };
}

export function sanitizeToneStats(raw) {
  const clean = createEmptyToneStats();
  if (!raw || typeof raw !== 'object') return clean;

  for (const t of [1, 2, 3, 4]) {
    const pt = raw.perTone?.[t];
    if (pt && typeof pt === 'object') {
      clean.perTone[t].attempts = Math.max(0, Number(pt.attempts) || 0);
      clean.perTone[t].correct = Math.max(0, Number(pt.correct) || 0);
    }
    for (const c of [1, 2, 3, 4]) {
      const val = raw.confusion?.[t]?.[c];
      clean.confusion[t][c] = Math.max(0, Number(val) || 0);
    }
  }
  return clean;
}

/**
 * Pure update recording whether `expectedTone` (1..4) was identified as `chosenTone` (1..4).
 */
export function recordToneAttempt(stats, expectedTone, chosenTone) {
  if (![1, 2, 3, 4].includes(expectedTone) || ![1, 2, 3, 4].includes(chosenTone)) {
    throw new RangeError('Tone numbers in drill must be 1, 2, 3, or 4');
  }
  const next = sanitizeToneStats(stats);
  next.perTone[expectedTone].attempts += 1;
  if (expectedTone === chosenTone) {
    next.perTone[expectedTone].correct += 1;
  }
  next.confusion[expectedTone][chosenTone] += 1;
  return next;
}

/**
 * Computes percentage accuracy (0..100, or null if untested) for tones 1..4.
 */
export function getToneAccuracy(stats) {
  const safe = sanitizeToneStats(stats);
  const result = {};
  for (const t of [1, 2, 3, 4]) {
    const { attempts, correct } = safe.perTone[t];
    result[t] = attempts > 0 ? Math.round((correct / attempts) * 100) : null;
  }
  return result;
}

/**
 * Returns unordered tone pairs `[tA, tB]` sorted from most-confused to least-confused.
 */
export function getWeakTonePairs(stats) {
  const safe = sanitizeToneStats(stats);

  return DEFAULT_PAIR_ORDER.map(([a, b], defaultRank) => {
    const abMistakes = safe.confusion[a][b] + safe.confusion[b][a];
    const pairAttempts = safe.perTone[a].attempts + safe.perTone[b].attempts;
    const pairErrors =
      pairAttempts - (safe.perTone[a].correct + safe.perTone[b].correct);
    const errorRate = pairAttempts > 0 ? pairErrors / pairAttempts : 0;

    return {
      pair: [a, b],
      mistakes: abMistakes,
      errorRate: Math.round(errorRate * 1000) / 1000,
      defaultRank
    };
  }).sort((x, y) => {
    if (y.mistakes !== x.mistakes) return y.mistakes - x.mistakes;
    if (y.errorRate !== x.errorRate) return y.errorRate - x.errorRate;
    return x.defaultRank - y.defaultRank;
  });
}

function extractOnsetGroup(pinyinNumSyllable) {
  const clean = pinyinNumSyllable.toLowerCase().replace(/[1-5]$/, '');
  if (/^(zh|ch|sh|r)/.test(clean)) return 'retroflex';
  if (/^[jqx]/.test(clean)) return 'palatal';
  if (/^[zcs]/.test(clean)) return 'sibilant';
  if (/^[bpmf]/.test(clean)) return 'labial';
  if (/^[dtnl]/.test(clean)) return 'alveolar';
  if (/^[gkh]/.test(clean)) return 'velar';
  return 'glide';
}

/**
 * Builds a 10-question minimal-pair drill weighted toward the learner's weakest tone pairs.
 */
export function buildToneDrillQuestions(words, stats, count = DRILL_QUESTION_COUNT, rng = Math.random) {
  const singleSyllablePool = words
    .filter((w) => {
      const syls = w.pinyinNumbers.trim().split(/\s+/);
      if (syls.length !== 1) return false;
      const t = deriveToneNumber(syls[0]);
      return t >= 1 && t <= 4;
    })
    .map((word) => {
      const syl = word.pinyinNumbers.trim();
      return {
        word,
        tone: deriveToneNumber(syl),
        onsetGroup: extractOnsetGroup(syl)
      };
    });

  const byTone = { 1: [], 2: [], 3: [], 4: [] };
  for (const item of singleSyllablePool) {
    byTone[item.tone].push(item);
  }

  const weakPairs = getWeakTonePairs(stats);
  // Weight top 2 weak pairs heavily (70% of drill), cycling remaining pairs for variety
  const pairSchedule = [];
  for (let i = 0; i < count; i += 1) {
    if (i % 3 === 0) pairSchedule.push(weakPairs[0].pair);
    else if (i % 3 === 1) pairSchedule.push(weakPairs[1].pair);
    else pairSchedule.push(weakPairs[i % weakPairs.length].pair);
  }

  const usedWordIds = new Set();
  const questions = [];

  for (let i = 0; i < count; i += 1) {
    const [toneA, toneB] = pairSchedule[i];
    const targetTone = rng() < 0.5 ? toneA : toneB;
    const contrastTone = targetTone === toneA ? toneB : toneA;

    const candidates = byTone[targetTone].filter((c) => !usedWordIds.has(c.word.id));
    const pool = candidates.length > 0 ? candidates : byTone[targetTone];
    const picked = pool[Math.floor(rng() * pool.length)];
    usedWordIds.add(picked.word.id);

    const sameOnsetContrast = byTone[contrastTone].filter(
      (c) => c.onsetGroup === picked.onsetGroup
    );
    const contrastPool =
      sameOnsetContrast.length > 0 ? sameOnsetContrast : byTone[contrastTone];
    const contrast = contrastPool[Math.floor(rng() * contrastPool.length)];

    questions.push({
      index: i,
      pair: [toneA, toneB],
      targetWord: picked.word,
      targetTone,
      contrastWord: contrast.word,
      contrastTone
    });
  }

  return questions;
}

/**
 * Generates immediate, short, kind Thai feedback for a tone drill answer.
 */
export function buildToneFeedbackThai(question, chosenTone) {
  const { targetWord, targetTone, contrastWord, contrastTone } = question;
  const targetMeta = TONE_META[targetTone];
  const chosenMeta = TONE_META[chosenTone];
  const isCorrect = chosenTone === targetTone;

  if (isCorrect) {
    return {
      correct: true,
      headline: `เก่งมาก! "${targetWord.hanzi.simplified}" (${targetWord.pinyinMarks}) คือ${targetMeta.labelThai} ${targetMeta.markSymbol}`,
      detail: `แปลว่า "${targetWord.thaiMeaning}" · เทียบคู่กับ "${contrastWord.hanzi.simplified}" (${contrastWord.pinyinMarks} · เสียง ${contrastTone})`
    };
  }

  return {
    correct: false,
    headline: `นิดเดียว! คำนี้คือ "${targetWord.hanzi.simplified}" (${targetWord.pinyinMarks}) ${targetMeta.labelThai} ${targetMeta.markSymbol} (ไม่ใช่${chosenMeta.labelThai})`,
    detail: `${TONE_TIPS_THAI[targetTone]} · เทียบกับ "${contrastWord.hanzi.simplified}" (${contrastWord.pinyinMarks})`
  };
}

export function createToneTrainerService({ storage, loadWords = () => fetchHsk1Words(), rng = Math.random }) {
  async function getStats() {
    const raw = await storage.get(TONE_STATS_KEY, null);
    return sanitizeToneStats(raw);
  }

  async function submitAttempt(expectedTone, chosenTone) {
    const current = await getStats();
    const updated = recordToneAttempt(current, expectedTone, chosenTone);
    await storage.set(TONE_STATS_KEY, updated);
    return updated;
  }

  async function createDrill(count = DRILL_QUESTION_COUNT) {
    const [words, stats] = await Promise.all([loadWords(), getStats()]);
    const questions = buildToneDrillQuestions(words, stats, count, rng);
    return {
      questions,
      stats,
      weakPairs: getWeakTonePairs(stats),
      accuracy: getToneAccuracy(stats)
    };
  }

  return { getStats, submitAttempt, createDrill };
}
