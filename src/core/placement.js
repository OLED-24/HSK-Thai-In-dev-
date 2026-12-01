/**
 * Phase 7 Short 10-question placement test built from real validated HSK 1 words.
 * Determines which Zone 1 lessons a learner with prior knowledge can skip past.
 */

export const PLACEMENT_TARGET_SIMPLIFIED = Object.freeze([
  '好',
  '谢谢',
  '老师',
  '学生',
  '喝',
  '苹果',
  '今天',
  '现在',
  '学校',
  '飞机'
]);

/**
 * Generates 10 deterministic multiple-choice placement questions from HSK 1 vocabulary.
 */
export function buildPlacementQuestions(words) {
  const bySimp = new Map(words.map((w) => [w.hanzi.simplified, w]));
  const distractors = ['หนังสือ', 'แมว', 'โรงพยาบาล', 'เมื่อวานนี้'];

  return PLACEMENT_TARGET_SIMPLIFIED.map((simp, idx) => {
    const word = bySimp.get(simp) || words[idx];
    const wrongPool = words
      .filter((w) => w.id !== word.id)
      .filter((_, i) => (i + idx * 7) % 13 === 0)
      .slice(0, 3)
      .map((w) => w.thaiMeaning);

    while (wrongPool.length < 3) {
      wrongPool.push(distractors[wrongPool.length]);
    }

    // Rotate answer position deterministically across indices 0..3
    const choices = [...wrongPool];
    choices.splice(idx % 4, 0, word.thaiMeaning);

    return {
      index: idx,
      wordId: word.id,
      hanzi: word.hanzi.simplified,
      pinyin: word.pinyinMarks,
      choices,
      answer: word.thaiMeaning
    };
  });
}

/**
 * Evaluates placement score (0..10) and returns pre-completed lesson IDs + recommended lesson ID.
 */
export function evaluatePlacementScore(correctCount) {
  const score = Math.max(0, Number(correctCount) || 0);
  if (score >= 8) {
    return {
      score,
      unlockedLessonIds: ['hsk1-u1-l1', 'hsk1-u1-l2', 'hsk1-u1-l3', 'hsk1-u1-boss'],
      recommendedLessonId: 'hsk1-u2-l1',
      summaryThai: 'พื้นฐานแน่นมาก! ข้ามโซน 1 ไปเริ่มโซน 2 ได้เลย'
    };
  }
  if (score >= 5) {
    return {
      score,
      unlockedLessonIds: ['hsk1-u1-l1', 'hsk1-u1-l2'],
      recommendedLessonId: 'hsk1-u1-l3',
      summaryThai: 'พอมีพื้นฐานดีเลย! เริ่มต่อที่บทอาหารและด่านบอสโซน 1 นะ'
    };
  }
  return {
    score,
    unlockedLessonIds: [],
    recommendedLessonId: 'hsk1-u1-l1',
    summaryThai: 'มาปูพื้นฐานตั้งแต่บทแรกไปด้วยกัน รับรองจำแม่นแน่นอน!'
  };
}
