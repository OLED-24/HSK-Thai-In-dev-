/**
 * Interactive DOM views for all 5 lesson exercise types:
 * multiple_choice, listening_choice, type_pinyin, sentence_order, and match_pairs.
 */

import { setIconLabel } from './icons.js';

export function renderExerciseInteractive({ exercise, speech, locked, onSubmit }) {
  const container = document.createElement('div');
  container.className = 'lesson-step-card';
  container.dataset.exerciseType = exercise.type;

  const prompt = document.createElement('h1');
  prompt.className = 'lesson-prompt';
  prompt.textContent = exercise.promptThai;
  container.appendChild(prompt);

  if (exercise.type === 'multiple_choice' || exercise.type === 'listening_choice') {
    if (exercise.type === 'listening_choice') {
      const listenWrap = document.createElement('div');
      listenWrap.className = 'drill-listen-hero';
      const listenBtn = document.createElement('button');
      listenBtn.type = 'button';
      listenBtn.className = 'drill-listen-btn';
      listenBtn.dataset.testid = 'lesson-listen-btn';
      setIconLabel(listenBtn, 'speaker', 'ฟังเสียง');
      listenBtn.addEventListener('click', () => {
        const res = speech.speak(exercise.audioText, `ex-audio-${exercise.id}`);
        setIconLabel(listenBtn, res.isSlow ? 'slow' : 'speaker', res.isSlow ? 'เล่นช้า' : 'ฟังเสียง');
      });
      listenWrap.appendChild(listenBtn);
      container.appendChild(listenWrap);
    } else if (exercise.promptHanzi) {
      const hero = document.createElement('div');
      hero.className = 'lesson-hanzi-hero';
      hero.lang = 'zh-CN';
      hero.textContent = exercise.promptHanzi;
      container.appendChild(hero);
    }

    const stack = document.createElement('div');
    stack.className = 'choice-stack';
    for (const ch of exercise.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lesson-choice-btn';
      btn.disabled = locked;
      btn.textContent = ch;
      btn.addEventListener('click', () => {
        btn.setAttribute('aria-pressed', 'true');
        onSubmit(ch);
      });
      stack.appendChild(btn);
    }
    container.appendChild(stack);
    return container;
  }

  if (exercise.type === 'type_pinyin') {
    const hero = document.createElement('div');
    hero.className = 'lesson-hanzi-hero';
    hero.lang = 'zh-CN';
    hero.textContent = exercise.promptHanzi;

    const hint = document.createElement('p');
    hint.className = 'sub-meaning';
    hint.textContent = exercise.hintThai || 'พิมพ์พินอินพร้อมตัวเลขโทนเสียง เช่น ni3 hao3';

    const form = document.createElement('form');
    form.className = 'choice-stack';
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'pinyin-input';
    input.dataset.testid = 'pinyin-input';
    input.placeholder = 'พิมพ์พินอินที่นี่...';
    input.autocomplete = 'off';
    input.autocapitalize = 'none';
    input.disabled = locked;
    input.setAttribute('aria-label', exercise.promptThai);

    const checkBtn = document.createElement('button');
    checkBtn.type = 'submit';
    checkBtn.className = 'primary-action-btn';
    checkBtn.dataset.testid = 'pinyin-submit-btn';
    checkBtn.disabled = locked;
    checkBtn.textContent = 'ตรวจคำตอบ';

    form.append(input, checkBtn);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input.value.trim()) return;
      onSubmit(input.value);
    });

    container.append(hero, hint, form);
    return container;
  }

  if (exercise.type === 'sentence_order') {
    /** @type {number[]} */
    let selectedIndices = [];

    const slotBox = document.createElement('div');
    slotBox.className = 'sentence-slot-box';
    slotBox.dataset.testid = 'sentence-slot-box';

    const bank = document.createElement('div');
    bank.className = 'tile-bank';
    bank.dataset.testid = 'sentence-tile-bank';

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'primary-action-btn';
    checkBtn.dataset.testid = 'sentence-submit-btn';
    checkBtn.textContent = 'ตรวจประโยค';

    function redrawTiles() {
      slotBox.replaceChildren();
      bank.replaceChildren();

      selectedIndices.forEach((tileIdx, pos) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'word-tile-btn';
        btn.disabled = locked;
        btn.textContent = exercise.tileBank[tileIdx];
        btn.addEventListener('click', () => {
          selectedIndices.splice(pos, 1);
          redrawTiles();
        });
        slotBox.appendChild(btn);
      });

      exercise.tileBank.forEach((wordText, idx) => {
        const used = selectedIndices.includes(idx);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'word-tile-btn';
        btn.disabled = locked || used;
        btn.textContent = wordText;
        btn.addEventListener('click', () => {
          selectedIndices.push(idx);
          redrawTiles();
        });
        bank.appendChild(btn);
      });

      checkBtn.disabled = locked || selectedIndices.length === 0;
    }

    checkBtn.addEventListener('click', () => {
      const tokens = selectedIndices.map((i) => exercise.tileBank[i]);
      onSubmit(tokens);
    });

    redrawTiles();
    container.append(slotBox, bank, checkBtn);
    return container;
  }

  if (exercise.type === 'match_pairs') {
    let selectedLeft = null;
    let selectedRight = null;
    const matchedIds = new Set();
    let mistakes = 0;

    // Deterministic reverse offset on right column so pairs aren't aligned 1-to-1
    const rightItems = [...exercise.pairs].reverse();

    const cols = document.createElement('div');
    cols.className = 'match-columns';
    const leftCol = document.createElement('div');
    leftCol.className = 'match-col';
    const rightCol = document.createElement('div');
    rightCol.className = 'match-col';

    function tryMatch() {
      if (!selectedLeft || !selectedRight) return;
      if (selectedLeft === selectedRight) {
        matchedIds.add(selectedLeft);
        selectedLeft = null;
        selectedRight = null;
        redrawPairs();
        if (matchedIds.size === exercise.pairs.length) {
          onSubmit({ matchedIds: [...matchedIds], mistakes });
        }
      } else {
        mistakes += 1;
        selectedLeft = null;
        selectedRight = null;
        redrawPairs();
      }
    }

    function redrawPairs() {
      leftCol.replaceChildren();
      rightCol.replaceChildren();

      for (const p of exercise.pairs) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'match-item-btn';
        btn.dataset.pairLeft = p.id;
        const isDone = matchedIds.has(p.id);
        btn.disabled = locked || isDone;
        btn.dataset.state = isDone ? 'matched' : selectedLeft === p.id ? 'selected' : 'idle';
        btn.textContent = p.hanzi;
        btn.addEventListener('click', () => {
          selectedLeft = p.id;
          redrawPairs();
          tryMatch();
        });
        leftCol.appendChild(btn);
      }

      for (const p of rightItems) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'match-item-btn';
        btn.dataset.pairRight = p.id;
        const isDone = matchedIds.has(p.id);
        btn.disabled = locked || isDone;
        btn.dataset.state = isDone ? 'matched' : selectedRight === p.id ? 'selected' : 'idle';
        btn.textContent = p.thai;
        btn.addEventListener('click', () => {
          selectedRight = p.id;
          redrawPairs();
          tryMatch();
        });
        rightCol.appendChild(btn);
      }
    }

    redrawPairs();
    cols.append(leftCol, rightCol);
    container.appendChild(cols);
    return container;
  }

  return container;
}
