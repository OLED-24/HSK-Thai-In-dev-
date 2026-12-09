/**
 * Phase 7 Home Screen (#/home).
 * Displays onboarding for first-time learners (<60s into Lesson 1),
 * or the daily goal ring, XP count-up, streak flame + freeze shield,
 * one dominant Continue button, and the vertical HSK 1 zone map with boss quizzes.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { fetchHsk1Words } from '../core/deck.js';
import {
  HSK_LEVELS,
  fetchLevelLessons,
  fetchLevelWords,
  getSelectedHskLevel,
  setSelectedHskLevel
} from '../core/curriculum.js';
import { createReviewStore } from '../core/review-log.js';
import {
  computeRetentionStats,
  findWeakWords,
  buildSevenDayForecast
} from '../core/analytics.js';
import {
  buildMapProgress,
  createProgressionService
} from '../core/progression.js';
import { animateXpCountUp } from '../ui/motion.js';
import { createOnboardingFlow } from '../ui/components/onboarding-view.js';
import {
  createLoadingCard,
  createEmptyStateCard,
  createErrorStateCard
} from '../ui/components/state-cards.js';
import {
  createWaterStreakIcon,
  getHskWaterTheme
} from '../ui/components/hanflow-brand.js';

function getFlameTier(streakDays) {
  if (streakDays >= 7) return 3;
  if (streakDays >= 3) return 2;
  if (streakDays >= 1) return 1;
  return 0;
}

function createGoalRingSvg(todayXp, dailyGoalXp) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('class', 'goal-ring-svg');
  svg.setAttribute('aria-hidden', 'true');

  const r = 19;
  const circumference = 2 * Math.PI * r;
  const ratio = Math.min(1, Math.max(0, todayXp / Math.max(dailyGoalXp, 1)));
  const dashOffset = circumference * (1 - ratio);

  const bg = document.createElementNS(ns, 'circle');
  bg.setAttribute('cx', '24');
  bg.setAttribute('cy', '24');
  bg.setAttribute('r', String(r));
  bg.setAttribute('class', 'goal-ring-bg');

  const fg = document.createElementNS(ns, 'circle');
  fg.setAttribute('cx', '24');
  fg.setAttribute('cy', '24');
  fg.setAttribute('r', String(r));
  fg.setAttribute('class', 'goal-ring-fill');
  fg.setAttribute('stroke-dasharray', String(circumference));
  fg.setAttribute('stroke-dashoffset', String(dashOffset));

  svg.append(bg, fg);
  return svg;
}

export function createHomeScreen(options = {}) {
  const progression = options.progression || createProgressionService({ storage });
  const loadLessons = options.loadLessons || ((level) => fetchLevelLessons(level));
  const loadWords = options.loadWords || (() => fetchHsk1Words());

  const root = document.createElement('section');
  root.className = 'home-screen';
  root.dataset.screen = '/home';

  let destroyed = false;
  let activeLevel = 1;

  function renderMapDashboard(state, lessons) {
    root.replaceChildren();
    const { nodes, continueNode } = buildMapProgress(lessons, state.completedLessonIds);

    // 1. Stats HUD: Daily goal ring + Total XP + Streak flame + Freeze shield
    const hud = document.createElement('div');
    hud.className = 'stats-hud';
    hud.dataset.testid = 'stats-hud';

    const ringWrap = document.createElement('div');
    ringWrap.className = 'goal-ring-wrap';
    ringWrap.appendChild(createGoalRingSvg(state.todayXp, state.dailyGoalXp));

    const xpCol = document.createElement('div');
    xpCol.className = 'hud-metric';
    const xpVal = document.createElement('span');
    xpVal.className = 'hud-value';
    xpVal.dataset.testid = 'home-total-xp';
    animateXpCountUp(xpVal, 0, state.totalXp, 380);
    const xpSub = document.createElement('span');
    xpSub.className = 'hud-label';
    xpSub.textContent = `วันนี้ ${state.todayXp}/${state.dailyGoalXp} XP`;
    xpCol.append(xpVal, xpSub);
    ringWrap.appendChild(xpCol);

    const streakCluster = document.createElement('div');
    streakCluster.className = 'streak-cluster';

    const waveIcon = createWaterStreakIcon(getFlameTier(state.streakDays));

    const streakCol = document.createElement('div');
    streakCol.className = 'hud-metric';
    const streakVal = document.createElement('span');
    streakVal.className = 'hud-value';
    streakVal.dataset.testid = 'home-streak-days';
    streakVal.textContent = `${state.streakDays} วัน`;
    const freezeBadge = document.createElement('span');
    freezeBadge.className = 'freeze-pill';
    freezeBadge.title = 'เกราะกันสตรีคหลุดเมื่อพลาด 1 วัน';
    freezeBadge.textContent = `เกราะ ${state.streakFreezes}`;
    streakCol.append(streakVal, freezeBadge);

    streakCluster.append(waveIcon, streakCol);
    hud.append(ringWrap, streakCluster);
    root.appendChild(hud);

    // 1b. HSK 1-9 Water-Theme Level Switcher
    const levelBar = document.createElement('div');
    levelBar.className = 'level-switcher';
    levelBar.setAttribute('role', 'group');
    levelBar.setAttribute('aria-label', 'เลือกระดับ HSK');
    for (const meta of HSK_LEVELS) {
      const water = getHskWaterTheme(meta.level);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'level-chip';
      chip.dataset.hskLevel = String(meta.level);
      chip.style.setProperty('--hsk-chip-bg', water.hex);
      chip.setAttribute('aria-pressed', String(meta.level === activeLevel));
      const chipCode = document.createElement('span');
      chipCode.className = 'level-chip-code';
      chipCode.textContent = meta.code;
      const chipWater = document.createElement('span');
      chipWater.className = 'level-chip-water';
      chipWater.textContent = water.nameThai;
      chip.append(chipCode, chipWater);
      chip.addEventListener('click', async () => {
        if (meta.level === activeLevel) return;
        activeLevel = await setSelectedHskLevel(storage, meta.level);
        events.emit('curriculum:levelChange', { level: activeLevel });
        init();
      });
      levelBar.appendChild(chip);
    }
    root.appendChild(levelBar);

    // 2. One Dominant Continue Button
    if (continueNode) {
      const continueLink = document.createElement('a');
      continueLink.className = 'continue-hero-btn';
      continueLink.dataset.testid = 'home-continue-btn';
      continueLink.href = `#/lesson?id=${encodeURIComponent(continueNode.lesson.id)}`;

      const left = document.createElement('div');
      left.className = 'node-title-col';
      const sub = document.createElement('span');
      sub.className = 'continue-hero-sub';
      sub.textContent = 'เรียนต่อจากจุดเดิม';
      const main = document.createElement('span');
      main.textContent = continueNode.lesson.titleThai;
      left.append(sub, main);

      const arrow = document.createElement('span');
      arrow.textContent = 'เริ่มเลย →';

      continueLink.append(left, arrow);
      root.appendChild(continueLink);
    }

    // 3. Vertical Level Map grouped by Zone
    const zonesMap = new Map();
    for (const node of nodes) {
      const zKey = node.lesson.unit;
      if (!zonesMap.has(zKey)) {
        zonesMap.set(zKey, {
          title: node.lesson.zoneTitleThai || `โซน ${zKey}`,
          items: []
        });
      }
      zonesMap.get(zKey).items.push(node);
    }

    for (const [, zone] of zonesMap.entries()) {
      const zoneCard = document.createElement('section');
      zoneCard.className = 'zone-card';

      const heading = document.createElement('h2');
      heading.className = 'zone-heading';
      heading.textContent = zone.title;

      const spine = document.createElement('div');
      spine.className = 'map-spine';

      for (const item of zone.items) {
        const link = document.createElement('a');
        const classes = ['map-node-link'];
        if (item.lesson.isBoss) classes.push('is-boss');
        if (item.completed) classes.push('is-completed');
        if (!item.unlocked) classes.push('is-locked');
        link.className = classes.join(' ');
        link.dataset.lessonNode = item.lesson.id;

        if (item.unlocked) {
          link.href = `#/lesson?id=${encodeURIComponent(item.lesson.id)}`;
        } else {
          link.setAttribute('aria-disabled', 'true');
        }

        const col = document.createElement('div');
        col.className = 'node-title-col';
        const t = document.createElement('span');
        t.className = 'node-title';
        t.textContent = `${item.lesson.isBoss ? '👑 ' : ''}${item.lesson.titleThai}`;
        const s = document.createElement('span');
        s.className = 'node-sub';
        s.textContent = item.lesson.subtitleThai || `+${item.lesson.xpReward} XP`;
        col.append(t, s);

        const status = document.createElement('span');
        status.className = 'hsk-pill';
        status.textContent = item.completed
          ? '✓ ผ่านแล้ว'
          : item.unlocked
            ? `+${item.lesson.xpReward} XP`
            : 'ล็อกอยู่';

        link.append(col, status);
        spine.appendChild(link);
      }

      zoneCard.append(heading, spine);
      root.appendChild(zoneCard);
    }

    // 4. Secondary trainer links (Writing & Placement retake)
    const toolsNav = document.createElement('nav');
    toolsNav.className = 'subroute-nav';
    toolsNav.setAttribute('aria-label', 'โหมดฝึกเสริม');

    const examLink = document.createElement('a');
    examLink.className = 'subroute-link';
    examLink.dataset.testid = 'home-exam-link';
    examLink.href = `#/exam?level=${activeLevel}`;
    examLink.textContent = `📝 สอบจำลอง ${activeLevel === 7 ? 'HSK 7-9' : `HSK ${activeLevel}`} →`;

    const writeLink = document.createElement('a');
    writeLink.className = 'subroute-link';
    writeLink.href = '#/writing';
    writeLink.textContent = '✍️ คัดลำดับขีดตัวจีน →';

    const coachLink = document.createElement('a');
    coachLink.className = 'subroute-link';
    coachLink.dataset.testid = 'home-coach-link';
    coachLink.href = '#/coach';
    coachLink.textContent = '🤖 โค้ชสนทนา AI & วัดโทนเสียง →';

    const studyLink = document.createElement('a');
    studyLink.className = 'subroute-link';
    studyLink.href = '#/study';
    studyLink.textContent = '🗂 ทบทวนแฟลชการ์ด →';

    const dictLink = document.createElement('a');
    dictLink.className = 'subroute-link';
    dictLink.dataset.testid = 'home-dictionary-link';
    dictLink.href = '#/dictionary';
    dictLink.textContent = '📖 พจนานุกรม HSK 1–9 →';

    toolsNav.append(examLink, coachLink, writeLink, studyLink, dictLink);
    root.appendChild(toolsNav);

    // 4. Provable Learning Progress Analytics Card (Retention, Weak Words, 7-Day Forecast)
    const analyticsCard = document.createElement('div');
    analyticsCard.className = 'shell-card analytics-card';
    analyticsCard.dataset.testid = 'home-analytics-card';
    const analyticsTitle = document.createElement('h2');
    analyticsTitle.className = 'zone-heading';
    analyticsTitle.textContent = 'ความก้าวหน้าที่วัดผลได้ (FSRS Analytics)';
    const analyticsBody = document.createElement('div');
    analyticsBody.className = 'analytics-body';
    analyticsCard.append(analyticsTitle, analyticsBody);
    root.appendChild(analyticsCard);

    const reviewStore = createReviewStore(storage);
    const loadAnalyticsWords = options.loadWords
      ? () => loadWords()
      : () => fetchLevelWords(activeLevel);
    Promise.all([
      reviewStore.getReviewLogs(),
      reviewStore.getCardsMap(),
      loadAnalyticsWords().catch(() => [])
    ])
      .then(([logs, cardsMap, words]) => {
        if (destroyed) return;
        const retention = computeRetentionStats(logs);
        const wordsById = new Map((words || []).map((w) => [w.id, w]));
        const weakWords = findWeakWords(cardsMap, wordsById, 5);
        const forecast = buildSevenDayForecast(cardsMap, Date.now());
        const maxDue = Math.max(1, ...forecast.map((d) => d.dueCount));

        const retLine = document.createElement('p');
        retLine.className = 'shell-note';
        retLine.textContent =
          retention.totalReviews > 0
            ? `อัตราการจำได้ (Retention): ${retention.retentionPercent}% (${retention.passedReviews}/${retention.totalReviews} ครั้ง)`
            : 'อัตราการจำได้ (Retention): เริ่มทบทวนแฟลชการ์ดเพื่อวัดผลความจำจริง';

        const forecastWrap = document.createElement('div');
        forecastWrap.className = 'forecast-grid';
        forecastWrap.setAttribute('aria-label', 'พยากรณ์จำนวนการ์ดทบทวน 7 วันข้างหน้า');
        for (const day of forecast) {
          const col = document.createElement('div');
          col.className = 'forecast-col';
          const countEl = document.createElement('span');
          countEl.className = 'forecast-count';
          countEl.textContent = String(day.dueCount);
          const barWrap = document.createElement('div');
          barWrap.className = 'forecast-bar-wrap';
          const bar = document.createElement('div');
          bar.className = 'forecast-bar';
          bar.style.height = `${Math.max(8, Math.round((day.dueCount / maxDue) * 100))}%`;
          barWrap.appendChild(bar);
          const lbl = document.createElement('span');
          lbl.className = 'forecast-label';
          lbl.textContent = day.labelThai;
          col.append(countEl, barWrap, lbl);
          forecastWrap.appendChild(col);
        }

        const weakWrap = document.createElement('div');
        weakWrap.className = 'weak-words-block';
        const weakHeading = document.createElement('p');
        weakHeading.className = 'shell-note';
        weakHeading.textContent =
          weakWords.length > 0
            ? `คำที่ควรทบทวนซ้ำ (${weakWords.length} คำอ่อนที่สุด): ${weakWords.map((w) => `${w.hanzi}${w.pinyin ? ` (${w.pinyin})` : ''}`).join(' · ')}`
            : 'ยังไม่มีคำที่ลืมซ้ำ เยี่ยมมาก!';
        weakWrap.appendChild(weakHeading);

        analyticsBody.replaceChildren(retLine, forecastWrap, weakWrap);
      })
      .catch(() => {});
  }

  async function init() {
    root.replaceChildren(createLoadingCard('กำลังโหลดแผนที่การเรียน...'));

    try {
      activeLevel = await getSelectedHskLevel(storage);
      const [state, lessons] = await Promise.all([
        progression.getState(),
        loadLessons(activeLevel)
      ]);
      if (destroyed) return;

      if (!Array.isArray(lessons) || lessons.length === 0) {
        root.replaceChildren(
          createEmptyStateCard('ยังไม่มีบทเรียน', 'เนื้อหาบทเรียนกำลังเตรียมพร้อมใช้งานเร็วๆ นี้')
        );
        return;
      }

      if (!state.onboarding.completed) {
        events.emit('onboarding:lock', { locked: true });
        const flow = createOnboardingFlow({
          loadWords,
          onFinish: async ({
            goal,
            targetHsk,
            level,
            focusSkill,
            learningStyle,
            dailyMinutes,
            unlockedLessonIds,
            targetLessonId
          }) => {
            await progression.completeOnboarding({
              goal,
              targetHsk,
              level,
              focusSkill,
              learningStyle,
              dailyMinutes,
              unlockedLessonIds
            });
            events.emit('onboarding:complete', {
              goal,
              targetHsk,
              level,
              focusSkill,
              learningStyle,
              dailyMinutes
            });
            window.location.hash = `#/lesson?id=${encodeURIComponent(targetLessonId)}`;
          }
        });
        root.replaceChildren(flow);
        return;
      }

      events.emit('onboarding:lock', { locked: false });
      renderMapDashboard(state, lessons);
    } catch (err) {
      if (destroyed) return;
      root.replaceChildren(
        createErrorStateCard(`โหลดหน้าแรกไม่สำเร็จ ลองกดรีเฟรชอีกทีนะ (${err.message})`, () => init())
      );
    }
  }

  const unsubscribeLevel = events.on('curriculum:levelChange', ({ level }) => {
    if (!destroyed && level && level !== activeLevel) {
      activeLevel = level;
      init();
    }
  });

  init();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      unsubscribeLevel();
    }
  };
}
