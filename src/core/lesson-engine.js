/**
 * Phase 5 Pure Lesson Engine & Exercise Graders.
 * Supports 5 exercise types: multiple_choice, type_pinyin, listening_choice,
 * sentence_order, and match_pairs. Wrong answers are re-queued once at the end.
 */

import { deriveToneNumber } from './tones.js';
import { Rating, createCard, review } from './scheduler.js';
import { createReviewStore } from './review-log.js';

export const EXERCISE_TYPES = Object.freeze([
  'multiple_choice',
  'type_pinyin',
  'listening_choice',
  'sentence_order',
  'match_pairs'
]);

const DIACRITIC_BASE = new Map([
  ['ā', 'a'], ['á', 'a'], ['ǎ', 'a'], ['à', 'a'],
  ['ē', 'e'], ['é', 'e'], ['ě', 'e'], ['è', 'e'],
  ['ī', 'i'], ['í', 'i'], ['ǐ', 'i'], ['ì', 'i'],
  ['ō', 'o'], ['ó', 'o'], ['ǒ', 'o'], ['ò', 'o'],
  ['ū', 'u'], ['ú', 'u'], ['ǔ', 'u'], ['ù', 'u'],
  ['ǖ', 'v'], ['ǘ', 'v'], ['ǚ', 'v'], ['ǜ', 'v'],
  ['ü', 'v']
]);

/**
 * Normalizes user-typed pinyin (with tone marks OR tone numbers) into canonical
 * space-separated `<letters><tone1..5>` tokens (e.g. "Nǐ hǎo!" -> "ni3 hao3").
 */
export function normalizePinyinInput(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .trim()
    .normalize('NFC')
    .toLowerCase()
    .replace(/[.,!?，。！？、]/g, ' ')
    // Split glued numeric syllables like "ni3hao3" -> "ni3 hao3"
    .replace(/([1-5])(?=[a-züv])/g, '$1 ')
    .trim();

  if (!cleaned) return '';

  return cleaned
    .split(/\s+/)
    .map((syl) => {
      const tone = deriveToneNumber(syl);
      let base = '';
      for (const ch of syl.replace(/[0-5]$/, '')) {
        base += DIACRITIC_BASE.get(ch) || ch;
      }
      return `${base}${tone}`;
    })
    .join(' ');
}

/**
 * Pure grading function for all 5 exercise types.
 * @returns {{ correct: boolean, rightAnswer: string, reasonThai: string }}
 */
export function gradeExercise(exercise, userAnswer) {
  if (!exercise || !EXERCISE_TYPES.includes(exercise.type)) {
    throw new TypeError(`Unsupported exercise type "${exercise?.type}"`);
  }

  switch (exercise.type) {
    case 'multiple_choice':
    case 'listening_choice': {
      const chosen = typeof userAnswer === 'string' ? userAnswer.trim() : '';
      const correct = chosen === exercise.answer;
      return {
        correct,
        rightAnswer: exercise.answerDisplay || exercise.answer,
        reasonThai: exercise.reasonThai
      };
    }

    case 'type_pinyin': {
      const normalizedUser = normalizePinyinInput(String(userAnswer ?? ''));
      const acceptedList = Array.isArray(exercise.acceptedPinyin)
        ? exercise.acceptedPinyin
        : [exercise.answerPinyin];
      const correct = acceptedList.some(
        (candidate) => normalizePinyinInput(candidate) === normalizedUser
      );
      return {
        correct,
        rightAnswer: exercise.answerDisplay || exercise.answerPinyin,
        reasonThai: exercise.reasonThai
      };
    }

    case 'sentence_order': {
      const tokens = Array.isArray(userAnswer) ? userAnswer : [];
      const expected = exercise.answerTokens;
      const correct =
        tokens.length === expected.length &&
        tokens.every((tok, idx) => tok === expected[idx]);
      return {
        correct,
        rightAnswer: expected.join(''),
        reasonThai: exercise.reasonThai
      };
    }

    case 'match_pairs': {
      // userAnswer: { matchedIds: string[], mistakes: number }
      const matchedIds = Array.isArray(userAnswer?.matchedIds) ? userAnswer.matchedIds : [];
      const mistakes = Number(userAnswer?.mistakes) || 0;
      const allMatched = matchedIds.length === exercise.pairs.length;
      const correct = allMatched && mistakes === 0;
      const summaryPairs = exercise.pairs
        .map((p) => `${p.hanzi} = ${p.thai}`)
        .join(', ');
      return {
        correct,
        rightAnswer: summaryPairs,
        reasonThai: exercise.reasonThai
      };
    }

    default:
      throw new TypeError(`Unhandled exercise type "${exercise.type}"`);
  }
}

