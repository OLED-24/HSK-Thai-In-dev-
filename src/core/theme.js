/**
 * Theme, Accent Preset, and Custom Background controller (HanFlow Design System).
 * Dark-first default with System / Dark / Light support;
 * persisted via storage and reflected as data-* attributes on <html>.
 */

export const THEME_STORAGE_KEY = 'settings.theme';
export const PRESET_STORAGE_KEY = 'settings.themePreset';
export const BG_STYLE_STORAGE_KEY = 'settings.bgStyle';

export const VALID_THEMES = Object.freeze(['dark', 'light', 'system']);
export const DEFAULT_THEME = 'system';

export const THEME_PRESETS = Object.freeze([
  {
    id: 'jade',
    label: 'HanFlow สายน้ำ',
    subtitle: 'ม่วง-ฟ้าไล่เฉด (ค่าเริ่มต้น)',
    swatchDark: '#a855f7',
    swatchLight: '#22d3ee'
  },
  {
    id: 'orchid',
    label: 'กล้วยไม้',
    subtitle: 'ม่วงละมุน สบายตา',
    swatchDark: '#c084fc',
    swatchLight: '#7e22ce'
  },
  {
    id: 'lotus',
    label: 'ดอกบัว',
    subtitle: 'ชมพูสดใส ทันสมัย',
    swatchDark: '#f472b6',
    swatchLight: '#be185d'
  },
  {
    id: 'sunburst',
    label: 'ตะวันออก',
    subtitle: 'ส้มอบอุ่น มีพลัง',
    swatchDark: '#fb923c',
    swatchLight: '#c2410c'
  },
  {
    id: 'ink',
    label: 'หมึกพู่กัน',
    subtitle: 'มินิมอล เรียบหรู',
    swatchDark: '#cbd5e1',
    swatchLight: '#334155'
  }
]);

export const VALID_PRESETS = Object.freeze(THEME_PRESETS.map((p) => p.id));
export const DEFAULT_PRESET = 'jade';

export const BG_STYLES = Object.freeze([
  { id: 'solid', label: 'เรียบสะอาด', subtitle: 'พื้นหลังสีล้วน ไม่มีลวดลาย' },
  { id: 'hanzi-grid', label: 'ตารางคัดจีน', subtitle: 'ลายเส้นสมุดคัดอักษรจีนบางๆ' },
  { id: 'bamboo-dots', label: 'จุดมินิมอล', subtitle: 'ลายจุดสมุดโน้ต สบายตา' },
  { id: 'lantern-glow', label: 'แสงโคมจีน', subtitle: 'แสงเรืองนุ่มบริเวณมุมจอ' },
  { id: 'clouds', label: 'ลายคลื่น', subtitle: 'ลายคลื่นเรขาคณิตจีนบางเบา' }
]);

export const VALID_BG_STYLES = Object.freeze(BG_STYLES.map((b) => b.id));
export const DEFAULT_BG_STYLE = 'solid';

export function sanitizeTheme(value) {
  return VALID_THEMES.includes(value) ? value : DEFAULT_THEME;
}

export function sanitizePreset(value) {
  return VALID_PRESETS.includes(value) ? value : DEFAULT_PRESET;
}

export function sanitizeBgStyle(value) {
  return VALID_BG_STYLES.includes(value) ? value : DEFAULT_BG_STYLE;
}

