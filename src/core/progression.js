/**
 * Phase 7 Progression, XP, Daily Goal Ring, Streaks, Streak Freeze, & Onboarding state.
 * Rule: XP is awarded ONLY for accurate recall and completed reviews/lessons — NEVER for opening the app.
 */

export const PROGRESSION_KEY = 'progress.state';
export const MAX_STREAK_FREEZES = 2;

export const DAILY_TIME_GOALS = Object.freeze({
  5: 20,
  10: 40,
  15: 60,
  20: 80
});

export function toLocalDateKey(timestampMs = Date.now()) {
  const d = new Date(timestampMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function diffCalendarDays(dateKeyA, dateKeyB) {
  if (!dateKeyA || !dateKeyB) return null;
  const msA = Date.parse(`${dateKeyA}T00:00:00Z`);
  const msB = Date.parse(`${dateKeyB}T00:00:00Z`);
  if (!Number.isFinite(msA) || !Number.isFinite(msB)) return null;
  return Math.round((msB - msA) / (24 * 60 * 60 * 1000));
}

export function createInitialProgressState() {
  return {
    totalXp: 0,
    todayXp: 0,
    todayDate: null,
    dailyGoalXp: 40,
    goalMetToday: false,
    streakDays: 0,
    streakFreezes: 1,
    lastActiveDate: null,
    freezeUsedOnDate: null,
    completedLessonIds: [],
    onboarding: {
      completed: false,
      goal: null,
      targetHsk: null,
      level: null,
      focusSkill: null,
      learningStyle: null,
      dailyMinutes: 10
    }
  };
}

export function sanitizeProgressState(raw) {
  const base = createInitialProgressState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    completedLessonIds: Array.isArray(raw.completedLessonIds)
      ? [...new Set(raw.completedLessonIds)]
      : [],
    onboarding: {
      ...base.onboarding,
      ...(raw.onboarding && typeof raw.onboarding === 'object' ? raw.onboarding : {})
    }
  };
}

/**
 * Syncs calendar-day rollover on app open WITHOUT awarding any XP.
 * Consumes a streak freeze if yesterday was missed, or resets expired streaks (>2 days missed).
 */
export function syncProgressOnOpen(state, nowMs = Date.now()) {
  const s = sanitizeProgressState(state);
  const today = toLocalDateKey(nowMs);

  let todayXp = s.todayDate === today ? s.todayXp : 0;
  let goalMetToday = s.todayDate === today ? s.goalMetToday : false;
  let { streakDays, streakFreezes, freezeUsedOnDate } = s;

  if (s.lastActiveDate) {
    const gap = diffCalendarDays(s.lastActiveDate, today);
    if (gap === 2 && freezeUsedOnDate !== today) {
      if (streakFreezes > 0 && streakDays > 0) {
        streakFreezes -= 1;
        freezeUsedOnDate = today;
      } else {
        streakDays = 0;
      }
    } else if (gap !== null && gap > 2) {
      streakDays = 0;
    }
  }

  return {
    ...s,
    todayDate: today,
    todayXp,
    goalMetToday,
    streakDays,
    streakFreezes,
    freezeUsedOnDate
  };
}

/**
 * Pure transition awarding XP for accurate recall / completed review or lesson.
 * Ignores zero/negative XP calls so non-accurate events never inflate XP or streaks.
 */
export function recordEarnedXp(state, xpAmount, nowMs = Date.now()) {
  const synced = syncProgressOnOpen(state, nowMs);
  const gained = Math.max(0, Math.round(Number(xpAmount) || 0));
  if (gained === 0) {
    return synced;
  }

  const today = toLocalDateKey(nowMs);
  let { streakDays, streakFreezes, lastActiveDate, goalMetToday } = synced;

  if (lastActiveDate !== today) {
    const gap = lastActiveDate ? diffCalendarDays(lastActiveDate, today) : null;
    if (gap === null || streakDays === 0) {
      streakDays = 1;
    } else if (gap === 1 || (gap === 2 && synced.freezeUsedOnDate === today)) {
      streakDays += 1;
    } else {
      streakDays = 1;
    }
    lastActiveDate = today;
  }

  const nextTodayXp = synced.todayXp + gained;
  const nextTotalXp = synced.totalXp + gained;

  if (!goalMetToday && nextTodayXp >= synced.dailyGoalXp) {
    goalMetToday = true;
    streakFreezes = Math.min(MAX_STREAK_FREEZES, streakFreezes + 1);
  }

  return {
    ...synced,
    totalXp: nextTotalXp,
    todayXp: nextTodayXp,
    todayDate: today,
    goalMetToday,
    streakDays,
    streakFreezes,
    lastActiveDate
  };
}

/**
 * Marks a lesson completed, awards XP, and unlocks the next node on the map.
 */
export function completeLessonNode(state, lessonId, xpReward = 20, nowMs = Date.now()) {
  const afterXp = recordEarnedXp(state, xpReward, nowMs);
  const set = new Set(afterXp.completedLessonIds);
  set.add(lessonId);
  return {
    ...afterXp,
    completedLessonIds: [...set]
  };
}

/**
 * Saves onboarding questionnaire answers and optional placement unlocks.
 */
export function applyOnboardingResult(
  state,
  {
    goal,
    targetHsk = null,
    level,
    focusSkill = null,
    learningStyle = null,
    dailyMinutes,
    unlockedLessonIds = []
  }
) {
  const s = sanitizeProgressState(state);
  const mins = DAILY_TIME_GOALS[dailyMinutes] ? Number(dailyMinutes) : 10;
  const completedSet = new Set([...s.completedLessonIds, ...unlockedLessonIds]);

  return {
    ...s,
    dailyGoalXp: DAILY_TIME_GOALS[mins],
    completedLessonIds: [...completedSet],
    onboarding: {
      completed: true,
      goal: goal || 'travel',
      targetHsk: targetHsk || null,
      level: level || 'zero',
      focusSkill: focusSkill || 'balanced',
      learningStyle: learningStyle || 'guided',
      dailyMinutes: mins
    }
  };
}

/**
 * Computes unlocked/completed status for each lesson node and picks the primary Continue node.
 */
export function buildMapProgress(lessons, completedLessonIds = []) {
  const doneSet = new Set(completedLessonIds);
  const sorted = [...lessons].sort((a, b) => a.order - b.order);

  const nodes = sorted.map((lesson, idx) => {
    const completed = doneSet.has(lesson.id);
    const unlocked = idx === 0 || doneSet.has(sorted[idx - 1].id) || completed;
    return {
      lesson,
      completed,
      unlocked
    };
  });

  const continueNode =
    nodes.find((n) => n.unlocked && !n.completed) || nodes[nodes.length - 1] || null;

  return { nodes, continueNode };
}

export function createProgressionService({ storage, clock = () => Date.now() }) {
  async function getState() {
    const raw = await storage.get(PROGRESSION_KEY, null);
    const synced = syncProgressOnOpen(raw, clock());
    await storage.set(PROGRESSION_KEY, synced);
    return synced;
  }

  async function awardXp(amount) {
    const current = await getState();
    const prevXp = current.totalXp;
    const updated = recordEarnedXp(current, amount, clock());
    await storage.set(PROGRESSION_KEY, updated);
    return { prevXp, state: updated };
  }

  async function markLessonCompleted(lessonId, xpReward = 20) {
    const current = await getState();
    const prevXp = current.totalXp;
    const updated = completeLessonNode(current, lessonId, xpReward, clock());
    await storage.set(PROGRESSION_KEY, updated);
    return { prevXp, state: updated };
  }

  async function completeOnboarding(payload) {
    const current = await getState();
    const updated = applyOnboardingResult(current, payload);
    await storage.set(PROGRESSION_KEY, updated);
    return updated;
  }

  return { getState, awardXp, markLessonCompleted, completeOnboarding };
}
