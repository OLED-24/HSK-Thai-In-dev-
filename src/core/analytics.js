/**
 * Provable Learning Progress Analytics (Retention Rate, Weak Words, 7-Day Review Forecast).
 * Pure functions derived strictly from append-only review logs and FSRS card state.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const THAI_WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

/**
 * Computes overall recall retention rate from review logs (Rating >= 2 counts as retained).
 * @param {Array<{ rating?: number }>} reviewLogs
 */
export function computeRetentionStats(reviewLogs = []) {
  const valid = Array.isArray(reviewLogs)
    ? reviewLogs.filter((l) => l && Number.isFinite(Number(l.rating)))
    : [];
  const totalReviews = valid.length;
  const passedReviews = valid.filter((l) => Number(l.rating) >= 2).length;
  const retentionPercent =
    totalReviews > 0 ? Math.round((passedReviews / totalReviews) * 100) : 0;

  return {
    totalReviews,
    passedReviews,
    retentionPercent
  };
}

/**
 * Returns the learner's weakest words (highest lapses, then lowest FSRS stability).
 * @param {Record<string, any>} cardsMap
 * @param {Map<string, any>} wordsById
 * @param {number} [limit]
 */
export function findWeakWords(cardsMap = {}, wordsById = new Map(), limit = 5) {
  const cards = Object.values(cardsMap || {}).filter(
    (c) => c && (c.lapses > 0 || c.reps > 0)
  );
  cards.sort((a, b) => {
    const lapseDiff = (b.lapses || 0) - (a.lapses || 0);
    if (lapseDiff !== 0) return lapseDiff;
    const stabA = Number.isFinite(a.stability) ? a.stability : 999;
    const stabB = Number.isFinite(b.stability) ? b.stability : 999;
    return stabA - stabB;
  });

  return cards.slice(0, limit).map((card) => {
    const word = wordsById.get(card.id) || null;
    return {
      id: card.id,
      hanzi: word?.hanzi?.simplified || card.id,
      pinyin: word?.pinyinMarks || '',
      thaiMeaning: word?.thaiMeaning || '',
      lapses: card.lapses || 0,
      stabilityDays: Number.isFinite(card.stability) ? Math.round(card.stability * 10) / 10 : 0
    };
  });
}

/**
 * Builds a 7-day review due forecast starting from today (dayOffset 0..6).
 * Cards already overdue are counted in today's bucket (dayOffset 0).
 * @param {Record<string, any>} cardsMap
 * @param {number} [nowMs]
 */
export function buildSevenDayForecast(cardsMap = {}, nowMs = Date.now()) {
  const startOfToday = new Date(nowMs);
  startOfToday.setHours(0, 0, 0, 0);
  const baseMs = startOfToday.getTime();

  const buckets = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(baseMs + i * DAY_MS);
    return {
      dayOffset: i,
      labelThai: i === 0 ? 'วันนี้' : THAI_WEEKDAYS[d.getDay()],
      dueCount: 0
    };
  });

  for (const card of Object.values(cardsMap || {})) {
    if (!card || !Number.isFinite(card.due)) continue;
    if (card.due <= baseMs + DAY_MS) {
      buckets[0].dueCount += 1;
      continue;
    }
    const diffDays = Math.floor((card.due - baseMs) / DAY_MS);
    if (diffDays >= 1 && diffDays < 7) {
      buckets[diffDays].dueCount += 1;
    }
  }

  return buckets;
}