export function resolveEffectiveTheme(
  preference,
  win = typeof window !== 'undefined' ? window : null
) {
  if (preference === 'light' || preference === 'dark') return preference;
  if (win && typeof win.matchMedia === 'function') {
    return win.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  return 'dark';
}

/**
 * @param {object} options
 * @param {{ get: Function, set: Function }} options.storage
 * @param {{ emit: Function }} [options.eventBus]
 * @param {HTMLElement} [options.root]
 * @param {Window} [options.win]
 */
export function createThemeController({ storage, eventBus = null, root = null, win = null }) {
  if (!storage) {
    throw new TypeError('Theme controller requires a storage instance');
  }

  const targetRoot =
    root || (typeof document !== 'undefined' ? document.documentElement : null);
  const targetWin = win || (typeof window !== 'undefined' ? window : null);

  let themePreference = DEFAULT_THEME;
  let currentTheme = resolveEffectiveTheme(themePreference, targetWin);
  let currentPreset = DEFAULT_PRESET;
  let currentBgStyle = DEFAULT_BG_STYLE;
  let mediaQuery = null;

  function applyToDom(effectiveTheme, preference, preset, bgStyle) {
    if (targetRoot && typeof targetRoot.setAttribute === 'function') {
      targetRoot.setAttribute('data-theme', effectiveTheme);
      targetRoot.setAttribute('data-theme-pref', preference);
      targetRoot.setAttribute('data-theme-preset', preset);
      targetRoot.setAttribute('data-bg-style', bgStyle);
    }
    if (typeof document !== 'undefined' && typeof document.querySelector === 'function') {
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', effectiveTheme === 'light' ? '#F4F2FA' : '#0B0F1A');
      }
    }
  }

  function emitChange() {
    if (eventBus) {
      eventBus.emit('theme:change', {
        theme: currentTheme,
        preference: themePreference,
        preset: currentPreset,
        bgStyle: currentBgStyle
      });
    }
  }

  const handleSystemSchemeChange = () => {
    if (themePreference !== 'system') return;
    currentTheme = resolveEffectiveTheme('system', targetWin);
    applyToDom(currentTheme, themePreference, currentPreset, currentBgStyle);
    emitChange();
  };

  if (targetWin && typeof targetWin.matchMedia === 'function') {
    mediaQuery = targetWin.matchMedia('(prefers-color-scheme: light)');
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleSystemSchemeChange);
    }
  }

  async function init() {
    const [savedTheme, savedPreset, savedBg] = await Promise.all([
      storage.get(THEME_STORAGE_KEY, DEFAULT_THEME),
      storage.get(PRESET_STORAGE_KEY, DEFAULT_PRESET),
      storage.get(BG_STYLE_STORAGE_KEY, DEFAULT_BG_STYLE)
    ]);
    themePreference = sanitizeTheme(savedTheme);
    currentTheme = resolveEffectiveTheme(themePreference, targetWin);
    currentPreset = sanitizePreset(savedPreset);
    currentBgStyle = sanitizeBgStyle(savedBg);
    applyToDom(currentTheme, themePreference, currentPreset, currentBgStyle);
    emitChange();
    return currentTheme;
  }

  async function setTheme(nextTheme) {
    themePreference = sanitizeTheme(nextTheme);
    currentTheme = resolveEffectiveTheme(themePreference, targetWin);
    applyToDom(currentTheme, themePreference, currentPreset, currentBgStyle);
    await storage.set(THEME_STORAGE_KEY, themePreference);
    emitChange();
    return currentTheme;
  }

  async function setPreset(nextPreset) {
    currentPreset = sanitizePreset(nextPreset);
    applyToDom(currentTheme, themePreference, currentPreset, currentBgStyle);
    await storage.set(PRESET_STORAGE_KEY, currentPreset);
    emitChange();
    return currentPreset;
  }

  async function setBgStyle(nextBgStyle) {
    currentBgStyle = sanitizeBgStyle(nextBgStyle);
    applyToDom(currentTheme, themePreference, currentPreset, currentBgStyle);
    await storage.set(BG_STYLE_STORAGE_KEY, currentBgStyle);
    emitChange();
    return currentBgStyle;
  }

  async function toggle() {
    const next = currentTheme === 'dark' ? 'light' : 'dark';
    return setTheme(next);
  }

  function getTheme() {
    return currentTheme;
  }

  function getThemePreference() {
    return themePreference;
  }

  function getPreset() {
    return currentPreset;
  }

  function getBgStyle() {
    return currentBgStyle;
  }

  return {
    init,
    setTheme,
    setPreset,
    setBgStyle,
    toggle,
    getTheme,
    getThemePreference,
    getPreset,
    getBgStyle
  };
}
