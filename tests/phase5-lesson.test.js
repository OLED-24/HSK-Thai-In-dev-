import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { createMemoryStorageAdapter, createStorage } from '../src/core/storage.js';
import {
  normalizePinyinInput,
  gradeExercise,
  validateLesson,
  createLessonSession,
  answerCurrentExercise,
  recordExerciseOutcomeToLog
} from '../src/core/lesson-engine.js';

test('lesson-engine: grades all 5 exercise types purely and accurately', () => {
  assert.equal(normalizePinyinInput('Nǐ hǎo!'), 'ni3 hao3');
  assert.equal(normalizePinyinInput('ni3hao3'), 'ni3 hao3');
  assert.equal(normalizePinyinInput('nǚ ér'), 'nv3 er2');

  // 1. multiple_choice
  const mc = {
    id: 'e1',
    type: 'multiple_choice',
    wordIds: ['hsk1-036'],
    choices: ['สวัสดี', 'ขอบคุณ'],
    answer: 'สวัสดี',
    reasonThai: 'คำทักทาย'
  };
  assert.equal(gradeExercise(mc, 'สวัสดี').correct, true);
  assert.equal(gradeExercise(mc, 'ขอบคุณ').correct, false);

  // 2. listening_choice
  const lc = {
    id: 'e2',
    type: 'listening_choice',
    wordIds: ['hsk1-126'],
    choices: ['谢谢', '再见'],
    answer: '谢谢',
    reasonThai: 'แปลว่าขอบคุณ'
  };
  assert.equal(gradeExercise(lc, '谢谢').correct, true);

  // 3. type_pinyin
  const tp = {
    id: 'e3',
    type: 'type_pinyin',
    wordIds: ['hsk1-138'],
    answerPinyin: 'zai4 jian4',
    acceptedPinyin: ['zai4 jian4', 'zài jiàn'],
    reasonThai: 'เสียง 4 ทั้งคู่'
  };
  assert.equal(gradeExercise(tp, 'zài jiàn').correct, true);
  assert.equal(gradeExercise(tp, 'zai4jian4').correct, true);
  assert.equal(gradeExercise(tp, 'zai2 jian4').correct, false);

  // 4. sentence_order
  const so = {
    id: 'e4',
    type: 'sentence_order',
    wordIds: ['hsk1-112'],
    answerTokens: ['我', '喜欢', '喝', '茶'],
    reasonThai: 'ประธาน + กริยา + กรรม'
  };
  assert.equal(gradeExercise(so, ['我', '喜欢', '喝', '茶']).correct, true);
  assert.equal(gradeExercise(so, ['茶', '喝', '我', '喜欢']).correct, false);

  // 5. match_pairs
  const mp = {
    id: 'e5',
    type: 'match_pairs',
    wordIds: ['hsk1-112', 'hsk1-073'],
    pairs: [
      { id: 'p1', hanzi: '我', thai: 'ฉัน' },
      { id: 'p2', hanzi: '你', thai: 'คุณ' }
    ],
    reasonThai: 'สรรพนามพื้นฐาน'
  };
  assert.equal(gradeExercise(mp, { matchedIds: ['p1', 'p2'], mistakes: 0 }).correct, true);
  assert.equal(gradeExercise(mp, { matchedIds: ['p1', 'p2'], mistakes: 1 }).correct, false);
});

test('lesson-engine: wrong answers are re-queued once at the end and every answer feeds review log', async () => {
  const raw = await readFile(resolve(process.cwd(), 'data/lessons-hsk1-unit1.json'), 'utf8');
  const lessons = JSON.parse(raw);
  assert.equal(lessons.length, 3);
  for (const lesson of lessons) {
    const check = validateLesson(lesson);
    assert.equal(check.valid, true, check.errors.join('; '));
  }

  let session = createLessonSession(lessons[0]);
  assert.equal(session.queue.length, 5);

  // Miss exercise 1 on first try -> re-queued at index 5
  const r1 = answerCurrentExercise(session, 'ลาก่อน');
  assert.equal(r1.grade.correct, false);
  session = r1.session;
  assert.equal(session.queue.length, 6);
  assert.equal(session.queue[5].requeued, true);

  // Answer exercises 2..5 right
  session = answerCurrentExercise(session, '谢谢 (ขอบคุณ)').session;
  session = answerCurrentExercise(session, 'zài jiàn').session;
  session = answerCurrentExercise(session, ['你', '叫', '什么', '名字']).session;
  session = answerCurrentExercise(session, { matchedIds: ['p1', 'p2', 'p3', 'p4'], mistakes: 0 }).session;
  assert.equal(session.completed, false);

  // Answer re-queued exercise 1 wrong a second time -> NOT re-queued again; lesson completes!
  const retryStep = answerCurrentExercise(session, 'ขอโทษ');
  assert.equal(retryStep.grade.correct, false);
  assert.equal(retryStep.session.queue.length, 6);
  assert.equal(retryStep.session.completed, true);
  assert.equal(retryStep.session.firstTryCorrect, 4);

  // Verify feeding into FSRS review log
  const store = createStorage(createMemoryStorageAdapter('phase5_log'));
  const outcomes = await recordExerciseOutcomeToLog({
    storage: store,
    wordIds: ['hsk1-073', 'hsk1-036'],
    correct: true,
    now: Date.UTC(2026, 11, 1, 10, 0, 0)
  });
  assert.equal(outcomes.length, 2);
  const logs = await store.get('logs.review');
  assert.equal(logs.length, 2);
});
