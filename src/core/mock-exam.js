/**
 * Phase 10f Pure Timed Mock Exam Engine (HSK 1–6).
 * Generates 3-section exams (Listening, Reading, Writing) from real vocabulary,
 * tracks countdown timer deterministically, computes HSK 300-point score breakdown,
 * and builds a detailed review list of wrong answers.
 */

import { normalizePinyinInput } from './lesson-engine.js';
import { getLevelMeta } from './curriculum.js';

export const EXAM_HISTORY_KEY = 'exam.history';
export const PASSING_SCORE_300 = 180;

export const EXAM_SECTIONS = Object.freeze([
  { id: 'listening', labelThai: 'การฟัง (听力)' },
  { id: 'reading', labelThai: 'การอ่าน (阅读)' },
  { id: 'writing', labelThai: 'การเขียน (书写)' }
]);

function pickDistractors(words, excludeWord, count = 3, startOffset = 0) {
  const out = [];
  const total = words.length;
  for (let i = 0; i < total && out.length < count; i += 1) {
    const candidate = words[(startOffset + i * 7) % total];
    if (candidate.id === excludeWord.id) continue;
    if (
      out.some(
        (w) =>
          w.thaiMeaning === candidate.thaiMeaning ||
          w.hanzi.simplified === candidate.hanzi.simplified
      )
    ) {
      continue;
    }
    out.push(candidate);
  }
  return out;
}

function rotateArray(items, shift) {
  if (items.length === 0) return [];
  const offset = ((shift % items.length) + items.length) % items.length;
  return [...items.slice(offset), ...items.slice(0, offset)];
}

/**
 * Deterministically builds a 3-section timed HSK mock exam from validated words.
 */
export function buildMockExam({
  level = 1,
  words = [],
  durationSec,
  questionsPerSection = 4,
  seedOffset = 0
}) {
  if (!Array.isArray(words) || words.length < questionsPerSection * 3) {
    throw new Error(`Not enough vocabulary words to build HSK ${level} mock exam`);
  }

  const meta = getLevelMeta(level);
  const effectiveDuration = Number.isFinite(durationSec) && durationSec > 0
    ? durationSec
    : meta.examDurationSec;

  const stride = Math.max(1, Math.floor(words.length / (questionsPerSection * 3)));
  const pickWord = (idx) => words[(seedOffset + idx * stride) % words.length];

  const questions = [];

  // Section 1: Listening (TTS audio -> 4 choices)
  for (let i = 0; i < questionsPerSection; i += 1) {
    const w = pickWord(i);
    const distractors = pickDistractors(words, w, 3, i + 3);
    const label = (item) => `${item.hanzi.simplified} (${item.thaiMeaning})`;
    const choices = rotateArray([label(w), ...distractors.map(label)], level + i);
    questions.push({
      id: `exam-hsk${meta.level}-L${i + 1}`,
      section: 'listening',
      type: 'listening_choice',
      wordId: w.id,
      promptThai: 'ฟังเสียงแล้วเลือกคำศัพท์ที่ได้ยิน',
      audioText: w.hanzi.simplified,
      choices,
      answer: label(w),
      answerDisplay: `${w.hanzi.simplified} (${w.pinyinMarks}) — ${w.thaiMeaning}`,
      reasonThai: `เสียงที่ได้ยินคือ ${w.hanzi.simplified} (${w.pinyinMarks}) แปลว่า ${w.thaiMeaning}`
    });
  }

  // Section 2: Reading (Hanzi & Pinyin comprehension -> 4 choices)
  for (let i = 0; i < questionsPerSection; i += 1) {
    const w = pickWord(questionsPerSection + i);
    const distractors = pickDistractors(words, w, 3, questionsPerSection + i + 5);
    const choices = rotateArray(
      [w.thaiMeaning, ...distractors.map((d) => d.thaiMeaning)],
      level + i + 1
    );
    questions.push({
      id: `exam-hsk${meta.level}-R${i + 1}`,
      section: 'reading',
      type: 'reading_choice',
      wordId: w.id,
      promptThai: `คำว่า "${w.hanzi.simplified}" (${w.pinyinMarks}) มีความหมายตรงกับข้อใด?`,
      promptHanzi: w.hanzi.simplified,
      promptPinyin: w.pinyinMarks,
      choices,
      answer: w.thaiMeaning,
      answerDisplay: w.thaiMeaning,
      reasonThai: `${w.hanzi.simplified} (${w.pinyinMarks}) หมายถึง ${w.thaiMeaning}`
    });
  }

  // Section 3: Writing (alternating Pinyin typing & Sentence ordering)
  for (let i = 0; i < questionsPerSection; i += 1) {
    const w = pickWord(questionsPerSection * 2 + i);
    if (i % 2 === 0) {
      questions.push({
        id: `exam-hsk${meta.level}-W${i + 1}`,
        section: 'writing',
        type: 'type_pinyin',
        wordId: w.id,
        promptThai: `พิมพ์พินอินของคำว่า "${w.hanzi.simplified}" (${w.thaiMeaning})`,
        promptHanzi: w.hanzi.simplified,
        hintThai: 'พิมพ์แบบมีวรรณยุกต์หรือตัวเลขโทนก็ได้ (เช่น ni3 hao3)',
        acceptedPinyin: [w.pinyinNumbers, w.pinyinMarks],
        answerDisplay: `${w.pinyinMarks} (${w.pinyinNumbers})`,
        reasonThai: `${w.hanzi.simplified} อ่านว่า ${w.pinyinMarks} (${w.pinyinNumbers})`
      });
    } else {
      const answerTokens = ['我们', '一起', '学习', w.hanzi.simplified];
      const tileBank = [w.hanzi.simplified, '学习', '我们', '一起'];
      questions.push({
        id: `exam-hsk${meta.level}-W${i + 1}`,
        section: 'writing',
        type: 'sentence_order',
        wordId: w.id,
        promptThai: `เรียงคำให้เป็นประโยคว่า "พวกเรามาเรียนคำว่า ${w.hanzi.simplified} ด้วยกัน"`,
        tileBank,
        answerTokens,
        answerDisplay: answerTokens.join(''),
        reasonThai: `ประโยคที่ถูกต้องคือ ${answerTokens.join('')} (我们 + 一起 + 学习 + ${w.hanzi.simplified})`
      });
    }
  }

  return {
    id: `mock-hsk${meta.level}-${seedOffset}`,
    level: meta.level,
    code: meta.code,
    durationSec: effectiveDuration,
    questions
  };
}

