/**
 * Phase 4 Tone Trainer Screen (#/tones).
 * Renders self-drawing SVG contours, per-tone accuracy, weak-spot banner,
 * and a 10-question minimal-pair listen-and-choose TTS drill.
 */

import { storage } from '../core/storage.js';
import { TONE_META } from '../core/tones.js';
import { createSpeechPlayer, triggerHaptic } from '../core/audio.js';
import { prefersReducedMotion, launchCelebrationBurst } from '../ui/motion.js';
import {
  DRILL_QUESTION_COUNT,
  buildToneFeedbackThai,
  createToneTrainerService,
  getToneAccuracy,
  getWeakTonePairs
} from '../core/tone-drill.js';
import { createToneContoursGrid } from '../ui/components/tone-contours.js';
import { setIconLabel } from '../ui/components/icons.js';
import {
  createLoadingCard,
  createEmptyStateCard,
  createErrorStateCard
} from '../ui/components/state-cards.js';

const CHOICE_SPECS = Object.freeze([
  { tone: 1, hint: 'สูงคงที่' },
  { tone: 2, hint: 'พุ่งขึ้น' },
  { tone: 3, hint: 'ต่ำ-ช้อนขึ้น' },
  { tone: 4, hint: 'ทิ้งดิ่งลง' }
]);

