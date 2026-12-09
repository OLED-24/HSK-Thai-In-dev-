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
import * as pronModule from '../src/core/pronunciation.js';
import { assessPronunciation, scorePitchCurve, REFERENCE_CONTOURS } from '../src/core/pronunciation.js';
import { estimateFrameF0, extractSyllableContoursFromPCM } from '../src/core/pitch-extractor.js';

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

function makeTonePCM(segments, sampleRate = 16000) {
  const totalSamples = segments.reduce((acc, s) => acc + Math.round(s.durSec * sampleRate), 0);
  const out = new Float32Array(totalSamples);
  let phase = 0;
  let offset = 0;
  for (const seg of segments) {
    const n = Math.round(seg.durSec * sampleRate);
    for (let i = 0; i < n; i += 1) {
      const t = i / Math.max(1, n - 1);
      const f0 = seg.f0At(t);
      phase += (2 * Math.PI * f0) / sampleRate;
      out[offset + i] = 0.5 * Math.sin(phase);
    }
    offset += n;
  }
  return out;
}

test('phase12 pronunciation: real pitch extraction scores voiced audio and never synthesizes fake scores', async () => {
  assert.equal('synthesizeLearnerCurve' in pronModule, false, 'synthesizeLearnerCurve must be removed');

  const perfect = scorePitchCurve(REFERENCE_CONTOURS[1], REFERENCE_CONTOURS[1]);
  assert.equal(perfect, 100);

  // Without audio or Azure, MUST return mode: 'unavailable' with no score
  const noAudio = await assessPronunciation({
    targetHanzi: '我想喝茶',
    pinyinMarks: 'wǒ xiǎng hē chá',
    pinyinNumbers: 'wo3 xiang3 he1 cha2',
    fetcher: null
  });
  assert.equal(noAudio.mode, 'unavailable');
  assert.equal(noAudio.overallScore, null);
  assert.equal(noAudio.messageThai, 'ฟังไม่ชัด ลองอัดใหม่');
  assert.equal(noAudio.syllables.length, 0);

  // Silent PCM must also return unavailable
  const silence = new Float32Array(16000);
  const silentRes = await assessPronunciation({
    targetHanzi: '你好',
    pinyinMarks: 'nǐ hǎo',
    pinyinNumbers: 'ni3 hao3',
    pcmSamples: silence,
    sampleRate: 16000,
    fetcher: null
  });
  assert.equal(silentRes.mode, 'unavailable');
  assert.equal(silentRes.overallScore, null);

  // YIN F0 accuracy on a pure 220 Hz tone
  const frame220 = makeTonePCM([{ durSec: 0.05, f0At: () => 220 }], 16000);
  const est = estimateFrameF0(frame220, 16000);
  assert.ok(est !== null && Math.abs(est - 220) < 3, `Expected ~220 Hz, got ${est}`);

  // Speaker-range invariance: 120 Hz speaker vs 240 Hz speaker saying 我想喝茶 (T3, T3, T1, T2)
  const makePhrase = (baseF0) =>
    makeTonePCM([
      // Tone 3 dipping: 0.35 -> 0.14 -> 0.55 (-1.8 st -> -4.3 st -> +0.6 st)
      { durSec: 0.22, f0At: (t) => baseF0 * Math.pow(2, (-1.8 - 2.5 * Math.sin(Math.PI * t) + 2.4 * t) / 12) },
      // Tone 3 dipping
      { durSec: 0.22, f0At: (t) => baseF0 * Math.pow(2, (-1.8 - 2.5 * Math.sin(Math.PI * t) + 2.4 * t) / 12) },
      // Tone 1 high level: +4.2 st
      { durSec: 0.22, f0At: () => baseF0 * Math.pow(2, 4.2 / 12) },
      // Tone 2 rising: -1 st -> +4.5 st
      { durSec: 0.22, f0At: (t) => baseF0 * Math.pow(2, (-1 + 5.5 * t) / 12) }
    ]);
  const lowSpeaker = makePhrase(120);
  const highSpeaker = makePhrase(240);
  const cLow = extractSyllableContoursFromPCM(lowSpeaker, 16000, 4);
  const cHigh = extractSyllableContoursFromPCM(highSpeaker, 16000, 4);
  assert.ok(cLow && cHigh);
  for (let s = 0; s < 4; s += 1) {
    for (let i = 0; i < 5; i += 1) {
      assert.ok(Math.abs(cLow[s][i] - cHigh[s][i]) < 0.08, 'Normalized contours should match across speaker ranges');
    }
  }

  // Real PCM scoring end-to-end
  const result = await assessPronunciation({
    targetHanzi: '我想喝茶',
    pinyinMarks: 'wǒ xiǎng hē chá',
    pinyinNumbers: 'wo3 xiang3 he1 cha2',
    pcmSamples: lowSpeaker,
    sampleRate: 16000,
    fetcher: null
  });

  assert.equal(result.mode, 'local-pitch');
  assert.equal(result.syllables.length, 4);
  assert.equal(result.syllables[0].tone, 3);
  assert.equal(result.syllables[2].tone, 1);
  assert.equal(result.syllables[3].tone, 2);
  assert.ok(result.overallScore >= 70 && result.overallScore <= 100, `Expected score >= 70, got ${result.overallScore}`);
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
