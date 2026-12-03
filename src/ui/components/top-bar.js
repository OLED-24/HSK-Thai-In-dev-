/**
 * Top application bar with HanFlow brand logo + wordmark, HSK 1-9 water-themed level pill,
 * persistent theme toggle, and settings route button.
 * Every interactive control meets >= 44x44 px minimum tap target.
 */

import {
  HSK_LEVELS,
  getSelectedHskLevel,
  setSelectedHskLevel
} from '../../core/curriculum.js';
import {
  createHanFlowLogo,
  createHanFlowWordmark,
  getHskWaterTheme
} from './hanflow-brand.js';

export function createTopBar({ themeController, eventBus, storage = null }) {
  const header = document.createElement('header');
  header.className = 'top-bar';

  const brand = document.createElement('a');
  brand.className = 'brand-link';
  brand.href = '#/home';
  brand.setAttribute('aria-label', 'กลับหน้าแรก HanFlow');

  const logoSvg = createHanFlowLogo({ size: 32, animated: false, className: 'brand-logo-svg' });
  const wordmark = createHanFlowWordmark({ size: 'sm' });
  brand.append(logoSvg, wordmark);

  const actions = document.createElement('div');
  actions.className = 'top-bar-actions';

  const levelSelect = document.createElement('select');
  levelSelect.className = 'hsk-level-pill';
  levelSelect.dataset.testid = 'topbar-hsk-select';
  levelSelect.setAttribute('aria-label', 'เลือกระดับ HSK');
  for (const meta of HSK_LEVELS) {
    const water = getHskWaterTheme(meta.level);
    const opt = document.createElement('option');
    opt.value = String(meta.level);
    opt.textContent = `${meta.code} · ${water.nameThai}`;
    levelSelect.appendChild(opt);
  }

  function applyLevelColor(lvl) {
    const water = getHskWaterTheme(lvl);
    levelSelect.style.setProperty('--hsk-active-hex', water.hex);
    levelSelect.dataset.hsk = String(water.level);
  }
  applyLevelColor(1);

  if (storage) {
    getSelectedHskLevel(storage).then((lvl) => {
      levelSelect.value = String(lvl);
      applyLevelColor(lvl);
    });
  }

  levelSelect.addEventListener('change', async () => {
    const nextLvl = Number(levelSelect.value);
    applyLevelColor(nextLvl);
    if (storage) {
      await setSelectedHskLevel(storage, nextLvl);
    }
    if (eventBus) {
      eventBus.emit('curriculum:levelChange', { level: nextLvl });
    }
  });

  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'icon-btn';
  themeBtn.dataset.testid = 'theme-toggle';

  function syncThemeButton(theme) {
    const isDark = theme === 'dark';
    themeBtn.textContent = isDark ? '☀' : '☾';
    const label = isDark ? 'สลับเป็นธีมสว่าง' : 'สลับเป็นธีมมืด';
    themeBtn.setAttribute('aria-label', label);
    themeBtn.title = label;
    themeBtn.setAttribute('aria-pressed', String(!isDark));
  }

  syncThemeButton(themeController.getTheme());

  themeBtn.addEventListener('click', () => {
    themeController.toggle();
  });

  const settingsLink = document.createElement('a');
  settingsLink.className = 'icon-btn';
  settingsLink.href = '#/settings';
  settingsLink.setAttribute('aria-label', 'ตั้งค่าและซิงก์ข้อมูล');
  settingsLink.title = 'ตั้งค่าและซิงก์ข้อมูล';
  settingsLink.textContent = '⚙';

  if (eventBus) {
    eventBus.on('theme:change', ({ theme }) => syncThemeButton(theme));
    eventBus.on('curriculum:levelChange', ({ level }) => {
      if (level) {
        levelSelect.value = String(level);
        applyLevelColor(level);
      }
    });
    eventBus.on('route:change', ({ path }) => {
      if (path === '/settings') {
        settingsLink.setAttribute('aria-current', 'page');
      } else {
        settingsLink.removeAttribute('aria-current');
      }
    });
  }

  function setNavigationLocked(locked) {
    const isLocked = Boolean(locked);
    levelSelect.hidden = isLocked;
    levelSelect.disabled = isLocked;
    settingsLink.hidden = isLocked;
    settingsLink.setAttribute('aria-hidden', String(isLocked));
    if (isLocked) {
      settingsLink.setAttribute('tabindex', '-1');
      brand.setAttribute('tabindex', '-1');
      brand.setAttribute('aria-disabled', 'true');
    } else {
      settingsLink.removeAttribute('tabindex');
      brand.removeAttribute('tabindex');
      brand.removeAttribute('aria-disabled');
    }
  }

  brand.addEventListener('click', (e) => {
    if (brand.getAttribute('aria-disabled') === 'true') {
      e.preventDefault();
    }
  });

  if (eventBus) {
    eventBus.on('onboarding:lock', ({ locked }) => {
      setNavigationLocked(locked);
    });
    eventBus.on('onboarding:complete', () => {
      setNavigationLocked(false);
    });
  }

  actions.append(levelSelect, themeBtn, settingsLink);
  header.append(brand, actions);
  header.setNavigationLocked = setNavigationLocked;
  return header;
}
