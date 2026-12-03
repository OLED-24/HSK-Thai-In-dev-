import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import {
  createInitialProgressState,
  syncProgressOnOpen,
  recordEarnedXp,
  completeLessonNode,
  applyOnboardingResult,
  buildMapProgress
} from '../src/core/progression.js';
import {
  buildPlacementQuestions,
  evaluatePlacementScore
} from '../src/core/placement.js';
import { ONBOARDING_QUESTIONS } from '../src/ui/components/onboarding-view.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const D1 = Date.UTC(2026, 11, 1, 9, 0, 0);

test('progression: opening app grants 0 XP; accurate recall grants XP, streak, and freeze', () => {
  let state = createInitialProgressState();

  // Opening the app on Day 1 grants 0 XP and 0 streak
  state = syncProgressOnOpen(state, D1);
  assert.equal(state.totalXp, 0);
  assert.equal(state.streakDays, 0);

  // Completing reviews on Day 1 awards XP and starts streak = 1
  state = recordEarnedXp(state, 20, D1);
  assert.equal(state.totalXp, 20);
  assert.equal(state.todayXp, 20);
  assert.equal(state.streakDays, 1);
  assert.equal(state.streakFreezes, 1);

  // Hitting daily goal (40 XP) replenishes freeze up to max 2
  state = recordEarnedXp(state, 20, D1 + 1000);
  assert.equal(state.todayXp, 40);
  assert.equal(state.goalMetToday, true);
  assert.equal(state.streakFreezes, 2);

  // Day 2 consecutive activity -> streak = 2, todayXp resets cleanly
  state = recordEarnedXp(state, 10, D1 + DAY_MS);
  assert.equal(state.todayXp, 10);
  assert.equal(state.streakDays, 2);

  // Skip Day 3 completely, open & study on Day 4 -> consumes 1 freeze and keeps streak growing to 3!
  state = syncProgressOnOpen(state, D1 + 3 * DAY_MS);
  assert.equal(state.streakFreezes, 1);
  assert.equal(state.streakDays, 2);

  state = recordEarnedXp(state, 15, D1 + 3 * DAY_MS);
  assert.equal(state.streakDays, 3);
});

test('progression & placement: unlocks next map level and evaluates 10-question placement test', async () => {
  const lessonsRaw = await readFile(resolve(process.cwd(), 'data/lessons-hsk1-unit1.json'), 'utf8');
  const lessons = JSON.parse(lessonsRaw);

  let state = createInitialProgressState();
  state = applyOnboardingResult(state, { goal: 'exam', level: 'zero', dailyMinutes: 5 });
  assert.equal(state.onboarding.completed, true);
  assert.equal(state.dailyGoalXp, 20);

  const map0 = buildMapProgress(lessons, state.completedLessonIds);
  assert.equal(map0.continueNode.lesson.id, 'hsk1-u1-l1');
  assert.equal(map0.nodes[1].unlocked, false);

  state = completeLessonNode(state, 'hsk1-u1-l1', 20, D1);
  const map1 = buildMapProgress(lessons, state.completedLessonIds);
  assert.equal(map1.continueNode.lesson.id, 'hsk1-u1-l2');
  assert.equal(map1.nodes[1].unlocked, true);

  // Verify 10-question placement test from HSK 1 words
  const wordsRaw = await readFile(resolve(process.cwd(), 'data/hsk1.json'), 'utf8');
  const words = JSON.parse(wordsRaw);
  const pQuestions = buildPlacementQuestions(words);
  assert.equal(pQuestions.length, 10);

  const highPlacement = evaluatePlacementScore(9);
  assert.equal(highPlacement.recommendedLessonId, 'hsk1-u2-l1');
  assert.equal(highPlacement.unlockedLessonIds.length, 4);
});

test('onboarding: includes 6 questions targeting HSK 1-9 (never HSK 1-6) and persists extended answers', () => {
  assert.equal(ONBOARDING_QUESTIONS.length, 6);

  const allText = ONBOARDING_QUESTIONS.flatMap((q) => [
    q.title,
    q.subtitle || '',
    ...q.options.map((o) => o.label)
  ]).join('\n');

  assert.match(allText, /HSK 1–9/);
  assert.doesNotMatch(allText, /HSK 1[–-]6/);

  let state = createInitialProgressState();
  state = applyOnboardingResult(state, {
    goal: 'exam',
    targetHsk: 'hsk7-9',
    level: 'zero',
    focusSkill: 'listening-tones',
    learningStyle: 'exam-prep',
    dailyMinutes: 20
  });
  assert.equal(state.onboarding.completed, true);
  assert.equal(state.onboarding.targetHsk, 'hsk7-9');
  assert.equal(state.onboarding.focusSkill, 'listening-tones');
  assert.equal(state.onboarding.learningStyle, 'exam-prep');
  assert.equal(state.dailyGoalXp, 80);
});