export function createExamSession(exam, startedAtMs = Date.now()) {
  return {
    exam,
    startedAt: startedAtMs,
    deadlineAt: startedAtMs + exam.durationSec * 1000,
    answers: {},
    submitted: false,
    timedOut: false
  };
}

export function getRemainingSeconds(session, nowMs = Date.now()) {
  if (!session || session.submitted) return 0;
  return Math.max(0, Math.ceil((session.deadlineAt - nowMs) / 1000));
}

export function isExamExpired(session, nowMs = Date.now()) {
  return getRemainingSeconds(session, nowMs) <= 0;
}

export function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function setExamAnswer(session, questionId, answer) {
  if (session.submitted) return session;
  return {
    ...session,
    answers: {
      ...session.answers,
      [questionId]: answer
    }
  };
}

function gradeQuestion(question, userAnswer) {
  if (question.type === 'listening_choice' || question.type === 'reading_choice') {
    const val = typeof userAnswer === 'string' ? userAnswer.trim() : '';
    return {
      correct: val === question.answer,
      userAnswerDisplay: val || 'ไม่ได้ตอบ'
    };
  }
  if (question.type === 'type_pinyin') {
    const raw = typeof userAnswer === 'string' ? userAnswer.trim() : '';
    const norm = normalizePinyinInput(raw);
    const ok =
      norm.length > 0 &&
      question.acceptedPinyin.some((cand) => normalizePinyinInput(cand) === norm);
    return {
      correct: ok,
      userAnswerDisplay: raw || 'ไม่ได้ตอบ'
    };
  }
  if (question.type === 'sentence_order') {
    const tokens = Array.isArray(userAnswer) ? userAnswer : [];
    const ok =
      tokens.length === question.answerTokens.length &&
      tokens.every((t, idx) => t === question.answerTokens[idx]);
    return {
      correct: ok,
      userAnswerDisplay: tokens.length > 0 ? tokens.join('') : 'ไม่ได้ตอบ'
    };
  }
  return { correct: false, userAnswerDisplay: 'ไม่ได้ตอบ' };
}

/**
 * Pure grading function producing section breakdown (300-point HSK scale) and wrong-answer review.
 */
export function gradeMockExam(session, nowMs = Date.now()) {
  const { exam, answers, startedAt, deadlineAt } = session;
  const timedOut = nowMs >= deadlineAt;
  const elapsedSeconds = Math.min(
    exam.durationSec,
    Math.max(0, Math.round((nowMs - startedAt) / 1000))
  );

  const sectionBuckets = {};
  for (const sec of EXAM_SECTIONS) {
    sectionBuckets[sec.id] = {
      id: sec.id,
      labelThai: sec.labelThai,
      correct: 0,
      total: 0,
      scoreOutOf100: 0
    };
  }

  const wrongAnswers = [];
  let totalCorrect = 0;

  for (const q of exam.questions) {
    const bucket = sectionBuckets[q.section];
    bucket.total += 1;
    const graded = gradeQuestion(q, answers[q.id]);
    if (graded.correct) {
      bucket.correct += 1;
      totalCorrect += 1;
    } else {
      wrongAnswers.push({
        questionId: q.id,
        section: q.section,
        sectionLabelThai: bucket.labelThai,
        promptThai: q.promptThai,
        promptHanzi: q.promptHanzi || q.audioText || '',
        userAnswerDisplay: graded.userAnswerDisplay,
        rightAnswerDisplay: q.answerDisplay,
        reasonThai: q.reasonThai,
        wordId: q.wordId
      });
    }
  }

  let scoreOutOf300 = 0;
  for (const sec of EXAM_SECTIONS) {
    const b = sectionBuckets[sec.id];
    b.scoreOutOf100 = b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0;
    scoreOutOf300 += b.scoreOutOf100;
  }

  const totalQuestions = exam.questions.length;
  const percent = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  return {
    examId: exam.id,
    level: exam.level,
    code: exam.code,
    completedAt: nowMs,
    elapsedSeconds,
    timedOut,
    totalCorrect,
    totalQuestions,
    percent,
    scoreOutOf300,
    passed: scoreOutOf300 >= PASSING_SCORE_300,
    sections: sectionBuckets,
    wrongAnswers
  };
}

export async function saveExamResult(storage, result) {
  const summary = {
    examId: result.examId,
    level: result.level,
    completedAt: result.completedAt,
    scoreOutOf300: result.scoreOutOf300,
    passed: result.passed,
    totalCorrect: result.totalCorrect,
    totalQuestions: result.totalQuestions
  };
  await storage.append(EXAM_HISTORY_KEY, summary);
  return summary;
}

export async function getExamHistory(storage) {
  const list = await storage.get(EXAM_HISTORY_KEY, []);
  return Array.isArray(list) ? list : [];
}