/**
 * Validates a lesson object and its exercises.
 */
export function validateLesson(lesson) {
  const errors = [];
  if (!lesson || typeof lesson.id !== 'string' || !lesson.titleThai) {
    errors.push('Lesson requires id and titleThai');
    return { valid: false, errors };
  }
  if (!Array.isArray(lesson.exercises) || lesson.exercises.length === 0) {
    errors.push(`${lesson.id}: exercises must be a non-empty array`);
    return { valid: false, errors };
  }
  for (const ex of lesson.exercises) {
    if (!ex.id || !EXERCISE_TYPES.includes(ex.type)) {
      errors.push(`${lesson.id}: invalid exercise "${ex.id}" (${ex.type})`);
    }
    if (!Array.isArray(ex.wordIds) || ex.wordIds.length === 0) {
      errors.push(`${lesson.id}/${ex.id}: wordIds must be a non-empty array`);
    }
    if (!ex.reasonThai) {
      errors.push(`${lesson.id}/${ex.id}: reasonThai is required`);
    }
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Creates pure immutable lesson session state.
 */
export function createLessonSession(lesson) {
  const valid = validateLesson(lesson);
  if (!valid.valid) {
    throw new Error(`Invalid lesson: ${valid.errors.join('; ')}`);
  }
  const queue = lesson.exercises.map((ex) => ({
    exercise: ex,
    requeued: false
  }));

  return {
    lessonId: lesson.id,
    titleThai: lesson.titleThai,
    queue,
    cursor: 0,
    firstTryCorrect: 0,
    totalOriginal: lesson.exercises.length,
    history: [],
    completed: false
  };
}

/**
 * Grades the current item and advances queue state.
 * Rule: Wrong answers are re-queued ONCE at the end (`!requeued -> requeued: true`).
 */
export function answerCurrentExercise(session, userAnswer) {
  if (session.completed || session.cursor >= session.queue.length) {
    throw new Error('Lesson session is already completed');
  }

  const currentItem = session.queue[session.cursor];
  const grade = gradeExercise(currentItem.exercise, userAnswer);

  const nextQueue = [...session.queue];
  if (!grade.correct && !currentItem.requeued) {
    nextQueue.push({
      exercise: currentItem.exercise,
      requeued: true
    });
  }

  const nextFirstTryCorrect =
    !currentItem.requeued && grade.correct
      ? session.firstTryCorrect + 1
      : session.firstTryCorrect;

  const nextHistory = [
    ...session.history,
    {
      exerciseId: currentItem.exercise.id,
      wordIds: currentItem.exercise.wordIds,
      requeued: currentItem.requeued,
      correct: grade.correct
    }
  ];

  const nextCursor = session.cursor + 1;
  const completed = nextCursor >= nextQueue.length;

  return {
    grade,
    session: {
      ...session,
      queue: nextQueue,
      cursor: nextCursor,
      firstTryCorrect: nextFirstTryCorrect,
      history: nextHistory,
      completed
    }
  };
}

/**
 * Feeds every graded exercise answer into the FSRS append-only review log.
 */
export async function recordExerciseOutcomeToLog({
  storage,
  wordIds,
  correct,
  now = Date.now()
}) {
  const store = createReviewStore(storage);
  const cardsMap = await store.getCardsMap();
  const rating = correct ? Rating.Good : Rating.Again;
  const results = [];

  for (const wordId of wordIds) {
    const existing = cardsMap[wordId] || createCard(wordId, now);
    const outcome = review(existing, rating, now);
    await store.recordReview(outcome);
    cardsMap[wordId] = outcome.card;
    results.push(outcome);
  }
  return results;
}
