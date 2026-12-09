/**
 * Phase 3 Flashcard Study Screen controller.
 * Connects real FSRS scheduler + review log (Phase 1) and HSK 1 words (Phase 2)
 * with 3D flip, pinyin display modes, Web Speech API (zh-CN), haptics, and session summary.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { Rating } from '../core/scheduler.js';
import { createDeckService, DEFAULT_SESSION_LIMIT, STUDY_MODES } from '../core/deck.js';
import { createSpeechPlayer, triggerHaptic } from '../core/audio.js';
import { prefersReducedMotion, launchCelebrationBurst } from '../ui/motion.js';
import {
  createStudySkeleton,
  createFlashcardElement,
  createRatingButtons,
  createSessionSummaryView,
  createEmptyDueView
} from '../ui/components/flashcard-view.js';

const PINYIN_MODES = Object.freeze([
  { id: 'always', label: 'พินอิน: ตลอด' },
  { id: 'tap', label: 'พินอิน: แตะดู' },
  { id: 'hidden', label: 'พินอิน: ซ่อน' }
]);

export function createStudyScreen(options = {}) {
  const deck = options.deck || createDeckService({ storage });
  const speech = options.speech || createSpeechPlayer();
  const sfx = options.sfxController || null;

  const root = document.createElement('section');
  root.className = 'study-screen';
  root.dataset.screen = '/study';

  const toolbar = document.createElement('div');
  toolbar.className = 'study-toolbar';

  const progressRow = document.createElement('div');
  progressRow.className = 'study-progress-row';

  const counterEl = document.createElement('span');
  counterEl.dataset.testid = 'session-counter';
  counterEl.textContent = '0 / 0';

  const track = document.createElement('div');
  track.className = 'study-progress-track';
  const fill = document.createElement('div');
  fill.className = 'study-progress-fill';
  track.appendChild(fill);
  progressRow.append(counterEl, track);

  const studyModeGroup = document.createElement('div');
  studyModeGroup.className = 'study-mode-group';
  studyModeGroup.setAttribute('role', 'group');
  studyModeGroup.setAttribute('aria-label', 'โหมดทบทวนความจำ');

  const modeGroup = document.createElement('div');
  modeGroup.className = 'pinyin-mode-group';
  modeGroup.setAttribute('role', 'group');
  modeGroup.setAttribute('aria-label', 'โหมดแสดงพินอิน');

  const stageSlot = document.createElement('div');
  stageSlot.className = 'study-screen';

  const feedbackBar = document.createElement('div');
  feedbackBar.className = 'feedback-bar';
  feedbackBar.setAttribute('role', 'status');
  feedbackBar.setAttribute('aria-live', 'polite');

  const thumbZone = document.createElement('div');
  thumbZone.className = 'thumb-zone';

  let sessionData = null;
  let currentIndex = 0;
  let isFlipped = false;
  let tapRevealed = false;
  let pinyinMode = 'always';
  let studyMode = 'cn-to-th';
  let lastAutoPlayedCardId = null;
  let isTransitioning = false;
  let feedbackTimer = null;
  let destroyed = false;
  let ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };

  function syncModeButtons() {
    studyModeGroup.replaceChildren();
    for (const sm of STUDY_MODES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'study-mode-btn';
      btn.dataset.studyMode = sm.id;
      btn.setAttribute('aria-pressed', String(studyMode === sm.id));
      btn.textContent = sm.label;
      btn.addEventListener('click', async () => {
        studyMode = await deck.setStudyMode(sm.id);
        tapRevealed = false;
        isFlipped = false;
        lastAutoPlayedCardId = null;
        syncModeButtons();
        renderActiveStep();
      });
      studyModeGroup.appendChild(btn);
    }

    modeGroup.hidden = studyMode === 'th-to-cn' || studyMode === 'audio-only';
    modeGroup.replaceChildren();
    for (const m of PINYIN_MODES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pinyin-mode-btn';
      btn.dataset.pinyinMode = m.id;
      btn.setAttribute('aria-pressed', String(pinyinMode === m.id));
      btn.textContent = m.label;
      btn.addEventListener('click', async () => {
        pinyinMode = await deck.setPinyinMode(m.id);
        tapRevealed = false;
        syncModeButtons();
        renderActiveStep();
      });
      modeGroup.appendChild(btn);
    }
  }

  function showFeedback(message) {
    feedbackBar.textContent = message;
    feedbackBar.classList.add('is-visible');
    if (feedbackTimer) clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      feedbackBar.classList.remove('is-visible');
    }, 1400);
  }

  function updateProgressUI(total, completed) {
    const safeTotal = Math.max(total, 1);
    const ratio = Math.min(1, Math.max(0, completed / safeTotal));
    fill.style.setProperty('--progress-ratio', String(ratio));
    counterEl.textContent =
      total > 0 ? `${Math.min(completed + 1, total)} / ${total}` : '0 / 0';
  }

  function renderThumbControls(currentItem) {
    thumbZone.replaceChildren();
    if (!isFlipped) {
      const flipBtn = document.createElement('button');
      flipBtn.type = 'button';
      flipBtn.className = 'flip-btn';
      flipBtn.dataset.testid = 'flip-btn';
      flipBtn.textContent = 'พลิกดูคำตอบ';
      flipBtn.addEventListener('click', handleFlip);
      thumbZone.appendChild(flipBtn);
      return;
    }

    const previews = deck.getButtonPreviews(currentItem.card);
    const grid = createRatingButtons(previews, handleRate);
    thumbZone.appendChild(grid);
  }

  function handleFlip() {
    if (isTransitioning || isFlipped) return;
    isFlipped = true;
    triggerHaptic(10, { reducedMotion: prefersReducedMotion() });
    const inner = stageSlot.querySelector('.flashcard-inner');
    if (inner) {
      inner.classList.add('is-flipped');
      const [front, back] = inner.children;
      if (front) front.setAttribute('aria-hidden', 'true');
      if (back) back.setAttribute('aria-hidden', 'false');
    }
    const currentItem = sessionData.queue[currentIndex];
    renderThumbControls(currentItem);
  }

  async function handleRate(rating, label, intervalLabel) {
    if (isTransitioning) return;
    isTransitioning = true;
    triggerHaptic(14, { reducedMotion: prefersReducedMotion() });

    const currentItem = sessionData.queue[currentIndex];
    await deck.submitCardRating(currentItem.card, rating);
    events.emit('deck:updated', { rating });
    ratingCounts[rating] = (ratingCounts[rating] || 0) + 1;
    speech.resetTapMemory();
    if (sfx && rating >= 3) {
      sfx.play('success');
    }

    showFeedback(`บันทึก "${label}" · ทบทวนอีกครั้งใน ${intervalLabel}`);

    const stage = stageSlot.querySelector('.flashcard-stage');
    const exitDelay = prefersReducedMotion() ? 100 : 140;
    if (stage) {
      stage.classList.remove('is-entering');
      stage.classList.add('is-exiting');
    }

    setTimeout(() => {
      if (destroyed) return;
      currentIndex += 1;
      isFlipped = false;
      tapRevealed = false;
      isTransitioning = false;
      renderActiveStep();
    }, exitDelay);
  }

  function attachSwipeGesture(stage, currentItem) {
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let dragging = false;

    const resetSwipe = () => {
      dragging = false;
      pointerId = null;
      dx = 0;
      stage.classList.remove('is-swiping');
      stage.style.transform = '';
      delete stage.dataset.swipeDir;
    };

    stage.addEventListener('pointerdown', (e) => {
      if (!isFlipped || isTransitioning) return;
      if (e.target && typeof e.target.closest === 'function' && e.target.closest('button')) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      dragging = false;
    });

    stage.addEventListener('pointermove', (e) => {
      if (pointerId === null || e.pointerId !== pointerId || !isFlipped || isTransitioning) return;
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      if (!dragging) {
        if (Math.abs(deltaX) > 12 && Math.abs(deltaX) > Math.abs(deltaY)) {
          dragging = true;
          stage.classList.add('is-swiping');
        } else {
          return;
        }
      }
      dx = Math.max(-140, Math.min(140, deltaX));
      if (!prefersReducedMotion()) {
        stage.style.transform = `translateX(${dx}px) rotate(${(dx * 0.025).toFixed(2)}deg)`;
      }
      stage.dataset.swipeDir = dx < -24 ? 'again' : dx > 24 ? 'good' : '';
    });

    const onEnd = (e) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      const finalDx = dx;
      const wasDragging = dragging;
      resetSwipe();
      if (!wasDragging || !isFlipped || isTransitioning) return;
      if (finalDx <= -80) {
        const previews = deck.getButtonPreviews(currentItem.card);
        handleRate(Rating.Again, 'ลืม', previews[Rating.Again]);
      } else if (finalDx >= 80) {
        const previews = deck.getButtonPreviews(currentItem.card);
        handleRate(Rating.Good, 'จำได้', previews[Rating.Good]);
      }
    };

    stage.addEventListener('pointerup', onEnd);
    stage.addEventListener('pointercancel', resetSwipe);
  }

  function renderActiveStep() {
    if (!sessionData) return;
    const total = sessionData.queue.length;

    if (total === 0) {
      toolbar.hidden = true;
      thumbZone.replaceChildren();
      stageSlot.replaceChildren(
        createEmptyDueView({
          totalActiveCards: sessionData.totalActiveCards,
          remainingUnseenCount: sessionData.remainingUnseenCount,
          nextDueMs: sessionData.nextDueMs,
          nowMs: sessionData.nowMs,
          onUnlockMore: async () => {
            await deck.unlockNextBatch(DEFAULT_SESSION_LIMIT);
            await startFreshSession();
          }
        })
      );
      return;
    }

    if (currentIndex >= total) {
      toolbar.hidden = false;
      fill.style.setProperty('--progress-ratio', '1');
      counterEl.textContent = `${total} / ${total}`;
      thumbZone.replaceChildren();
      stageSlot.replaceChildren(
        createSessionSummaryView({
          counts: ratingCounts,
          totalReviewed: total,
          remainingUnseenCount: sessionData.remainingUnseenCount,
          onContinue: () => startFreshSession(),
          onUnlockMore: async () => {
            await deck.unlockNextBatch(DEFAULT_SESSION_LIMIT);
            await startFreshSession();
          }
        })
      );
      if (sfx) sfx.play('celebrate');
      launchCelebrationBurst(stageSlot);
      return;
    }

    toolbar.hidden = false;
    updateProgressUI(total, currentIndex);

    const currentItem = sessionData.queue[currentIndex];
    const { stage } = createFlashcardElement({
      word: currentItem.word,
      pinyinMode,
      studyMode,
      tapRevealed,
      isFlipped,
      onFlip: handleFlip,
      onSpeakWord: () =>
        speech.speak(currentItem.word.audioRef.text, `word:${currentItem.word.id}`),
      onSpeakExample: () =>
        currentItem.word.example?.hanzi
          ? speech.speak(currentItem.word.example.hanzi, `ex:${currentItem.word.id}`)
          : { isSlow: false },
      onRevealPinyin: () => {
        tapRevealed = true;
        renderActiveStep();
      }
    });

    attachSwipeGesture(stage, currentItem);
    stageSlot.replaceChildren(stage);
    renderThumbControls(currentItem);

    if (
      studyMode === 'audio-only' &&
      !isFlipped &&
      lastAutoPlayedCardId !== currentItem.word.id
    ) {
      lastAutoPlayedCardId = currentItem.word.id;
      try {
        speech.speak(currentItem.word.audioRef.text, `word:${currentItem.word.id}`);
      } catch {
        // Ignore speech synthesis failures on unsupported environments
      }
    }
  }

  async function startFreshSession() {
    currentIndex = 0;
    isFlipped = false;
    tapRevealed = false;
    lastAutoPlayedCardId = null;
    isTransitioning = false;
    ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };

    stageSlot.replaceChildren(createStudySkeleton());
    thumbZone.replaceChildren();

    try {
      [pinyinMode, studyMode] = await Promise.all([
        deck.getPinyinMode(),
        deck.getStudyMode ? deck.getStudyMode() : Promise.resolve('cn-to-th')
      ]);
      sessionData = await deck.loadSession(DEFAULT_SESSION_LIMIT);
      if (destroyed) return;
      syncModeButtons();
      renderActiveStep();
    } catch (err) {
      if (destroyed) return;
      const errCard = document.createElement('div');
      errCard.className = 'shell-card';
      errCard.setAttribute('role', 'alert');
      const msg = document.createElement('p');
      msg.className = 'shell-note';
      msg.textContent = `โหลดคำศัพท์ไม่สำเร็จ ลองเช็กการเชื่อมต่ออีกทีนะ (${err.message})`;
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'primary-action-btn';
      retryBtn.textContent = 'ลองใหม่อีกครั้ง';
      retryBtn.addEventListener('click', () => startFreshSession());
      errCard.append(msg, retryBtn);
      stageSlot.replaceChildren(errCard);
    }
  }

  toolbar.append(progressRow, studyModeGroup, modeGroup);
  root.append(toolbar, stageSlot, feedbackBar, thumbZone);
  const unsubscribeLevel = events.on('curriculum:levelChange', () => {
    if (!destroyed) startFreshSession();
  });
  startFreshSession();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      unsubscribeLevel();
      if (feedbackTimer) clearTimeout(feedbackTimer);
    }
  };
}
