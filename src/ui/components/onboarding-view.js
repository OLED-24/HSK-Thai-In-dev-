/**
 * First-time mandatory onboarding questionnaire (HSK 1–9)
 * + optional 10-question placement test, launching straight into a real lesson.
 */

import {
  buildPlacementQuestions,
  evaluatePlacementScore
} from '../../core/placement.js';

export const ONBOARDING_QUESTIONS = Object.freeze([
  {
    key: 'goal',
    title: 'เป้าหมายหลักในการเรียนภาษาจีนของคุณคืออะไร?',
    subtitle: 'เราจะปรับเนื้อหาและคำแนะนำให้ตรงกับสิ่งที่คุณอยากใช้จริง',
    options: [
      { value: 'travel', label: 'คุยทั่วไป / เที่ยว / ดูซีรีส์จีน' },
      { value: 'exam', label: 'เตรียมสอบวัดระดับ HSK 1–9' },
      { value: 'work', label: 'ใช้ในการเรียนต่อหรือทำงาน' },
      { value: 'culture', label: 'อ่านนิยาย เพลง และวัฒนธรรมจีน' }
    ]
  },
  {
    key: 'targetHsk',
    title: 'เป้าหมายระดับ HSK ที่คุณอยากไปให้ถึงคือระดับไหน?',
    subtitle: 'แอปของเรารองรับตั้งแต่พื้นฐาน HSK 1 จนถึงระดับสูงพิเศษ HSK 7–9',
    options: [
      { value: 'hsk1-2', label: 'HSK 1–2 · ปูพื้นฐานและสื่อสารในชีวิตประจำวัน' },
      { value: 'hsk3-4', label: 'HSK 3–4 · สื่อสารคล่อง อ่านเขียนระดับกลาง' },
      { value: 'hsk5-6', label: 'HSK 5–6 · ระดับสูง ใช้เรียนต่อหรือทำงาน' },
      { value: 'hsk7-9', label: 'HSK 7–9 · ระดับสูงพิเศษ เชี่ยวชาญแบบมืออาชีพ' }
    ]
  },
  {
    key: 'level',
    title: 'ตอนนี้มีพื้นฐานภาษาจีนประมาณไหน?',
    subtitle: 'เลือกตามความมั่นใจตอนนี้ได้เลย เปลี่ยนระดับทีหลังได้เสมอ',
    options: [
      { value: 'zero', label: 'เริ่มจากศูนย์ ยังไม่เคยเรียนเลย (เริ่ม HSK 1)' },
      { value: 'placement', label: 'พออ่านคำพื้นฐานได้ (ทำแบบทดสอบวัดระดับ 10 ข้อ)' }
    ]
  },
  {
    key: 'focusSkill',
    title: 'ทักษะไหนที่คุณอยากเน้นฝึกเป็นพิเศษ?',
    subtitle: 'เลือกจุดที่อยากพัฒนาให้เก่งขึ้นเร็วที่สุด',
    options: [
      { value: 'balanced', label: 'ฝึกครบทุกด้านแบบสมดุล (แนะนำ)' },
      { value: 'listening-tones', label: 'ฟังและออกเสียงโทน 4 เสียงให้เป๊ะ' },
      { value: 'vocab-reading', label: 'จำคำศัพท์และอ่านบทความภาษาจีน' },
      { value: 'writing', label: 'คัดลำดับขีดและจำตัวอักษรจีน (Hanzi)' }
    ]
  },
  {
    key: 'learningStyle',
    title: 'คุณชอบสไตล์การเรียนแบบไหนมากที่สุด?',
    subtitle: 'ช่วยให้เราแนะนำโหมดฝึกที่สนุกและเข้ากับคุณ',
    options: [
      { value: 'guided', label: 'เรียนเป็นบททีละสเต็ป พร้อมด่านบอส' },
      { value: 'flashcards', label: 'เน้นทบทวนแฟลชการ์ดจำศัพท์เร็ว (SRS)' },
      { value: 'conversation', label: 'เน้นฝึกพูดและบทสนทนากับโค้ช AI' },
      { value: 'exam-prep', label: 'เน้นทำข้อสอบจำลองจับเวลา HSK 1–9' }
    ]
  },
  {
    key: 'dailyMinutes',
    title: 'อยากฝึกวันละกี่นาทีให้ต่อเนื่องสบายๆ?',
    subtitle: 'ตั้งเป้าหมายรายวันเพื่อสะสม XP และรักษาสตรีคต่อเนื่อง',
    options: [
      { value: 5, label: '5 นาที / วัน (เป้า 20 XP · เบาๆ)' },
      { value: 10, label: '10 นาที / วัน (เป้า 40 XP · แนะนำ)' },
      { value: 15, label: '15 นาที / วัน (เป้า 60 XP · ฟิตจัด)' },
      { value: 20, label: '20 นาที / วัน (เป้า 80 XP · ลุยเต็มที่)' }
    ]
  }
]);

