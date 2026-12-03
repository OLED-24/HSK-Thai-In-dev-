/**
 * Pure DOM builders for the Flashcard front/back faces, skeleton state,
 * session summary, and empty due state.
 */

import { Rating } from '../../core/scheduler.js';
import { formatNextDueThai } from '../../core/deck.js';
import { deriveToneNumber } from '../../core/tones.js';
import { createRubyHanzi, createTonePinyinChips } from './ruby-pinyin.js';

const RATING_LABELS = Object.freeze([
  { rating: Rating.Again, label: 'ลืม' },
  { rating: Rating.Hard, label: 'ยาก' },
  { rating: Rating.Good, label: 'จำได้' },
  { rating: Rating.Easy, label: 'ง่ายมาก' }
]);

export function createStudySkeleton() {
  const card = document.createElement('div');
  card.className = 'skeleton-card';
  card.setAttribute('aria-busy', 'true');
  card.setAttribute('aria-label', 'กำลังโหลดชุดคำศัพท์');

  const top = document.createElement('div');
  top.className = 'skeleton-bar';
  const mid = document.createElement('div');
  mid.className = 'skeleton-bar is-large';
  const bot = document.createElement('div');
  bot.className = 'skeleton-bar';

  card.append(top, mid, bot);
  return card;
}

export function createFlashcardElement({
  word,
  pinyinMode,
  tapRevealed,
  isFlipped,
  onFlip,
  onSpeakWord,
  onSpeakExample,
  onRevealPinyin
}) {
  const stage = document.createElement('div');
  stage.className = 'flashcard-stage is-entering';

  const inner = document.createElement('div');
  inner.className = `flashcard-inner${isFlipped ? ' is-flipped' : ''}`;
  inner.dataset.testid = 'flashcard-inner';

  const firstSyllable =
    String(word.pinyinNumbers || word.pinyinMarks || '')
      .trim()
      .split(/\s+/)[0] || '';
  const primaryTone = deriveToneNumber(firstSyllable);

  // FRONT FACE
  const front = document.createElement('article');
  front.className = 'card-face card-face-front';
  front.dataset.primaryTone = String(primaryTone);
  front.setAttribute('aria-hidden', String(isFlipped));

  const frontMeta = document.createElement('div');
  frontMeta.className = 'card-meta-row';

  const hskTag = document.createElement('span');
  hskTag.className = 'hsk-pill';
  const lvl = word.hsk3Level ?? word.hsk2Level ?? 1;
  hskTag.textContent = lvl === 7 ? 'HSK 7-9' : `HSK ${lvl}`;

  const frontAudioBtn = document.createElement('button');
  frontAudioBtn.type = 'button';
  frontAudioBtn.className = 'audio-btn';
  frontAudioBtn.dataset.testid = 'front-audio-btn';
  frontAudioBtn.dataset.sfx = 'none';
  frontAudioBtn.textContent = '🔊 ฟังเสียง';
  frontAudioBtn.setAttribute('aria-label', `ฟังเสียงคำว่า ${word.hanzi.simplified} แตะซ้ำเพื่อฟังช้าลง`);
  frontAudioBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const res = onSpeakWord();
    frontAudioBtn.textContent = res.isSlow ? '🐢 เล่นช้า' : '🔊 ฟังเสียง';
  });

  frontMeta.append(hskTag, frontAudioBtn);

  const frontCenter = document.createElement('div');
  frontCenter.className = 'front-center';

  const hanziEl = document.createElement('div');
  hanziEl.className = 'front-hanzi';
  hanziEl.lang = 'zh-CN';
  hanziEl.textContent = word.hanzi.simplified;
  frontCenter.appendChild(hanziEl);

  if (pinyinMode === 'always' || (pinyinMode === 'tap' && tapRevealed)) {
    frontCenter.appendChild(createTonePinyinChips(word));
  } else if (pinyinMode === 'tap') {
    const revealBtn = document.createElement('button');
    revealBtn.type = 'button';
    revealBtn.className = 'tap-pinyin-btn';
    revealBtn.dataset.testid = 'tap-pinyin-btn';
    revealBtn.textContent = 'แตะเพื่อดูพินอิน';
    revealBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      onRevealPinyin();
    });
    frontCenter.appendChild(revealBtn);
  }

  const frontHint = document.createElement('span');
  frontHint.className = 'sub-meaning';
  frontHint.textContent = 'นึกคำแปลในใจแล้วกดพลิกดูคำตอบ';

  front.append(frontMeta, frontCenter, frontHint);
  if (typeof onFlip === 'function') {
    front.addEventListener('click', () => onFlip());
  }

  // BACK FACE
  const back = document.createElement('article');
  back.className = 'card-face card-face-back';
  back.dataset.primaryTone = String(primaryTone);
  back.setAttribute('aria-hidden', String(!isFlipped));

  const backTop = document.createElement('div');
  backTop.className = 'card-meta-row';
  backTop.appendChild(createRubyHanzi(word));

  const backAudioBtn = document.createElement('button');
  backAudioBtn.type = 'button';
  backAudioBtn.className = 'audio-btn';
  backAudioBtn.dataset.testid = 'back-audio-btn';
  backAudioBtn.dataset.sfx = 'none';
  backAudioBtn.textContent = '🔊';
  backAudioBtn.setAttribute('aria-label', `ฟังเสียงคำว่า ${word.hanzi.simplified}`);
  backAudioBtn.addEventListener('click', () => {
    const res = onSpeakWord();
    backAudioBtn.textContent = res.isSlow ? '🐢' : '🔊';
  });
  backTop.appendChild(backAudioBtn);

  const meaningBlock = document.createElement('div');
  meaningBlock.className = 'meaning-block';

  const thaiP = document.createElement('p');
  thaiP.className = 'thai-meaning';
  thaiP.textContent = word.thaiMeaning;

  const metaP = document.createElement('p');
  metaP.className = 'sub-meaning';
  const rad = word.radicals[0];
  const reviewBadge = word.needsReview ? ' · รอตรวจคำแปล' : '';
  metaP.textContent = `${word.englishMeaning} · รากศัพท์ ${rad.radical} (${rad.meaningThai})${reviewBadge}`;

  meaningBlock.append(thaiP, metaP);

  const exBox = document.createElement('div');
  exBox.className = 'example-box';

  const exText = document.createElement('div');
  exText.className = 'example-text';

  const exHanzi = document.createElement('p');
  exHanzi.className = 'example-hanzi';
  exHanzi.lang = 'zh-CN';
  exHanzi.textContent = word.example.hanzi;

  const exPinyin = document.createElement('p');
  exPinyin.className = 'example-pinyin';
  exPinyin.textContent = word.example.pinyin;

  const exThai = document.createElement('p');
  exThai.className = 'example-thai';
  exThai.textContent = word.example.thai;

  exText.append(exHanzi, exPinyin, exThai);

  const exAudio = document.createElement('button');
  exAudio.type = 'button';
  exAudio.className = 'audio-btn';
  exAudio.dataset.sfx = 'none';
  exAudio.textContent = '🔊';
  exAudio.setAttribute('aria-label', 'ฟังเสียงประโยคตัวอย่าง');
  exAudio.addEventListener('click', () => {
    const res = onSpeakExample();
    exAudio.textContent = res.isSlow ? '🐢' : '🔊';
  });

  exBox.append(exText, exAudio);
  back.append(backTop, meaningBlock, exBox);

  inner.append(front, back);
  stage.appendChild(inner);
  return { stage, inner, front, back };
}

