/**
 * Theme controller (HanFlow Design System).
 * Supports dark / light / system modes with a single accent.
 * Persisted via storage and reflected as data-theme / data-theme-pref on <html>.
 */

export const THEME_STORAGE_KEY = 'settings.theme';
export const VALID_THEMES = Object.freeze(['dark', 'light', 'system']);
export const DEFAULT_THEME = 'system';

export function sanitizeTheme(value) {
  return VALID_THEMES.includes(value) ? value : DEFAULT_THEME;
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
  let mediaQuery = null;

  function applyToDom(effectiveTheme, preference) {
    if (targetRoot && typeof targetRoot.setAttribute === 'function') {
      targetRoot.setAttribute('data-theme', effectiveTheme);
      targetRoot.setAttribute('data-theme-pref', preference);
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
        preference: themePreference
      });
    }
  }

  const handleSystemSchemeChange = () => {
    if (themePreference !== 'system') return;
    currentTheme = resolveEffectiveTheme('system', targetWin);
    applyToDom(currentTheme, themePreference);
    emitChange();
  };

  if (targetWin && typeof targetWin.matchMedia === 'function') {
    mediaQuery = targetWin.matchMedia('(prefers-color-scheme: light)');
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleSystemSchemeChange);
    }
  }

  async function init() {
    const savedTheme = await storage.get(THEME_STORAGE_KEY, DEFAULT_THEME);
    themePreference = sanitizeTheme(savedTheme);
    currentTheme = resolveEffectiveTheme(themePreference, targetWin);
    applyToDom(currentTheme, themePreference);
    emitChange();
    return currentTheme;
  }

  async function setTheme(nextTheme) {
    themePreference = sanitizeTheme(nextTheme);
    currentTheme = resolveEffectiveTheme(themePreference, targetWin);
    applyToDom(currentTheme, themePreference);
    await storage.set(THEME_STORAGE_KEY, themePreference);
    emitChange();
    return currentTheme;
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

  return {
    init,
    setTheme,
    toggle,
    getTheme,
    getThemePreference
  };
}
