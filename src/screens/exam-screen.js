/**
 * Phase 10f Timed Mock Exam Screen (#/exam).
 * Coordinates HSK 1–6 lobby, live countdown timer with auto-submit, and results view.
 */

import { storage } from '../core/storage.js';
import { createSpeechPlayer, triggerHaptic } from '../core/audio.js';
import { prefersReducedMotion } from '../ui/motion.js';
import { createProgressionService } from '../core/progression.js';
import {
  HSK_LEVELS,
  fetchLevelWords,
  getLevelMeta,
  normalizeHskLevel
} from '../core/curriculum.js';
import {
  EXAM_SECTIONS,
  PASSING_SCORE_300,
  buildMockExam,
  createExamSession,
  formatCountdown,
  getExamHistory,
  getRemainingSeconds,
  gradeMockExam,
  isExamExpired,
  saveExamResult,
  setExamAnswer
} from '../core/mock-exam.js';
import {
  renderExamQuestionCard,
  renderExamResultCard
} from '../ui/components/exam-views.js';
import { showDialog } from '../ui/components/dialog.js';
import { setIconLabel } from '../ui/components/icons.js';
import {
  createLoadingCard,
  createErrorStateCard
} from '../ui/components/state-cards.js';

export function createExamScreen(options = {}) {
  const initialLevel = normalizeHskLevel(options.level || 1);
  const speech = options.speech || createSpeechPlayer();
  const progression = options.progression || createProgressionService({ storage });
  const loadWords = options.loadWords || ((lvl) => fetchLevelWords(lvl));

  const root = document.createElement('section');
  root.className = 'exam-screen';
  root.dataset.screen = '/exam';

  let selectedLevel = initialLevel;
  let session = null;
  let cursor = 0;
  let timerId = null;
  let destroyed = false;

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  async function finishExam() {
    if (!session || session.submitted) return;
    stopTimer();
    session = { ...session, submitted: true };
    const result = gradeMockExam(session, Date.now());
    await saveExamResult(storage, result);
    if (result.totalCorrect > 0) {
      await progression.awardXp(result.totalCorrect * 5);
    }
    if (!destroyed) {
      root.replaceChildren(
        renderExamResultCard({ result, onRetake: () => startExam() })
      );
    }
  }

  function renderActiveExam() {
    if (!session) return;
    const questions = session.exam.questions;
    const q = questions[cursor];
    const secMeta = EXAM_SECTIONS.find((s) => s.id === q.section);
    const remSec = getRemainingSeconds(session, Date.now());

    root.replaceChildren();

    const bar = document.createElement('div');
    bar.className = 'exam-timer-bar';

    const exitExamBtn = document.createElement('button');
    exitExamBtn.type = 'button';
    exitExamBtn.className = 'icon-btn';
    exitExamBtn.dataset.testid = 'exam-exit-btn';
    exitExamBtn.setAttribute('aria-label', 'ออกจากการสอบจำลอง');
    exitExamBtn.textContent = '✕ ออก';
    exitExamBtn.addEventListener('click', async () => {
      const confirmed = await showDialog({
        title: 'ออกจากการสอบจำลอง?',
        body: 'เวลาและคำตอบของการสอบรอบนี้จะถูกยกเลิกทั้งหมด',
        accept: 'ออกจากการสอบ',
        decline: 'ทำข้อสอบต่อ',
        tone: 'danger'
      });
      if (confirmed && !destroyed) {
        session = null;
        renderLobby();
      }
    });

    const secPill = document.createElement('span');
    secPill.className = 'exam-section-pill';
    secPill.textContent = `${secMeta?.labelThai || q.section} · ${cursor + 1}/${questions.length}`;

    const timerPill = document.createElement('span');
    timerPill.className = `exam-timer-pill${remSec <= 60 ? ' is-urgent' : ''}`;
    timerPill.dataset.testid = 'exam-timer';
    setIconLabel(timerPill, 'timer', formatCountdown(remSec), 16);
    bar.append(exitExamBtn, secPill, timerPill);

    const qCard = renderExamQuestionCard({
      question: q,
      currentAnswer: session.answers[q.id],
      speech,
      onAnswerChange: (val, shouldRerender) => {
        session = setExamAnswer(session, q.id, val);
        if (shouldRerender) {
          triggerHaptic(8, { reducedMotion: prefersReducedMotion() });
          renderActiveExam();
        }
      }
    });

    const nav = document.createElement('div');
    nav.className = 'exam-nav-row';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'icon-btn';
    prevBtn.disabled = cursor === 0;
    prevBtn.textContent = '← ข้อก่อนหน้า';
    prevBtn.addEventListener('click', () => {
      cursor = Math.max(0, cursor - 1);
      renderActiveExam();
    });

    const isLast = cursor === questions.length - 1;
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'primary-action-btn';
    nextBtn.dataset.testid = isLast ? 'exam-submit-btn' : 'exam-next-btn';
    nextBtn.textContent = isLast ? 'ส่งข้อสอบ ✓' : 'ข้อถัดไป →';
    nextBtn.addEventListener('click', () => {
      if (isLast) {
        finishExam();
      } else {
        cursor += 1;
        renderActiveExam();
      }
    });

    nav.append(prevBtn, nextBtn);
    root.append(bar, qCard, nav);
  }

  async function startExam() {
    stopTimer();
    root.replaceChildren(createLoadingCard(`กำลังจัดชุดข้อสอบจำลอง ${selectedLevel === 7 ? 'HSK 7-9' : `HSK ${selectedLevel}`}...`));
    try {
      const words = await loadWords(selectedLevel);
      if (destroyed) return;
      const seedOffset = Math.floor(Date.now() / 1000) % Math.max(1, words.length);
      const exam = buildMockExam({ level: selectedLevel, words, seedOffset });
      session = createExamSession(exam, Date.now());
      cursor = 0;
      renderActiveExam();

      timerId = setInterval(() => {
        if (destroyed || !session || session.submitted) {
          stopTimer();
          return;
        }
        const timerEl = root.querySelector('[data-testid="exam-timer"]');
        const rem = getRemainingSeconds(session, Date.now());
        if (timerEl) {
          setIconLabel(timerEl, 'timer', formatCountdown(rem), 16);
          timerEl.classList.toggle('is-urgent', rem <= 60);
        }
        if (isExamExpired(session, Date.now())) {
          finishExam();
        }
      }, 1000);
    } catch (err) {
      if (destroyed) return;
      root.replaceChildren(
        createErrorStateCard(`โหลดข้อสอบไม่สำเร็จ (${err.message})`, () => renderLobby())
      );
    }
  }

  async function renderLobby() {
    stopTimer();
    const meta = getLevelMeta(selectedLevel);
    const history = await getExamHistory(storage);
    if (destroyed) return;

    root.replaceChildren();
    const card = document.createElement('div');
    card.className = 'shell-card';

    const tag = document.createElement('span');
    tag.className = 'shell-phase-tag';
    tag.textContent = 'ข้อสอบจำลองจับเวลา · HSK 1–9';

    const title = document.createElement('h1');
    title.className = 'shell-title';
    title.textContent = `สอบจำลอง ${meta.code}`;

    const note = document.createElement('p');
    note.className = 'shell-note';
    note.textContent = `แบ่งเป็น 3 พาร์ต: การฟัง การอ่าน และการเขียน · เวลา ${Math.round(meta.examDurationSec / 60)} นาที · เกณฑ์ผ่าน ${PASSING_SCORE_300}/300 คะแนน`;

    const levelBar = document.createElement('div');
    levelBar.className = 'level-switcher';
    levelBar.setAttribute('role', 'group');
    levelBar.setAttribute('aria-label', 'เลือกระดับข้อสอบ HSK');
    for (const lvl of HSK_LEVELS) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'level-chip';
      chip.setAttribute('aria-pressed', String(lvl.level === selectedLevel));
      chip.textContent = lvl.code;
      chip.addEventListener('click', () => {
        selectedLevel = lvl.level;
        renderLobby();
      });
      levelBar.appendChild(chip);
    }

    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'primary-action-btn';
    startBtn.dataset.testid = 'exam-start-btn';
    startBtn.textContent = `เริ่มสอบจำลอง ${meta.code} →`;
    startBtn.addEventListener('click', () => startExam());

    card.append(tag, title, note, levelBar, startBtn);

    if (history.length > 0) {
      const recent = history.slice(-3).reverse();
      const histTitle = document.createElement('h2');
      histTitle.className = 'zone-heading';
      histTitle.textContent = 'สถิติการสอบล่าสุด';
      const list = document.createElement('div');
      list.className = 'choice-stack';
      for (const h of recent) {
        const row = document.createElement('div');
        row.className = 'subroute-link';
        row.textContent = `HSK ${h.level} · ${h.scoreOutOf300}/300 (${h.passed ? 'ผ่าน ✓' : 'ลองใหม่'})`;
        list.appendChild(row);
      }
      card.append(histTitle, list);
    }

    root.appendChild(card);
  }

  renderLobby();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      stopTimer();
    }
  };
}
