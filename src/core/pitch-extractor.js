/**
 * On-device pitch (F0) extraction using the YIN algorithm + per-speaker semitone normalization.
 * Pure JS (no external deps); works in both browser (Web Audio PCM) and Node tests.
 */

const DEFAULT_MIN_F0 = 75;
const DEFAULT_MAX_F0 = 500;
const DEFAULT_YIN_THRESHOLD = 0.15;
const DEFAULT_MIN_RMS = 0.015;
const SEMITONE_SPAN = 12; // ±6 semitones around speaker median maps to [0.05..0.95]

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Estimates fundamental frequency (Hz) of a single PCM frame via YIN.
 * Returns null for silent or unvoiced/aperiodic frames.
 * @param {Float32Array | number[]} frame
 * @param {number} sampleRate
 * @param {{ minF0?: number, maxF0?: number, threshold?: number, minRms?: number }} [options]
 * @returns {number | null}
 */
export function estimateFrameF0(frame, sampleRate, options = {}) {
  if (!frame || frame.length < 32 || !sampleRate || sampleRate <= 0) return null;

  const minF0 = options.minF0 ?? DEFAULT_MIN_F0;
  const maxF0 = options.maxF0 ?? DEFAULT_MAX_F0;
  const threshold = options.threshold ?? DEFAULT_YIN_THRESHOLD;
  const minRms = options.minRms ?? DEFAULT_MIN_RMS;

  // Silence gate (RMS energy)
  let energy = 0;
  for (let i = 0; i < frame.length; i += 1) {
    energy += frame[i] * frame[i];
  }
  const rms = Math.sqrt(energy / frame.length);
  if (rms < minRms) return null;

  const halfLen = Math.floor(frame.length / 2);
  const minLag = Math.max(2, Math.floor(sampleRate / maxF0));
  const maxLag = Math.min(halfLen - 1, Math.ceil(sampleRate / minF0));
  if (maxLag <= minLag) return null;

  // Step 1 & 2: Difference function + cumulative mean normalized difference (CMND)
  const diff = new Float32Array(maxLag + 1);
  const cmnd = new Float32Array(maxLag + 1);
  cmnd[0] = 1;

  let runningSum = 0;
  for (let tau = 1; tau <= maxLag; tau += 1) {
    let sum = 0;
    for (let i = 0; i < halfLen; i += 1) {
      const delta = frame[i] - frame[i + tau];
      sum += delta * delta;
    }
    diff[tau] = sum;
    runningSum += sum;
    cmnd[tau] = runningSum > 0 ? (sum * tau) / runningSum : 1;
  }

  // Step 3: Absolute threshold — first local minimum below threshold
  let tauEstimate = -1;
  for (let tau = minLag; tau <= maxLag; tau += 1) {
    if (cmnd[tau] < threshold) {
      while (tau + 1 <= maxLag && cmnd[tau + 1] < cmnd[tau]) {
        tau += 1;
      }
      tauEstimate = tau;
      break;
    }
  }

  if (tauEstimate === -1) return null;

  // Step 4: Parabolic interpolation for sub-sample precision
  let betterTau = tauEstimate;
  if (tauEstimate > minLag && tauEstimate < maxLag) {
    const s0 = cmnd[tauEstimate - 1];
    const s1 = cmnd[tauEstimate];
    const s2 = cmnd[tauEstimate + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(denom) > 1e-9) {
      betterTau = tauEstimate + (s2 - s0) / denom;
    }
  }

  const f0 = sampleRate / betterTau;
  if (!Number.isFinite(f0) || f0 < minF0 || f0 > maxF0) return null;
  return f0;
}

/**
 * Slides a 40ms window (20ms hop) across PCM samples and returns voiced { timeSec, f0 } frames.
 */
export function extractPitchTrack(samples, sampleRate, options = {}) {
  if (!samples || samples.length === 0 || !sampleRate || sampleRate <= 0) return [];

  const frameSize = options.frameSize ?? Math.max(256, Math.round(sampleRate * 0.04));
  const hopSize = options.hopSize ?? Math.max(128, Math.round(frameSize / 2));
  if (samples.length < frameSize) return [];

  const rawVoiced = [];
  for (let start = 0; start + frameSize <= samples.length; start += hopSize) {
    const slice = samples.subarray
      ? samples.subarray(start, start + frameSize)
      : samples.slice(start, start + frameSize);
    const f0 = estimateFrameF0(slice, sampleRate, options);
    if (f0 !== null) {
      rawVoiced.push({ timeSec: (start + frameSize / 2) / sampleRate, f0 });
    }
  }

  if (rawVoiced.length < 3) return rawVoiced;

  // 3-point median filter to remove single-frame octave glitches
  return rawVoiced.map((pt, i) => {
    const prev = rawVoiced[Math.max(0, i - 1)].f0;
    const curr = pt.f0;
    const next = rawVoiced[Math.min(rawVoiced.length - 1, i + 1)].f0;
    return { timeSec: pt.timeSec, f0: median([prev, curr, next]) };
  });
}

