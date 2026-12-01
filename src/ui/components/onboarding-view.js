/**
 * Phase 7 Onboarding (at most 3 questions: goal, level, daily time)
 * + optional 10-question placement test, launching straight into a real lesson.
 */

import {
  buildPlacementQuestions,
  evaluatePlacementScore
} from '../../core/placement.js';

const ONBOARDING_QUESTIONS = Object.freeze([
  {
    key: 'goal',
    title: 'เป้าหมายหลักในการเรียนภาษาจีนของคุณคืออะไร?',
    options: [
      { value: 'travel', label: 'คุยทั่วไป / เที่ยว / ดูซีรีส์จีน' },
      { value: 'exam', label: 'เตรียมสอบวัดระดับ HSK 1–6' },
      { value: 'work', label: 'ใช้ในการเรียนหรือทำงาน' }
    ]
  },
  {
    key: 'level',
    title: 'ตอนนี้มีพื้นฐานภาษาจีนประมาณไหน?',
    options: [
      { value: 'zero', label: 'เริ่มจากศูนย์ ยังไม่เคยเรียนเลย' },
      { value: 'placement', label: 'พออ่านคำพื้นฐานได้ (ทำแบบทดสอบวัดระดับ 10 ข้อ)' }
    ]
  },
  {
    key: 'dailyMinutes',
    title: 'อยากฝึกวันละกี่นาทีให้ต่อเนื่องสบายๆ?',
    options: [
      { value: 5, label: '5 นาที / วัน (เป้า 20 XP · เบาๆ)' },
      { value: 10, label: '10 นาที / วัน (เป้า 40 XP · แนะนำ)' },
      { value: 15, label: '15 นาที / วัน (เป้า 60 XP · ฟิตจัด)' }
    ]
  }
]);

export function createOnboardingFlow({ loadWords, onFinish }) {
  const wrap = document.createElement('section');
  wrap.className = 'shell-card';
  wrap.dataset.testid = 'onboarding-flow';

  let stepIdx = 0;
  const answers = { goal: 'travel', level: 'zero', dailyMinutes: 10 };

  let placementQuestions = [];
  let pIdx = 0;
  let pCorrect = 0;

  function renderQuestionStep() {
    wrap.replaceChildren();
    const q = ONBOARDING_QUESTIONS[stepIdx];

    const tag = document.createElement('span');
    tag.className = 'shell-phase-tag';
    tag.textContent = `เริ่มต้น ${stepIdx + 1} / ${ONBOARDING_QUESTIONS.length}`;

    const title = document.createElement('h1');
    title.className = 'shell-title';
    title.textContent = q.title;

    const stack = document.createElement('div');
    stack.className = 'choice-stack';

    for (const opt of q.options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lesson-choice-btn';
      btn.dataset.onboardingValue = String(opt.value);
      btn.textContent = opt.label;
      btn.addEventListener('click', async () => {
        answers[q.key] = opt.value;
        if (stepIdx + 1 < ONBOARDING_QUESTIONS.length) {
          stepIdx += 1;
          renderQuestionStep();
          return;
        }
        // Finished the 3 questions
        if (answers.level === 'placement') {
          await startPlacementTest();
        } else {
          await onFinish({
            goal: answers.goal,
            level: 'zero',
            dailyMinutes: answers.dailyMinutes,
            unlockedLessonIds: [],
            targetLessonId: 'hsk1-u1-l1'
          });
        }
      });
      stack.appendChild(btn);
    }

    wrap.append(tag, title, stack);
  }

  async function startPlacementTest() {
    wrap.replaceChildren();
    const loading = document.createElement('p');
    loading.className = 'shell-note';
    loading.textContent = 'กำลังเตรียมแบบทดสอบวัดระดับ 10 ข้อ...';
    wrap.appendChild(loading);

    const words = await loadWords();
    placementQuestions = buildPlacementQuestions(words);
    pIdx = 0;
    pCorrect = 0;
    renderPlacementStep();
  }

  function renderPlacementStep() {
    wrap.replaceChildren();
    if (pIdx >= placementQuestions.length) {
      const result = evaluatePlacementScore(pCorrect);
      const tag = document.createElement('span');
      tag.className = 'shell-phase-tag';
      tag.textContent = `ผลวัดระดับ ${result.score} / 10`;

      const title = document.createElement('h1');
      title.className = 'shell-title';
      title.textContent = result.summaryThai;

      const startBtn = document.createElement('button');
      startBtn.type = 'button';
      startBtn.className = 'primary-action-btn';
      startBtn.dataset.testid = 'placement-start-lesson-btn';
      startBtn.textContent = 'เข้าสู่บทเรียนจริงทันที →';
      startBtn.addEventListener('click', () => {
        onFinish({
          goal: answers.goal,
          level: 'placed',
          dailyMinutes: answers.dailyMinutes,
          unlockedLessonIds: result.unlockedLessonIds,
          targetLessonId: result.recommendedLessonId
        });
      });

      wrap.append(tag, title, startBtn);
      return;
    }

    const q = placementQuestions[pIdx];
    const tag = document.createElement('span');
    tag.className = 'shell-phase-tag';
    tag.dataset.testid = 'placement-counter';
    tag.textContent = `วัดระดับข้อ ${pIdx + 1} / ${placementQuestions.length}`;

    const hero = document.createElement('div');
    hero.className = 'lesson-hanzi-hero';
    hero.lang = 'zh-CN';
    hero.textContent = `${q.hanzi} (${q.pinyin})`;

    const prompt = document.createElement('p');
    prompt.className = 'shell-note';
    prompt.textContent = 'คำนี้แปลว่าอะไร?';

    const stack = document.createElement('div');
    stack.className = 'choice-stack';
    for (const ch of q.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lesson-choice-btn';
      btn.textContent = ch;
      btn.addEventListener('click', () => {
        if (ch === q.answer) pCorrect += 1;
        pIdx += 1;
        renderPlacementStep();
      });
      stack.appendChild(btn);
    }

    wrap.append(tag, hero, prompt, stack);
  }

  renderQuestionStep();
  return wrap;
}
