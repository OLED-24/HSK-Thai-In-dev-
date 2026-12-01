/**
 * Theme controller.
 * Dark theme is the default; light theme is supported and persisted via storage.
 */

export const THEME_STORAGE_KEY = 'settings.theme';
export const VALID_THEMES = Object.freeze(['dark', 'light']);
export const DEFAULT_THEME = 'dark';

export function sanitizeTheme(value) {
  return VALID_THEMES.includes(value) ? value : DEFAULT_THEME;
}

/**
 * @param {object} options
 * @param {{ get: Function, set: Function }} options.storage
 * @param {{ emit: Function }} [options.eventBus]
 * @param {HTMLElement} [options.root]
 */
export function createThemeController({ storage, eventBus = null, root = null }) {
  if (!storage) {
    throw new TypeError('Theme controller requires a storage instance');
  }

  const targetRoot =
    root || (typeof document !== 'undefined' ? document.documentElement : null);

  let currentTheme = DEFAULT_THEME;

  function applyToDom(theme) {
    if (targetRoot && typeof targetRoot.setAttribute === 'function') {
      targetRoot.setAttribute('data-theme', theme);
    }
  }

  async function init() {
    const saved = await storage.get(THEME_STORAGE_KEY, DEFAULT_THEME);
    currentTheme = sanitizeTheme(saved);
    applyToDom(currentTheme);
    if (eventBus) {
      eventBus.emit('theme:change', { theme: currentTheme });
    }
    return currentTheme;
  }

  async function setTheme(nextTheme) {
    const resolved = sanitizeTheme(nextTheme);
    currentTheme = resolved;
    applyToDom(resolved);
    await storage.set(THEME_STORAGE_KEY, resolved);
    if (eventBus) {
      eventBus.emit('theme:change', { theme: resolved });
    }
    return resolved;
  }

  async function toggle() {
    const next = currentTheme === 'dark' ? 'light' : 'dark';
    return setTheme(next);
  }

  function getTheme() {
    return currentTheme;
  }

  return { init, setTheme, toggle, getTheme };
}