/**
 * Normalizes an array of F0 values (Hz) into [0.05..0.95] using semitones relative to speakerMedianF0.
 * Voice register / pitch height cancels out completely.
 */
export function normalizeF0ToChaoScale(f0Values, speakerMedianF0 = null) {
  if (!Array.isArray(f0Values) || f0Values.length === 0) return [];
  const baseF0 = speakerMedianF0 ?? median(f0Values);
  if (!baseF0 || baseF0 <= 0) return [];

  return f0Values.map((f0) => {
    const semitones = 12 * Math.log2(f0 / baseF0);
    const normalized = 0.5 + semitones / SEMITONE_SPAN;
    return Number(clamp(normalized, 0.05, 0.95).toFixed(3));
  });
}

/**
 * Linearly resamples a numeric series to `targetLen` points (default 5-point Chao contour).
 */
export function resampleCurve(values, targetLen = 5) {
  if (!Array.isArray(values) || values.length === 0 || targetLen <= 0) return [];
  if (values.length === 1) return Array(targetLen).fill(Number(values[0].toFixed(3)));

  const out = [];
  for (let i = 0; i < targetLen; i += 1) {
    const pos = (i * (values.length - 1)) / Math.max(1, targetLen - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(values.length - 1, Math.ceil(pos));
    const frac = pos - lo;
    const val = values[lo] * (1 - frac) + values[hi] * frac;
    out.push(Number(clamp(val, 0.05, 0.95).toFixed(3)));
  }
  return out;
}

/**
 * Extracts per-syllable 5-point normalized pitch contours from raw mono PCM samples.
 * Returns null if audio is silent, too short, or has insufficient voiced frames.
 * @param {Float32Array | number[]} samples
 * @param {number} sampleRate
 * @param {number} syllableCount
 * @returns {number[][] | null}
 */
export function extractSyllableContoursFromPCM(samples, sampleRate, syllableCount, options = {}) {
  if (!samples || !sampleRate || syllableCount < 1) return null;

  const track = extractPitchTrack(samples, sampleRate, options);
  const minVoicedFrames = Math.max(3, syllableCount * 2);
  if (track.length < minVoicedFrames) return null;

  const totalVoicedSpan = track[track.length - 1].timeSec - track[0].timeSec;
  if (totalVoicedSpan < 0.06) return null;

  // Normalize relative to the whole utterance's speaker median F0
  const speakerMedianF0 = median(track.map((p) => p.f0));
  if (!speakerMedianF0 || speakerMedianF0 <= 0) return null;

  const tStart = track[0].timeSec;
  const tEnd = track[track.length - 1].timeSec;
  const segDur = (tEnd - tStart) / syllableCount;

  const contours = [];
  for (let s = 0; s < syllableCount; s += 1) {
    const wStart = tStart + s * segDur;
    const wEnd = s === syllableCount - 1 ? tEnd + 1e-6 : tStart + (s + 1) * segDur;
    let slice = track.filter((p) => p.timeSec >= wStart && p.timeSec < wEnd).map((p) => p.f0);

    // Fallback to even index partition if a time slice landed on a pause between syllables
    if (slice.length === 0) {
      const i0 = Math.floor((s * track.length) / syllableCount);
      const i1 = Math.max(i0 + 1, Math.floor(((s + 1) * track.length) / syllableCount));
      slice = track.slice(i0, i1).map((p) => p.f0);
    }

    if (slice.length === 0) return null;
    const norm = normalizeF0ToChaoScale(slice, speakerMedianF0);
    contours.push(resampleCurve(norm, 5));
  }

  return contours;
}

/**
 * Decodes a recorded audio Blob into mono PCM Float32Array using Web Audio API.
 * Returns null if decoding fails or Web Audio is unavailable.
 */
export async function decodeAudioBlobToPCM(
  blob,
  AudioContextCtor = globalThis.AudioContext || globalThis.webkitAudioContext
) {
  if (!blob || typeof blob.arrayBuffer !== 'function' || typeof AudioContextCtor !== 'function') {
    return null;
  }
  const ctx = new AudioContextCtor();
  try {
    const arrayBuffer = await blob.arrayBuffer();
    if (!arrayBuffer || arrayBuffer.byteLength === 0) return null;
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    if (!audioBuffer || audioBuffer.length === 0) return null;
    const channelData = audioBuffer.getChannelData(0);
    return {
      samples: new Float32Array(channelData),
      sampleRate: audioBuffer.sampleRate
    };
  } catch {
    return null;
  } finally {
    if (typeof ctx.close === 'function') {
      ctx.close().catch(() => {});
    }
  }
}
