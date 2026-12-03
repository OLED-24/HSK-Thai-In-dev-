import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { validateVocabularyDataset } from '../src/core/content.js';
import { validateLesson } from '../src/core/lesson-engine.js';
import {
  HSK_LEVELS,
  resolveLevelFromLessonId,
  getSelectedHskLevel,
  setSelectedHskLevel
} from '../src/core/curriculum.js';
import {
  EXAM_SECTIONS,
  buildMockExam,
  createExamSession,
  formatCountdown,
  getExamHistory,
  getRemainingSeconds,
  gradeMockExam,
  isExamExpired,
  saveExamResult,
  setExamAnswer
} from '../src/core/mock-exam.js';
import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';

const ROOT = process.cwd();

test('phase10 vocab: HSK 2 to HSK 7-9 JSON files pass full schema validation', async () => {
  const expectedCounts = { 2: 200, 3: 500, 4: 1000, 5: 1600, 6: 1800, 7: 5600 };

  for (const meta of HSK_LEVELS.filter((m) => m.level >= 2)) {
    const raw = await readFile(resolve(ROOT, meta.vocabPath.replace(/^\.\//, '')), 'utf8');
    const words = JSON.parse(raw);
    const report = validateVocabularyDataset(words);

    assert.equal(report.valid, true, `${meta.code} errors: ${report.errors.slice(0, 5).join('; ')}`);
    assert.equal(report.count, expectedCounts[meta.level], `${meta.code} count mismatch: ${report.count}`);
    assert.ok(words.every((w) => w.hsk3Level === meta.level));
  }
});

test('phase10 lessons: HSK 2 to HSK 7-9 lessons and Boss Quizzes validate and link real word IDs', async () => {
  for (const meta of HSK_LEVELS.filter((m) => m.level >= 2)) {
    const words = JSON.parse(
      await readFile(resolve(ROOT, meta.vocabPath.replace(/^\.\//, '')), 'utf8')
    );
    const validIds = new Set(words.map((w) => w.id));

    const lessons = JSON.parse(
      await readFile(resolve(ROOT, meta.lessonsPath.replace(/^\.\//, '')), 'utf8')
    );
    assert.ok(lessons.length >= 3, `${meta.code} should have at least 3 lessons`);
    assert.ok(lessons.some((l) => l.isBoss === true), `${meta.code} must include a Boss Quiz`);

    for (const lesson of lessons) {
      const check = validateLesson(lesson);
      assert.equal(check.valid, true, `${lesson.id}: ${check.errors.join('; ')}`);
      assert.equal(resolveLevelFromLessonId(lesson.id), meta.level);
      for (const ex of lesson.exercises) {
        for (const wid of ex.wordIds) {
          assert.ok(validIds.has(wid), `${lesson.id}/${ex.id} references unknown wordId ${wid}`);
        }
      }
    }
  }
});

test('phase10 curriculum: level metadata covers HSK 1-9 and persists active level', async () => {
  assert.equal(HSK_LEVELS.length, 7);
  const store = createStorage(createMemoryStorageAdapter('phase10_curr'));
  assert.equal(await getSelectedHskLevel(store), 1);
  await setSelectedHskLevel(store, 7);
  assert.equal(await getSelectedHskLevel(store), 7);
});

test('phase10f mock-exam: timed 3-section exam grades breakdown, wrong-answer review, timeout, and history', async () => {
  const words = JSON.parse(await readFile(resolve(ROOT, 'data/hsk2.json'), 'utf8'));
  const exam = buildMockExam({
    level: 2,
    words,
    durationSec: 600,
    questionsPerSection: 4,
    seedOffset: 0
  });

  assert.equal(exam.level, 2);
  assert.equal(exam.questions.length, 12);
  for (const sec of EXAM_SECTIONS) {
    assert.equal(
      exam.questions.filter((q) => q.section === sec.id).length,
      4,
      `Section ${sec.id} should have 4 questions`
    );
  }

  const T0 = Date.UTC(2026, 11, 2, 10, 0, 0);
  let session = createExamSession(exam, T0);
  assert.equal(getRemainingSeconds(session, T0 + 125_000), 475);
  assert.equal(formatCountdown(475), '07:55');
  assert.equal(isExamExpired(session, T0 + 599_000), false);
  assert.equal(isExamExpired(session, T0 + 600_000), true);

  // Answer all listening & reading correctly, writing partially wrong
  for (const q of exam.questions) {
    if (q.section === 'listening' || q.section === 'reading') {
      session = setExamAnswer(session, q.id, q.answer);
    } else if (q.type === 'type_pinyin') {
      session = setExamAnswer(session, q.id, q.acceptedPinyin[0]);
    } else if (q.type === 'sentence_order') {
      session = setExamAnswer(session, q.id, ['wrong', 'order']);
    }
  }

  const result = gradeMockExam(session, T0 + 240_000);
  assert.equal(result.timedOut, false);
  assert.equal(result.sections.listening.scoreOutOf100, 100);
  assert.equal(result.sections.reading.scoreOutOf100, 100);
  assert.equal(result.sections.writing.scoreOutOf100, 50);
  assert.equal(result.scoreOutOf300, 250);
  assert.equal(result.passed, true);
  assert.equal(result.wrongAnswers.length, 2);
  assert.ok(result.wrongAnswers.every((w) => w.section === 'writing' && w.reasonThai.length > 0));

  // Timeout check
  const timedOutRes = gradeMockExam(session, T0 + 605_000);
  assert.equal(timedOutRes.timedOut, true);

  // History persistence
  const store = createStorage(createMemoryStorageAdapter('phase10_exam'));
  await saveExamResult(store, result);
  const history = await getExamHistory(store);
  assert.equal(history.length, 1);
  assert.equal(history[0].scoreOutOf300, 250);
  assert.equal(history[0].level, 2);
});