export function createTonesScreen(options = {}) {
  const service = options.service || createToneTrainerService({ storage });
  const speech = options.speech || createSpeechPlayer();
  const sfx = options.sfxController || null;

  const root = document.createElement('section');
  root.className = 'tones-screen';
  root.dataset.screen = '/tones';

  const contoursSlot = document.createElement('div');
  const weakBanner = document.createElement('div');
  weakBanner.className = 'weak-spot-banner';
  weakBanner.dataset.testid = 'weak-spot-banner';

  const drillSlot = document.createElement('div');

  let drill = null;
  let qIndex = 0;
  let answeredChoice = null;
  let correctCount = 0;
  let destroyed = false;

  function updateHeaderIndicators(stats) {
    const accuracy = getToneAccuracy(stats);
    const weakPairs = getWeakTonePairs(stats);
    const [tA, tB] = weakPairs[0].pair;

    contoursSlot.replaceChildren(
      createToneContoursGrid({
        accuracy,
        onPlaySample: (hanzi, key) => speech.speak(hanzi, key)
      })
    );

    const mistakeNote =
      weakPairs[0].mistakes > 0
        ? `สลับกัน ${weakPairs[0].mistakes} ครั้ง — จัดชุดคำคู่เทียบให้แล้ว`
        : 'จุดที่คนไทยสับสนบ่อย — ลองฟังเทียบกันดูนะ';
    weakBanner.textContent = `โฟกัสคู่เสียง: เสียง ${tA} (${TONE_META[tA].markSymbol}) ↔ เสียง ${tB} (${TONE_META[tB].markSymbol}) · ${mistakeNote}`;
  }

  function renderDrillStep() {
    if (!drill) return;

    if (qIndex >= drill.questions.length) {
      const card = document.createElement('div');
      card.className = 'drill-card';
      card.dataset.testid = 'tone-drill-summary';

      const tag = document.createElement('span');
      tag.className = 'shell-phase-tag';
      tag.textContent = 'จบชุดฝึกโทนเสียง';

      const title = document.createElement('h1');
      title.className = 'shell-title';
      title.textContent = `ตอบถูก ${correctCount} / ${drill.questions.length} ข้อ`;

      const note = document.createElement('p');
      note.className = 'shell-note';
      note.textContent =
        correctCount >= 8
          ? 'หูไวมาก! แยกโทนเสียงได้แม่นยำขึ้นเยอะเลย'
          : 'ค่อยๆ ฟังจับทิศทางเสียงขึ้น-ลงนะ รอบต่อไปจะเน้นคู่เสียงที่ยังสับสนให้';

      const restartBtn = document.createElement('button');
      restartBtn.type = 'button';
      restartBtn.className = 'primary-action-btn';
      restartBtn.dataset.testid = 'tone-restart-btn';
      restartBtn.textContent = 'ฝึกชุดใหม่อีก 10 ข้อ';
      restartBtn.addEventListener('click', () => startDrill());

      card.append(tag, title, note, restartBtn);
      drillSlot.replaceChildren(card);
      if (sfx) sfx.play('celebrate');
      launchCelebrationBurst(card);
      return;
    }

    const q = drill.questions[qIndex];
    const card = document.createElement('div');
    card.className = 'drill-card';

    const progressRow = document.createElement('div');
    progressRow.className = 'study-progress-row';
    const counter = document.createElement('span');
    counter.dataset.testid = 'tone-drill-counter';
    counter.textContent = `ข้อ ${qIndex + 1} / ${drill.questions.length}`;
    const pairTag = document.createElement('span');
    pairTag.textContent = `คู่เทียบ เสียง ${q.pair[0]} ↔ เสียง ${q.pair[1]}`;
    progressRow.append(counter, pairTag);

    const hero = document.createElement('div');
    hero.className = 'drill-listen-hero';

    const listenBtn = document.createElement('button');
    listenBtn.type = 'button';
    listenBtn.className = 'drill-listen-btn';
    listenBtn.dataset.testid = 'tone-listen-btn';
    listenBtn.dataset.sfx = 'none';
    setIconLabel(listenBtn, 'speaker', 'ฟังเสียงคำศัพท์');
    listenBtn.addEventListener('click', () => {
      const res = speech.speak(q.targetWord.hanzi.simplified, `tone-q-${qIndex}`);
      setIconLabel(listenBtn, res.isSlow ? 'slow' : 'speaker', res.isSlow ? 'เล่นช้าลง' : 'ฟังเสียงคำศัพท์');
    });

    const subHint = document.createElement('span');
    subHint.className = 'sub-meaning';
    subHint.textContent =
      answeredChoice === null
        ? `ความหมายใบ้: "${q.targetWord.thaiMeaning}" (แตะซ้ำเพื่อฟังช้าลง)`
        : `${q.targetWord.hanzi.simplified} (${q.targetWord.pinyinMarks}) · ${q.targetWord.thaiMeaning}`;

    hero.append(listenBtn, subHint);

    const choiceGrid = document.createElement('div');
    choiceGrid.className = 'tone-choice-grid';

    for (const c of CHOICE_SPECS) {
      const meta = TONE_META[c.tone];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tone-choice-btn';
      btn.dataset.toneChoice = String(c.tone);
      btn.disabled = answeredChoice !== null;

      if (answeredChoice !== null) {
        if (c.tone === q.targetTone) btn.dataset.state = 'correct';
        else if (c.tone === answeredChoice) btn.dataset.state = 'wrong';
      }

      const top = document.createElement('strong');
      top.style.color = meta.colorToken;
      top.textContent = `${meta.labelThai} ${meta.markSymbol}`;

      const sub = document.createElement('span');
      sub.className = 'rating-interval';
      sub.textContent = c.hint;

      btn.append(top, sub);
      btn.addEventListener('click', () => handleChooseTone(c.tone));
      choiceGrid.appendChild(btn);
    }

    card.append(progressRow, hero, choiceGrid);

    if (answeredChoice !== null) {
      const fb = buildToneFeedbackThai(q, answeredChoice);
      const fbBox = document.createElement('div');
      fbBox.className = `tone-feedback-box ${fb.correct ? 'is-correct' : 'is-wrong'}`;
      fbBox.dataset.testid = 'tone-feedback-box';

      const h = document.createElement('p');
      h.className = 'tone-feedback-title';
      h.textContent = fb.headline;

      const d = document.createElement('p');
      d.className = 'tone-feedback-detail';
      d.textContent = fb.detail;

      fbBox.append(h, d);

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'primary-action-btn';
      nextBtn.dataset.testid = 'tone-next-btn';
      nextBtn.textContent = qIndex + 1 < drill.questions.length ? 'ข้อต่อไป →' : 'ดูสรุปผล →';
      nextBtn.addEventListener('click', () => {
        qIndex += 1;
        answeredChoice = null;
        speech.resetTapMemory();
        renderDrillStep();
      });

      card.append(fbBox, nextBtn);
    }

    drillSlot.replaceChildren(card);
  }

  async function handleChooseTone(chosenTone) {
    if (answeredChoice !== null || !drill) return;
    answeredChoice = chosenTone;
    const q = drill.questions[qIndex];
    const isCorrect = chosenTone === q.targetTone;
    if (isCorrect) {
      correctCount += 1;
    }
    if (sfx) {
      sfx.play(isCorrect ? 'success' : 'wrong');
    }
    triggerHaptic(12, { reducedMotion: prefersReducedMotion() });
    const updatedStats = await service.submitAttempt(q.targetTone, chosenTone);
    if (destroyed) return;
    updateHeaderIndicators(updatedStats);
    renderDrillStep();
  }

  async function startDrill() {
    qIndex = 0;
    answeredChoice = null;
    correctCount = 0;
    drillSlot.replaceChildren(createLoadingCard('กำลังเตรียมชุดฝึกแยกโทนเสียง...'));

    try {
      drill = await service.createDrill(DRILL_QUESTION_COUNT);
      if (destroyed) return;
      if (!drill.questions.length) {
        drillSlot.replaceChildren(
          createEmptyStateCard('ยังไม่มีคำสำหรับฝึกโทน', 'กรุณาตรวจสอบชุดข้อมูลคำศัพท์ HSK 1')
        );
        return;
      }
      updateHeaderIndicators(drill.stats);
      renderDrillStep();
    } catch (err) {
      if (destroyed) return;
      drillSlot.replaceChildren(
        createErrorStateCard(`โหลดแบบฝึกโทนเสียงไม่สำเร็จ (${err.message})`, () => startDrill())
      );
    }
  }

  root.append(contoursSlot, weakBanner, drillSlot);
  startDrill();

  return {
    element: root,
    cleanup() {
      destroyed = true;
    }
  };
}