export function createOnboardingFlow({ loadWords, onFinish }) {
  const wrap = document.createElement('section');
  wrap.className = 'shell-card onboarding-card';
  wrap.dataset.testid = 'onboarding-flow';

  let stepIdx = 0;
  const answers = {
    goal: 'travel',
    targetHsk: 'hsk1-2',
    level: 'zero',
    focusSkill: 'balanced',
    learningStyle: 'guided',
    dailyMinutes: 10
  };

  let placementQuestions = [];
  let pIdx = 0;
  let pCorrect = 0;

  function createProgressBar(current, total) {
    const track = document.createElement('div');
    track.className = 'onboarding-progress-track';
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-valuemin', '1');
    track.setAttribute('aria-valuemax', String(total));
    track.setAttribute('aria-valuenow', String(current));

    const fill = document.createElement('div');
    fill.className = 'onboarding-progress-fill';
    const ratio = Math.min(1, Math.max(0, current / Math.max(total, 1)));
    fill.style.transform = `scaleX(${ratio})`;
    track.appendChild(fill);
    return track;
  }

  function renderQuestionStep() {
    wrap.replaceChildren();
    const q = ONBOARDING_QUESTIONS[stepIdx];

    const headerRow = document.createElement('div');
    headerRow.className = 'onboarding-header-row';

    const tag = document.createElement('span');
    tag.className = 'shell-phase-tag';
    tag.dataset.testid = 'onboarding-step-counter';
    tag.textContent = `เริ่มต้น ${stepIdx + 1} / ${ONBOARDING_QUESTIONS.length}`;
    headerRow.appendChild(tag);

    if (stepIdx > 0) {
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'onboarding-back-btn';
      backBtn.dataset.testid = 'onboarding-back-btn';
      backBtn.textContent = '← ย้อนกลับ';
      backBtn.addEventListener('click', () => {
        stepIdx = Math.max(0, stepIdx - 1);
        renderQuestionStep();
      });
      headerRow.appendChild(backBtn);
    }

    const progress = createProgressBar(stepIdx + 1, ONBOARDING_QUESTIONS.length);

    const targetLabelMap = {
      'hsk1-2': 'HSK 1–2',
      'hsk3-4': 'HSK 3–4',
      'hsk5-6': 'HSK 5–6',
      'hsk7-9': 'HSK 7–9'
    };
    const promiseBanner = document.createElement('p');
    promiseBanner.className = 'shell-phase-tag';
    promiseBanner.dataset.testid = 'onboarding-promise';
    promiseBanner.textContent = `แผนของคุณ: จากศูนย์ถึง ${targetLabelMap[answers.targetHsk] || 'HSK 1–2'} วันละ ${answers.dailyMinutes} นาที`;

    const title = document.createElement('h1');
    title.className = 'shell-title';
    title.textContent = q.title;

    const subtitle = document.createElement('p');
    subtitle.className = 'shell-note';
    subtitle.textContent = q.subtitle || 'กรุณาตอบคำถามให้ครบก่อนเริ่มใช้งานแอป';

    const stack = document.createElement('div');
    stack.className = 'choice-stack';

    for (const opt of q.options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lesson-choice-btn';
      btn.dataset.onboardingKey = q.key;
      btn.dataset.onboardingValue = String(opt.value);
      btn.textContent = opt.label;
      btn.addEventListener('click', async () => {
        answers[q.key] = opt.value;
        if (stepIdx + 1 < ONBOARDING_QUESTIONS.length) {
          stepIdx += 1;
          renderQuestionStep();
          return;
        }
        // Finished all onboarding questions
        if (answers.level === 'placement') {
          await startPlacementTest();
        } else {
          await onFinish({
            goal: answers.goal,
            targetHsk: answers.targetHsk,
            level: 'zero',
            focusSkill: answers.focusSkill,
            learningStyle: answers.learningStyle,
            dailyMinutes: answers.dailyMinutes,
            unlockedLessonIds: [],
            targetLessonId: 'hsk1-u1-l1'
          });
        }
      });
      stack.appendChild(btn);
    }

    wrap.append(headerRow, progress, promiseBanner, title, subtitle, stack);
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
          targetHsk: answers.targetHsk,
          level: 'placed',
          focusSkill: answers.focusSkill,
          learningStyle: answers.learningStyle,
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

    const progress = createProgressBar(pIdx + 1, placementQuestions.length);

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

    wrap.append(tag, progress, hero, prompt, stack);
  }

  renderQuestionStep();
  return wrap;
}
