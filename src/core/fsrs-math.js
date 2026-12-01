/**
 * Pure FSRS v4 mathematical equations (open-spaced-repetition/fsrs.js public spec).
 */

export const DEFAULT_FSRS_PARAMS = Object.freeze({
  requestRetention: 0.9,
  maximumInterval: 36500,
  w: Object.freeze([
    0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49,
    0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61
  ])
});

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

export function round6(val) {
  return Math.round(val * 1e6) / 1e6;
}

export function initStability(r, w) {
  return round6(Math.max(w[r - 1], 0.1));
}

export function initDifficulty(r, w) {
  return round6(clamp(w[4] - w[5] * (r - 3), 1, 10));
}

export function nextIntervalDays(stability, params) {
  const raw = stability * 9 * (1 / params.requestRetention - 1);
  return clamp(Math.round(raw), 1, params.maximumInterval);
}

export function nextDifficulty(d, r, w) {
  const delta = d - w[6] * (r - 3);
  const reverted = w[7] * w[4] + (1 - w[7]) * delta;
  return round6(clamp(reverted, 1, 10));
}

export function nextRecallStability(d, s, retrievability, r, w) {
  const hardPenalty = r === 2 ? w[15] : 1;
  const easyBonus = r === 4 ? w[16] : 1;
  const next =
    s *
    (1 +
      Math.exp(w[8]) *
        (11 - d) *
        Math.pow(s, -w[9]) *
        (Math.exp((1 - retrievability) * w[10]) - 1) *
        hardPenalty *
        easyBonus);
  return round6(next);
}

export function nextForgetStability(d, s, retrievability, w) {
  const next =
    w[11] *
    Math.pow(d, -w[12]) *
    (Math.pow(s + 1, w[13]) - 1) *
    Math.exp((1 - retrievability) * w[14]);
  return round6(Math.max(next, 0.1));
}
