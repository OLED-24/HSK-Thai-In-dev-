/**
 * Top application bar with home brand link, compact HSK 1-6 level pill,
 * persistent theme toggle, and settings route button.
 * Every interactive control meets >= 48x48 px minimum tap target.
 */

import {
  HSK_LEVELS,
  getSelectedHskLevel,
  setSelectedHskLevel
} from '../../core/curriculum.js';

export function createTopBar({ themeController, eventBus, storage = null }) {
  const header = document.createElement('header');
  header.className = 'top-bar';

  const brand = document.createElement('a');
  brand.className = 'brand-link';
  brand.href = '#/home';
  brand.setAttribute('aria-label', 'กลับหน้าแรก HSK ไทย');

  const badge = document.createElement('span');
  badge.className = 'brand-badge';
  badge.lang = 'zh-CN';
  badge.textContent = '中文';

  const brandText = document.createElement('span');
  brandText.textContent = 'HSK ไทย';
  brand.append(badge, brandText);

  const actions = document.createElement('div');
  actions.className = 'top-bar-actions';

  const levelSelect = document.createElement('select');
  levelSelect.className = 'hsk-level-pill';
  levelSelect.dataset.testid = 'topbar-hsk-select';
  levelSelect.setAttribute('aria-label', 'เลือกระดับ HSK');
  for (const meta of HSK_LEVELS) {
    const opt = document.createElement('option');
    opt.value = String(meta.level);
    opt.textContent = meta.code;
    levelSelect.appendChild(opt);
  }

  if (storage) {
    getSelectedHskLevel(storage).then((lvl) => {
      levelSelect.value = String(lvl);
    });
  }

  levelSelect.addEventListener('change', async () => {
    const nextLvl = Number(levelSelect.value);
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
      if (level) levelSelect.value = String(level);
    });
    eventBus.on('route:change', ({ path }) => {
      if (path === '/settings') {
        settingsLink.setAttribute('aria-current', 'page');
      } else {
        settingsLink.removeAttribute('aria-current');
      }
    });
  }

  actions.append(levelSelect, themeBtn, settingsLink);
  header.append(brand, actions);
  return header;
}
