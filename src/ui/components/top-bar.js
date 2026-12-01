/**
 * Top application bar with home brand link, settings route button, and persistent theme toggle.
 * Every interactive control meets >= 48x48 px minimum tap target.
 */

export function createTopBar({ themeController, eventBus }) {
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

  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'icon-btn';
  themeBtn.dataset.testid = 'theme-toggle';

  function syncThemeButton(theme) {
    const isDark = theme === 'dark';
    themeBtn.textContent = isDark ? '☀ สว่าง' : '☾ มืด';
    themeBtn.setAttribute(
      'aria-label',
      isDark ? 'สลับเป็นธีมสว่าง' : 'สลับเป็นธีมมืด'
    );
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
  settingsLink.textContent = '⚙';

  if (eventBus) {
    eventBus.on('theme:change', ({ theme }) => syncThemeButton(theme));
    eventBus.on('route:change', ({ path }) => {
      if (path === '/settings') {
        settingsLink.setAttribute('aria-current', 'page');
      } else {
        settingsLink.removeAttribute('aria-current');
      }
    });
  }

  actions.append(themeBtn, settingsLink);
  header.append(brand, actions);
  return header;
}
