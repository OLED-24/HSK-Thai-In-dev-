/**
 * Phase 10f Exam UI View Helpers.
 * Renders active exam questions and the 300-point score breakdown + wrong-answer review.
 */

import { EXAM_SECTIONS, PASSING_SCORE_300 } from '../../core/mock-exam.js';
import { setIconLabel } from './icons.js';

export function renderExamQuestionCard({ question, currentAnswer, speech, onAnswerChange }) {
  const body = document.createElement('div');
  body.className = 'exercise-card';

  const prompt = document.createElement('p');
  prompt.className = 'exercise-prompt';
  prompt.textContent = question.promptThai;
  body.appendChild(prompt);

  if (question.type === 'listening_choice') {
    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'audio-btn';
    playBtn.dataset.testid = 'exam-audio-btn';
    setIconLabel(playBtn, 'speaker', 'ฟังเสียง (แตะซ้ำเพื่อช้าลง)');
    playBtn.addEventListener('click', () => speech.speak(question.audioText));
    body.appendChild(playBtn);
  } else if (question.promptHanzi) {
    const h = document.createElement('div');
    h.className = 'exercise-hanzi';
    h.textContent = question.promptHanzi;
    body.appendChild(h);
  }

  if (question.type === 'listening_choice' || question.type === 'reading_choice') {
    const stack = document.createElement('div');
    stack.className = 'choice-stack';
    const chosen = typeof currentAnswer === 'string' ? currentAnswer : '';
    for (const opt of question.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-btn${chosen === opt ? ' is-selected' : ''}`;
      btn.setAttribute('aria-pressed', String(chosen === opt));
      btn.textContent = opt;
      btn.addEventListener('click', () => onAnswerChange(opt, true));
      stack.appendChild(btn);
    }
    body.appendChild(stack);
  } else if (question.type === 'type_pinyin') {
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'pinyin-input';
    input.autocomplete = 'off';
    input.placeholder = 'พิมพ์พินอิน เช่น xue2 xi2';
    input.value = typeof currentAnswer === 'string' ? currentAnswer : '';
    input.addEventListener('input', () => onAnswerChange(input.value, false));
    const hint = document.createElement('p');
    hint.className = 'sub-meaning';
    hint.textContent = question.hintThai;
    body.append(input, hint);
  } else if (question.type === 'sentence_order') {
    const selected = Array.isArray(currentAnswer) ? [...currentAnswer] : [];
    const answerZone = document.createElement('div');
    answerZone.className = 'tile-row';
    if (selected.length === 0) {
      const ph = document.createElement('span');
      ph.className = 'sub-meaning';
      ph.textContent = 'แตะคำด้านล่างเพื่อเรียงประโยค';
      answerZone.appendChild(ph);
    } else {
      selected.forEach((tok, idx) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'tile-chip is-selected';
        chip.textContent = tok;
        chip.addEventListener('click', () => {
          const next = [...selected];
          next.splice(idx, 1);
          onAnswerChange(next, true);
        });
        answerZone.appendChild(chip);
      });
    }

    const bank = document.createElement('div');
    bank.className = 'tile-row';
    for (const tok of question.tileBank) {
      const usedCount = selected.filter((t) => t === tok).length;
      const totalCount = question.tileBank.filter((t) => t === tok).length;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tile-chip';
      chip.disabled = usedCount >= totalCount;
      chip.textContent = tok;
      chip.addEventListener('click', () => onAnswerChange([...selected, tok], true));
      bank.appendChild(chip);
    }
    body.append(answerZone, bank);
  }

  return body;
}

export function renderExamResultCard({ result, onRetake }) {
  const card = document.createElement('div');
  card.className = 'shell-card';
  card.dataset.testid = 'exam-result-card';

  const hero = document.createElement('div');
  hero.className = 'exam-score-hero';

  const badge = document.createElement('span');
  badge.className = 'shell-phase-tag';
  badge.textContent = result.passed
    ? `🎉 สอบผ่าน ${result.code}!`
    : `ลองใหม่อีกครั้ง (${result.code})`;

  const score = document.createElement('div');
  score.className = 'exam-score-big';
  score.dataset.testid = 'exam-score-300';
  score.textContent = `${result.scoreOutOf300} / 300`;

  const meta = document.createElement('p');
  meta.className = 'sub-meaning';
  meta.textContent = `ตอบถูก ${result.totalCorrect}/${result.totalQuestions} ข้อ (${result.percent}%) · เกณฑ์ผ่าน ${PASSING_SCORE_300}/300${result.timedOut ? ' · หมดเวลา' : ''}`;
  hero.append(badge, score, meta);

  const breakdown = document.createElement('div');
  breakdown.className = 'exam-breakdown-list';
  for (const sec of EXAM_SECTIONS) {
    const b = result.sections[sec.id];
    const row = document.createElement('div');
    row.className = 'exam-breakdown-row';
    const head = document.createElement('div');
    head.className = 'exam-breakdown-head';
    const labelSpan = document.createElement('span');
    labelSpan.textContent = b.labelThai;
    const scoreSpan = document.createElement('span');
    scoreSpan.textContent = `${b.scoreOutOf100}/100 (${b.correct}/${b.total})`;
    head.append(labelSpan, scoreSpan);
    const track = document.createElement('div');
    track.className = 'exam-bar-track';
    const fill = document.createElement('div');
    fill.className = 'exam-bar-fill';
    fill.style.setProperty('--bar-ratio', String(b.scoreOutOf100 / 100));
    track.appendChild(fill);
    row.append(head, track);
    breakdown.appendChild(row);
  }

  const reviewTitle = document.createElement('h2');
  reviewTitle.className = 'zone-heading';
  reviewTitle.textContent =
    result.wrongAnswers.length === 0
      ? 'สุดยอด! ไม่มีข้อผิดเลย'
      : `ทบทวนข้อที่ตอบผิด (${result.wrongAnswers.length} ข้อ)`;

  const reviewList = document.createElement('div');
  reviewList.className = 'wrong-review-list';
  for (const item of result.wrongAnswers) {
    const wCard = document.createElement('div');
    wCard.className = 'wrong-review-card';
    const m = document.createElement('span');
    m.className = 'wrong-review-meta';
    m.textContent = item.sectionLabelThai;
    const p = document.createElement('p');
    p.className = 'wrong-review-prompt';
    p.textContent = item.promptThai;
    const diff = document.createElement('p');
    diff.className = 'wrong-review-diff';
    diff.textContent = `คำตอบของคุณ: ${item.userAnswerDisplay} · เฉลย: ${item.rightAnswerDisplay}`;
    const reason = document.createElement('p');
    reason.className = 'wrong-review-diff';
    reason.textContent = item.reasonThai;
    wCard.append(m, p, diff, reason);
    reviewList.appendChild(wCard);
  }

  const actions = document.createElement('div');
  actions.className = 'choice-stack';
  const retakeBtn = document.createElement('button');
  retakeBtn.type = 'button';
  retakeBtn.className = 'primary-action-btn';
  retakeBtn.textContent = `สอบจำลอง ${result.code} อีกครั้ง`;
  retakeBtn.addEventListener('click', onRetake);

  const homeLink = document.createElement('a');
  homeLink.className = 'subroute-link';
  homeLink.href = '#/home';
  homeLink.textContent = 'กลับหน้าแผนที่หลัก →';

  actions.append(retakeBtn, homeLink);
  card.append(hero, breakdown, reviewTitle, reviewList, actions);
  return card;
}