export function createRatingButtons(previews, onRate) {
  const grid = document.createElement('div');
  grid.className = 'rating-grid';
  grid.dataset.testid = 'rating-grid';

  for (const item of RATING_LABELS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rating-btn';
    btn.dataset.rating = String(item.rating);

    const lbl = document.createElement('span');
    lbl.className = 'rating-label';
    lbl.textContent = item.label;

    const ivl = document.createElement('span');
    ivl.className = 'rating-interval';
    ivl.textContent = previews[item.rating];

    btn.append(lbl, ivl);
    btn.addEventListener('click', () => onRate(item.rating, item.label, previews[item.rating]));
    grid.appendChild(btn);
  }
  return grid;
}

export function createSessionSummaryView({ counts, totalReviewed, remainingUnseenCount, onContinue, onUnlockMore }) {
  const card = document.createElement('section');
  card.className = 'shell-card';
  card.dataset.testid = 'session-summary';

  const tag = document.createElement('span');
  tag.className = 'shell-phase-tag';
  tag.textContent = 'จบรอบทบทวน';

  const title = document.createElement('h1');
  title.className = 'shell-title';
  title.textContent = `ทบทวนครบ ${totalReviewed} ใบแล้ว!`;

  const grid = document.createElement('div');
  grid.className = 'summary-grid';
  for (const item of RATING_LABELS) {
    const row = document.createElement('div');
    row.className = 'summary-stat';
    const name = document.createElement('span');
    name.textContent = item.label;
    const val = document.createElement('strong');
    val.textContent = `${counts[item.rating] || 0}`;
    row.append(name, val);
    grid.appendChild(row);
  }

  card.append(tag, title, grid);

  const checkBtn = document.createElement('button');
  checkBtn.type = 'button';
  checkBtn.className = 'primary-action-btn';
  checkBtn.dataset.testid = 'summary-check-due-btn';
  checkBtn.textContent = 'เช็กรายการถึงกำหนดทบทวน';
  checkBtn.addEventListener('click', onContinue);
  card.appendChild(checkBtn);

  if (remainingUnseenCount > 0) {
    const unlockBtn = document.createElement('button');
    unlockBtn.type = 'button';
    unlockBtn.className = 'secondary-action-btn';
    unlockBtn.dataset.testid = 'summary-unlock-btn';
    unlockBtn.textContent = `เรียนคำศัพท์ใหม่เพิ่ม 10 คำ (เหลือ ${remainingUnseenCount} คำ)`;
    unlockBtn.addEventListener('click', onUnlockMore);
    card.appendChild(unlockBtn);
  }

  return card;
}

export function createEmptyDueView({ totalActiveCards, remainingUnseenCount, nextDueMs, nowMs, onUnlockMore }) {
  const card = document.createElement('section');
  card.className = 'shell-card';
  card.dataset.testid = 'empty-due-state';

  const tag = document.createElement('span');
  tag.className = 'shell-phase-tag';
  tag.textContent = 'ไม่มีการ์ดค้าง';

  const title = document.createElement('h1');
  title.className = 'shell-title';
  title.textContent = 'ทบทวนครบหมดแล้วในตอนนี้';

  const note = document.createElement('p');
  note.className = 'shell-note';
  note.textContent = `สะสมในสำรับแล้ว ${totalActiveCards} คำ · ${formatNextDueThai(nextDueMs, nowMs)}`;

  card.append(tag, title, note);

  if (remainingUnseenCount > 0) {
    const unlockBtn = document.createElement('button');
    unlockBtn.type = 'button';
    unlockBtn.className = 'primary-action-btn';
    unlockBtn.dataset.testid = 'empty-unlock-btn';
    unlockBtn.textContent = `เริ่มเรียนคำใหม่เพิ่ม 10 คำ (เหลือ ${remainingUnseenCount} คำ)`;
    unlockBtn.addEventListener('click', onUnlockMore);
    card.appendChild(unlockBtn);
  }

  return card;
}
