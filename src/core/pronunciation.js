/**
 * Phase 12 Syllable-Level Tone Scoring & Pitch Contour Overlay Engine.
 * Uses server-side Azure Pronunciation Assessment proxy when configured,
 * or real on-device YIN pitch extraction (never synthetic/fabricated curves).
 */

import { tokenizePinyin } from './tones.js';
import { extractSyllableContoursFromPCM } from './pitch-extractor.js';

export const UNAVAILABLE_MESSAGE_THAI = 'ฟังไม่ชัด ลองอัดใหม่';

/**
 * Normalized 5-point Chao tone reference contours on [0..1] pitch scale.
 */
export const REFERENCE_CONTOURS = Object.freeze({
  1: [0.85, 0.85, 0.85, 0.85, 0.85], // High level (55)
  2: [0.42, 0.52, 0.64, 0.76, 0.88], // Rising (35)
  3: [0.35, 0.22, 0.14, 0.28, 0.55], // Dipping (214)
  4: [0.90, 0.72, 0.52, 0.32, 0.16], // Falling (51)
  5: [0.48, 0.46, 0.45, 0.44, 0.44]  // Neutral
});

export const PRONUNCIATION_DRILLS = Object.freeze([
  { hanzi: '你好', pinyinMarks: 'nǐ hǎo', pinyinNumbers: 'ni3 hao3', thai: 'สวัสดี' },
  { hanzi: '谢谢你', pinyinMarks: 'xiè xie nǐ', pinyinNumbers: 'xie4 xie5 ni3', thai: 'ขอบคุณคุณ' },
  { hanzi: '我想喝茶', pinyinMarks: 'wǒ xiǎng hē chá', pinyinNumbers: 'wo3 xiang3 he1 cha2', thai: 'ฉันอยากดื่มชา' },
  { hanzi: '请问地铁站在哪儿', pinyinMarks: 'qǐng wèn dì tiě zhàn zài nǎr', pinyinNumbers: 'qing3 wen4 di4 tie3 zhan4 zai4 na3', thai: 'ขอถามหน่อยสถานีรถไฟใต้ดินอยู่ไหน' }
]);

/**
 * Computes a deterministic 0-100 similarity score between learner pitch curve and reference tone curve.
 * @param {number[]} refCurve
 * @param {number[]} learnerCurve
 */
export function scorePitchCurve(refCurve, learnerCurve) {
  if (!Array.isArray(refCurve) || !Array.isArray(learnerCurve) || refCurve.length === 0) {
    return 0;
  }
  const len = Math.min(refCurve.length, learnerCurve.length);
  let totalDiff = 0;
  for (let i = 0; i < len; i += 1) {
    totalDiff += Math.abs(refCurve[i] - learnerCurve[i]);
  }
  const mae = totalDiff / len;
  return Math.max(0, Math.min(100, Math.round((1 - mae * 1.45) * 100)));
}

function feedbackForScore(score, tone) {
  if (score >= 85) return `เสียงวรรณยุกต์ที่ ${tone} ชัดเจนมาก!`;
  if (score >= 68) return `ใกล้เคียงแล้ว ลองเน้นโทนเสียงที่ ${tone} ให้ชัดขึ้นอีกนิด`;
  return `โทนเสียงที่ ${tone} ยังคลาดเคลื่อน ลองฟังเสียงต้นแบบแล้วออกเสียงตาม`;
}

function hasValidCurves(curves, expectedCount) {
  return (
    Array.isArray(curves) &&
    curves.length === expectedCount &&
    curves.every((c) => Array.isArray(c) && c.length === 5 && c.every((v) => typeof v === 'number' && Number.isFinite(v)))
  );
}

/**
 * Scores pronunciation per syllable via /api/coach/pronunciation (Azure proxy)
 * or real on-device pitch-contour extraction from PCM audio.
 * Never fabricates a learner curve or score when audio is missing, silent, or unvoiced.
 */
export async function assessPronunciation({
  targetHanzi,
  pinyinMarks,
  pinyinNumbers,
  learnerCurves = null,
  pcmSamples = null,
  sampleRate = 16000,
  audioBase64 = '',
  proxyUrl = '/api/coach/pronunciation',
  fetcher = globalThis.fetch
}) {
  const chars = [...String(targetHanzi || '').replace(/[，。！？\s]/g, '')];
  const tokens = tokenizePinyin(pinyinMarks, pinyinNumbers);

  let mode = 'local-pitch';
  let azureSyllableScores = null;

  if (typeof fetcher === 'function' && audioBase64) {
    try {
      const res = await fetcher(proxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetHanzi, audioBase64 })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.mode === 'azure-proxy' && data.azureRaw?.NBest?.[0]?.Words) {
          mode = 'azure-proxy';
          azureSyllableScores = data.azureRaw.NBest[0].Words.flatMap(
            (w) => (w.Syllables || []).map((s) => s.PronunciationAssessment?.AccuracyScore ?? null)
          );
        }
      }
    } catch {
      // Fall back cleanly to real on-device pitch extraction if PCM audio is available
    }
  }

  let resolvedCurves = hasValidCurves(learnerCurves, tokens.length) ? learnerCurves : null;
  if (!resolvedCurves && pcmSamples && tokens.length > 0) {
    const extracted = extractSyllableContoursFromPCM(pcmSamples, sampleRate, tokens.length);
    if (hasValidCurves(extracted, tokens.length)) {
      resolvedCurves = extracted;
    }
  }

  const hasAzureScores =
    mode === 'azure-proxy' &&
    Array.isArray(azureSyllableScores) &&
    azureSyllableScores.some((s) => typeof s === 'number' && Number.isFinite(s));

  if (!hasAzureScores && !resolvedCurves) {
    return {
      mode: 'unavailable',
      overallScore: null,
      messageThai: UNAVAILABLE_MESSAGE_THAI,
      syllables: []
    };
  }

  const syllables = tokens.map((tok, idx) => {
    const refCurve = REFERENCE_CONTOURS[tok.tone] || REFERENCE_CONTOURS[5];
    const learnerCurve = resolvedCurves ? resolvedCurves[idx] : null;
    const azureScore = azureSyllableScores?.[idx];

    const score =
      typeof azureScore === 'number' && Number.isFinite(azureScore)
        ? Math.round(azureScore)
        : learnerCurve
          ? scorePitchCurve(refCurve, learnerCurve)
          : 0;

    return {
      char: chars[idx] || tok.syllable,
      syllable: tok.syllable,
      tone: tok.tone,
      colorToken: tok.colorToken,
      bgToken: tok.bgToken,
      score,
      feedbackThai: feedbackForScore(score, tok.tone),
      refCurve,
      learnerCurve
    };
  });

  const overallScore =
    syllables.length > 0
      ? Math.round(syllables.reduce((acc, s) => acc + s.score, 0) / syllables.length)
      : 0;

  return {
    mode,
    overallScore,
    syllables
  };
}
