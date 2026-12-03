/**
 * Phase 5 Lesson Player Screen (#/lesson).
 * Features thin progress bar, always-visible exit button, one question per screen,
 * soft green/orange bottom feedback bar, wrong-answer re-queue, and review-log integration.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { createSpeechPlayer, triggerHaptic } from '../core/audio.js';
import {
  prefersReducedMotion,
  animateXpCountUp,
  launchCelebrationBurst,
  showXpToast
} from '../ui/motion.js';
import { createProgressionService } from '../core/progression.js';
import {
  createLessonSession,
  answerCurrentExercise,
  recordExerciseOutcomeToLog
} from '../core/lesson-engine.js';
import { renderExerciseInteractive } from '../ui/components/exercise-views.js';
import {
  createLoadingCard,
  createEmptyStateCard,
  createErrorStateCard
} from '../ui/components/state-cards.js';

import {
  fetchLevelLessons,
  resolveLevelFromLessonId
} from '../core/curriculum.js';

export async function fetchLessons(level = 1, fetcher = globalThis.fetch) {
  return fetchLevelLessons(level, fetcher);
}

export function createLessonScreen(options = {}) {
  const requestedId = options.lessonId || null;
  const targetLevel = options.level || resolveLevelFromLessonId(requestedId);
  const loadLessons = options.loadLessons || (() => fetchLessons(targetLevel));
  const speech = options.speech || createSpeechPlayer();
  const sfx = options.sfxController || null;
  const progression = options.progression || createProgressionService({ storage });

  const root = document.createElement('section');
  root.className = 'lesson-screen';
  root.dataset.screen = '/lesson';

  // Always-visible header: exit button + thin progress bar + step counter
  const header = document.createElement('div');
  header.className = 'lesson-header';

  const exitLink = document.createElement('a');
  exitLink.className = 'lesson-exit-btn';
  exitLink.href = '#/home';
  exitLink.dataset.testid = 'lesson-exit-btn';
  exitLink.setAttribute('aria-label', 'ออกจากบทเรียนกลับหน้าแรก');
  exitLink.textContent = '✕ ออก';

  const track = document.createElement('div');
  track.className = 'lesson-progress-track';
  const fill = document.createElement('div');
  fill.className = 'lesson-progress-fill';
  track.appendChild(fill);

  const counterEl = document.createElement('span');
  counterEl.className = 'sub-meaning';
  counterEl.dataset.testid = 'lesson-counter';
  counterEl.textContent = '0/0';

  header.append(exitLink, track, counterEl);

  const stage = document.createElement('div');
  stage.className = 'lesson-screen';

  const feedbackSlot = document.createElement('div');

  let allLessons = [];
  let activeLesson = null;
  let session = null;
  let pendingGrade = null;
  let completionReward = null;
  let celebrationTimer = null;
  let destroyed = false;

  function syncProgress() {
    if (!session) return;
    const total = Math.max(session.queue.length, 1);
    const done = Math.min(session.cursor, total);
    fill.style.setProperty('--lesson-progress', String(done / total));
    counterEl.textContent = `${Math.min(session.cursor + 1, total)}/${total}`;
  }

  async function handleSubmitAnswer(userAnswer) {
    if (!session || pendingGrade) return;
    const currentItem = session.queue[session.cursor];
    const { grade, session: nextSession } = answerCurrentExercise(session, userAnswer);
    pendingGrade = { grade, nextSession };

    triggerHaptic(grade.correct ? 10 : 20, { reducedMotion: prefersReducedMotion() });
    if (sfx) {
      sfx.play(grade.correct ? 'success' : 'wrong');
    }

    await recordExerciseOutcomeToLog({
      storage,
      wordIds: currentItem.exercise.wordIds,
      correct: grade.correct
    });

    if (destroyed) return;
    renderCurrentStep();
  }

  function renderFeedbackBar() {
    feedbackSlot.replaceChildren();
    if (!pendingGrade) return;

    const { grade, nextSession } = pendingGrade;
    const bar = document.createElement('div');
    bar.className = `lesson-feedback-bar ${grade.correct ? 'is-correct' : 'is-wrong'}`;
    bar.dataset.testid = 'lesson-feedback-bar';

    const heading = document.createElement('p');
    heading.className = 'feedback-heading';
    heading.textContent = grade.correct
      ? 'ถูกต้อง! เยี่ยมมาก'
      : `คำตอบที่ถูกคือ: ${grade.rightAnswer}`;

    const reason = document.createElement('p');
    reason.className = 'feedback-reason';
    reason.textContent = grade.reasonThai;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'primary-action-btn';
    nextBtn.dataset.testid = 'lesson-continue-btn';
    nextBtn.textContent = nextSession.completed ? 'จบบทเรียน →' : 'ข้อต่อไป →';
    nextBtn.addEventListener('click', async () => {
      session = nextSession;
      pendingGrade = null;
      speech.resetTapMemory();
      if (session.completed) {
        const rewardXp = activeLesson.xpReward || 20;
        completionReward = await progression.markLessonCompleted(activeLesson.id, rewardXp);
        events.emit('lesson:complete', {
          lessonId: activeLesson.id,
          xpReward: rewardXp,
          firstTryCorrect: session.firstTryCorrect,
          totalOriginal: session.totalOriginal
        });
      }
      if (!destroyed) renderCurrentStep();
    });

    bar.append(heading, reason, nextBtn);
    feedbackSlot.appendChild(bar);
  }

  function renderCompletionView() {
    fill.style.setProperty('--lesson-progress', '1');
    counterEl.textContent = `${session.queue.length}/${session.queue.length}`;
    feedbackSlot.replaceChildren();

    const card = document.createElement('div');
    card.className = 'shell-card';
    card.dataset.testid = 'lesson-complete-card';

    // Skippable level-complete celebration (< 2 seconds auto-dismiss)
    const banner = document.createElement('div');
    banner.className = 'celebration-banner';
    banner.dataset.testid = 'level-celebration';

    const celText = document.createElement('div');
    const xpTicker = document.createElement('strong');
    xpTicker.dataset.testid = 'celebration-xp';
    const prevXp = completionReward ? completionReward.prevXp : 0;
    const newXp = completionReward ? completionReward.state.totalXp : activeLesson.xpReward || 20;
    animateXpCountUp(xpTicker, prevXp, newXp, 420);
    if (sfx) sfx.play('celebrate');
    launchCelebrationBurst(card);
    showXpToast(activeLesson.xpReward || 20, 'ผ่านบทเรียนแล้ว!');

    const streakSpan = document.createElement('div');
    streakSpan.className = 'sub-meaning';
    const streakDays = completionReward ? completionReward.state.streakDays : 1;
    streakSpan.textContent = `ปลดล็อกด่านถัดไปแล้ว! · สตรีค ${streakDays} วัน 🔥`;
    celText.append(xpTicker, streakSpan);

    const skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.className = 'icon-btn';
    skipBtn.dataset.testid = 'skip-celebration-btn';
    skipBtn.textContent = 'ข้าม ✕';
    const dismissCelebration = () => {
      if (celebrationTimer) clearTimeout(celebrationTimer);
      banner.hidden = true;
    };
    skipBtn.addEventListener('click', dismissCelebration);
    celebrationTimer = setTimeout(dismissCelebration, 1600);
    banner.append(celText, skipBtn);

    const tag = document.createElement('span');
    tag.className = 'shell-phase-tag';
    tag.textContent = 'เรียนจบบทแล้ว!';

    const title = document.createElement('h1');
    title.className = 'shell-title';
    title.textContent = activeLesson.titleThai;

    const note = document.createElement('p');
    note.className = 'shell-note';
    note.textContent = `ตอบถูกตั้งแต่รอบแรก ${session.firstTryCorrect} / ${session.totalOriginal} ข้อ · บันทึกผลลงตารางทบทวนเรียบร้อย`;

    card.append(banner, tag, title, note);

    // Quick switcher for the 3 Unit 1 lessons + back to Home
    const nav = document.createElement('div');
    nav.className = 'choice-stack';
    for (const l of allLessons) {
      if (l.id === activeLesson.id) continue;
      const link = document.createElement('a');
      link.className = 'subroute-link';
      link.href = `#/lesson?id=${encodeURIComponent(l.id)}`;
      link.textContent = `ไปต่อ: ${l.titleThai} →`;
      nav.appendChild(link);
    }

    const homeBtn = document.createElement('a');
    homeBtn.className = 'subroute-link';
    homeBtn.href = '#/home';
    homeBtn.textContent = 'กลับหน้าแผนที่หลัก →';
    nav.appendChild(homeBtn);

    card.appendChild(nav);
    stage.replaceChildren(card);
  }

  function renderCurrentStep() {
    if (!session) return;
    if (session.completed) {
      renderCompletionView();
      return;
    }

    syncProgress();
    const currentItem = session.queue[session.cursor];
    const exEl = renderExerciseInteractive({
      exercise: currentItem.exercise,
      speech,
      locked: Boolean(pendingGrade),
      onSubmit: handleSubmitAnswer
    });

    if (currentItem.requeued) {
      const retryBadge = document.createElement('span');
      retryBadge.className = 'shell-phase-tag';
      retryBadge.textContent = 'ทวนข้อที่พลาดอีกทีนะ';
      exEl.prepend(retryBadge);
    }

    stage.replaceChildren(exEl);
    renderFeedbackBar();
  }

  async function init() {
    stage.replaceChildren(createLoadingCard('กำลังโหลดบทเรียน...'));

    try {
      allLessons = await loadLessons();
      if (destroyed) return;
      if (!Array.isArray(allLessons) || allLessons.length === 0) {
        stage.replaceChildren(
          createEmptyStateCard('ยังไม่มีบทเรียน', 'เนื้อหาบทเรียนกำลังเตรียมพร้อมเร็วๆ นี้')
        );
        return;
      }
      activeLesson =
        allLessons.find((l) => l.id === requestedId) || allLessons[0];
      session = createLessonSession(activeLesson);
      renderCurrentStep();
    } catch (err) {
      if (destroyed) return;
      stage.replaceChildren(
        createErrorStateCard(`เปิดบทเรียนไม่สำเร็จ ลองใหม่อีกทีนะ (${err.message})`, () => init())
      );
    }
  }

  root.append(header, stage, feedbackSlot);
  init();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      if (celebrationTimer) clearTimeout(celebrationTimer);
    }
  };
}
