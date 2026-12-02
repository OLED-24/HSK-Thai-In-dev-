import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createStorage, createMemoryStorageAdapter } from '../src/core/storage.js';
import {
  COACH_LIMITS,
  COACH_SCENARIOS,
  PDPA_NOTICE_THAI,
  deleteAllVoiceRecordings,
  deleteVoiceRecording,
  evaluateLearnerSentence,
  getVoiceConsent,
  listVoiceRecordings,
  saveVoiceRecording,
  sendCoachTurn,
  setVoiceConsent
} from '../src/core/coach.js';
import { assessPronunciation, scorePitchCurve, REFERENCE_CONTOURS } from '../src/core/pronunciation.js';

const ROOT = path.resolve(import.meta.dirname, '..');

test('phase12 coach: 5-turn conversation works end-to-end with Thai corrections and usage limits', async () => {
  const storage = createStorage(createMemoryStorageAdapter());
  const baseNow = 1796115600000;
  const history = [];
  const replies = ['我想喝茶。', '我要米饭。', '多少钱？', '谢谢。', '再见！'];

  assert.equal(COACH_SCENARIOS.length, 3);

  for (let i = 0; i < 5; i += 1) {
    const res = await sendCoachTurn({
      storage,
      scenarioId: 'ordering_food',
      hskLevel: 1,
      history,
      userText: replies[i],
      fetcher: async () => ({ ok: true, status: 200, json: async () => ({ mode: 'local-fallback' }) }),
      nowMs: baseNow
    });
    assert.equal(res.turnNumber, i + 1);
    assert.ok(res.replyHanzi.length > 0);
    assert.ok(res.replyThai.length > 0);
    assert.ok(res.correction.explanationThai.length > 0);
    history.push({ role: 'user', hanzi: replies[i] });
    history.push({ role: 'assistant', hanzi: res.replyHanzi });
  }

  // Sentence correction catches duplicated adverb
  const corr = evaluateLearnerSentence('我非常很喜欢喝茶');
  assert.equal(corr.hasIssue, true);
  assert.ok(corr.explanationThai.includes('非常'));

  // Enforce daily quota limit
  for (let i = 5; i < COACH_LIMITS.maxDailyTurns; i += 1) {
    await sendCoachTurn({
      storage,
      scenarioId: 'ordering_food',
      hskLevel: 1,
      history,
      userText: '谢谢',
      fetcher: null,
      nowMs: baseNow
    });
  }
  await assert.rejects(
    () =>
      sendCoachTurn({
        storage,
        scenarioId: 'ordering_food',
        hskLevel: 1,
        history,
        userText: '你好',
        fetcher: null,
        nowMs: baseNow
      }),
    /ครบ 20 รอบ/
  );
});

test('phase12 pronunciation: returns syllable-level tone scores and pitch curves', async () => {
  const perfect = scorePitchCurve(REFERENCE_CONTOURS[1], REFERENCE_CONTOURS[1]);
  assert.equal(perfect, 100);

  const result = await assessPronunciation({
    targetHanzi: '我想喝茶',
    pinyinMarks: 'wǒ xiǎng hē chá',
    pinyinNumbers: 'wo3 xiang3 he1 cha2',
    fetcher: null
  });

  assert.equal(result.syllables.length, 4);
  assert.equal(result.syllables[0].tone, 3);
  assert.equal(result.syllables[2].tone, 1);
  assert.equal(result.syllables[3].tone, 2);
  assert.ok(result.overallScore >= 60 && result.overallScore <= 100);
  for (const s of result.syllables) {
    assert.equal(s.refCurve.length, 5);
    assert.equal(s.learnerCurve.length, 5);
  }
});

test('phase12 PDPA & security: explicit consent, recording deletion, and zero secret keys in client code', async () => {
  const storage = createStorage(createMemoryStorageAdapter());
  assert.ok(PDPA_NOTICE_THAI.includes('PDPA'));
  assert.equal(await getVoiceConsent(storage), false);
  await setVoiceConsent(storage, true);
  assert.equal(await getVoiceConsent(storage), true);

  await saveVoiceRecording(storage, { id: 'r1', hanzi: '你好', score: 92 });
  await saveVoiceRecording(storage, { id: 'r2', hanzi: '谢谢', score: 88 });
  assert.equal((await listVoiceRecordings(storage)).length, 2);

  await deleteVoiceRecording(storage, 'r1');
  assert.equal((await listVoiceRecordings(storage)).length, 1);

  await deleteAllVoiceRecordings(storage);
  assert.equal((await listVoiceRecordings(storage)).length, 0);

  // Verify no secret API keys appear anywhere in client src/ code
  const secretPattern = /(sk-ant-[a-zA-Z0-9_-]{10,}|ANTHROPIC_API_KEY\s*=\s*['"][^'"]+['"]|Ocp-Apim-Subscription-Key)/;
  async function scanDir(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        await scanDir(full);
      } else if (ent.name.endsWith('.js')) {
        const content = await fs.readFile(full, 'utf8');
        assert.equal(secretPattern.test(content), false, `Secret key pattern found in client file: ${full}`);
      }
    }
  }
  await scanDir(path.join(ROOT, 'src'));
});
