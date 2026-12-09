/**
 * Home Screen (#/home).
 * Shows: Stats HUD, ONE dominant Continue button, vertical Zone Map,
 * and a compact "ฝึกเพิ่ม" entry opening a bottom sheet for Exam, Writing, and Dictionary.
 * HSK 1–9 switching lives solely in the top bar.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { fetchHsk1Words } from '../core/deck.js';
import { fetchLevelLessons, getSelectedHskLevel } from '../core/curriculum.js';
import { buildMapProgress, createProgressionService } from '../core/progression.js';
import { animateXpCountUp, prefersReducedMotion } from '../ui/motion.js';
import { createOnboardingFlow } from '../ui/components/onboarding-view.js';
import {
  createSkeletonCard,
  createEmptyStateCard,
  createErrorStateCard
} from '../ui/components/state-cards.js';
import { createWaterStreakIcon } from '../ui/components/hanflow-brand.js';
import { createIcon, setIconLabel } from '../ui/components/icons.js';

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
  fg.dataset.targetOffset = String(dashOffset);
  fg.dataset.circumference = String(circumference);
  fg.setAttribute('stroke-dasharray', String(circumference));

  if (prefersReducedMotion() || typeof requestAnimationFrame !== 'function') {
    fg.setAttribute('stroke-dashoffset', String(dashOffset));
  } else {
    fg.setAttribute('stroke-dashoffset', String(circumference));
    requestAnimationFrame(() => {
      fg.setAttribute('stroke-dashoffset', String(dashOffset));
    });
  }

  svg.append(bg, fg);
  return svg;
}

const SEEN_UNLOCKED_KEY = 'hanflow.seenUnlockedNodes';

function readSeenUnlockedIds() {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(SEEN_UNLOCKED_KEY);
    return raw ? new Set(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function writeSeenUnlockedIds(ids) {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(SEEN_UNLOCKED_KEY, JSON.stringify([...ids]));
    }
  } catch {
    // ignore storage errors
  }
}

function openMorePracticeSheet(activeLevel) {
  if (typeof document === 'undefined' || !document.body) return;
  const levelLabel = activeLevel === 7 ? 'HSK 7-9' : `HSK ${activeLevel}`;

  const backdrop = document.createElement('div');
  backdrop.className = 'practice-sheet-backdrop';
  backdrop.dataset.testid = 'practice-sheet-backdrop';

  const sheet = document.createElement('div');
  sheet.className = 'practice-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'ฝึกเพิ่ม');

  const head = document.createElement('div');
  head.className = 'practice-sheet-head';
  const title = document.createElement('h2');
  title.className = 'zone-heading';
  title.textContent = 'ฝึกเพิ่ม';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'icon-btn';
  closeBtn.setAttribute('aria-label', 'ปิดหน้าต่างฝึกเพิ่ม');
  closeBtn.appendChild(createIcon('close', { size: 18 }));
  head.append(title, closeBtn);

  const items = [
    { href: `#/exam?level=${activeLevel}`, icon: 'exam', label: `สอบจำลอง ${levelLabel}`, testId: 'sheet-exam-link' },
    { href: '#/writing', icon: 'write', label: 'คัดลำดับขีดตัวจีน', testId: 'sheet-writing-link' },
    { href: '#/dictionary', icon: 'book', label: 'พจนานุกรม HSK 1–9', testId: 'sheet-dictionary-link' }
  ];

  const list = document.createElement('div');
  list.className = 'practice-sheet-list';

  const close = () => {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };

  for (const item of items) {
    const a = document.createElement('a');
    a.className = 'subroute-link practice-sheet-item';
    a.href = item.href;
    a.dataset.testid = item.testId;
    setIconLabel(a, item.icon, item.label, 18);
    a.addEventListener('click', close);
    list.appendChild(a);
  }

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener('keydown', onKey);

  sheet.append(head, list);
  backdrop.appendChild(sheet);
  document.body.appendChild(backdrop);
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
  let activeLoader = null;

  function clearLoader() {
    if (activeLoader && typeof activeLoader._destroyEnso === 'function') {
      activeLoader._destroyEnso();
    }
    activeLoader = null;
  }

  function renderMapDashboard(state, lessons) {
    clearLoader();
    root.replaceChildren();
    const { nodes, continueNode } = buildMapProgress(lessons, state.completedLessonIds);

    // 1. Stats HUD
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
    animateXpCountUp(xpVal, 0, state.totalXp, 300);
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

    // 2. One Dominant Continue Button + compact "ฝึกเพิ่ม" entry
    const actionRow = document.createElement('div');
    actionRow.className = 'home-primary-actions';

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
      actionRow.appendChild(continueLink);
    }

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'secondary-action-btn home-more-btn';
    moreBtn.dataset.testid = 'home-more-practice-btn';
    setIconLabel(moreBtn, 'more', 'ฝึกเพิ่ม (สอบจำลอง · คัดอักษร · พจนานุกรม)', 18);
    moreBtn.addEventListener('click', () => openMorePracticeSheet(activeLevel));
    actionRow.appendChild(moreBtn);
    root.appendChild(actionRow);

    // 3. Vertical Zone Map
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

    let nodeIdx = 0;
    const prevUnlocked = readSeenUnlockedIds();
    const currentUnlocked = new Set(nodes.filter((n) => n.unlocked).map((n) => n.lesson.id));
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
        if (continueNode && continueNode.lesson.id === item.lesson.id) classes.push('is-current');
        if (prevUnlocked && item.unlocked && !prevUnlocked.has(item.lesson.id)) {
          classes.push('is-just-unlocked');
        }
        link.className = classes.join(' ');
        link.dataset.lessonNode = item.lesson.id;
        link.style.setProperty('--stagger-idx', String(Math.min(nodeIdx, 7)));
        nodeIdx += 1;

        if (item.unlocked) {
          link.href = `#/lesson?id=${encodeURIComponent(item.lesson.id)}`;
        } else {
          link.setAttribute('aria-disabled', 'true');
        }

        const col = document.createElement('div');
        col.className = 'node-title-col';
        const t = document.createElement('span');
        t.className = 'node-title';
        if (item.lesson.isBoss) {
          setIconLabel(t, 'crown', item.lesson.titleThai, 16);
        } else {
          t.textContent = item.lesson.titleThai;
        }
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
    writeSeenUnlockedIds(currentUnlocked);
  }

  async function init() {
    clearLoader();
    root.replaceChildren(createSkeletonCard({ rows: 4, label: 'กำลังโหลดแผนที่การเรียน...' }));

    try {
      activeLevel = await getSelectedHskLevel(storage);
      const [state, lessons] = await Promise.all([
        progression.getState(),
        loadLessons(activeLevel)
      ]);
      if (destroyed) return;

      if (!Array.isArray(lessons) || lessons.length === 0) {
        clearLoader();
        root.replaceChildren(
          createEmptyStateCard('ยังไม่มีบทเรียน', 'เนื้อหาบทเรียนกำลังเตรียมพร้อมใช้งานเร็วๆ นี้')
        );
        return;
      }

      if (!state.onboarding.completed) {
        clearLoader();
        events.emit('onboarding:lock', { locked: true });
        const flow = createOnboardingFlow({
          loadWords,
          onFinish: async (payload) => {
            await progression.completeOnboarding(payload);
            events.emit('onboarding:complete', payload);
            window.location.hash = `#/lesson?id=${encodeURIComponent(payload.targetLessonId)}`;
          }
        });
        root.replaceChildren(flow);
        return;
      }

      events.emit('onboarding:lock', { locked: false });
      renderMapDashboard(state, lessons);
    } catch (err) {
      if (destroyed) return;
      clearLoader();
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
      clearLoader();
      unsubscribeLevel();
    }
  };
}
