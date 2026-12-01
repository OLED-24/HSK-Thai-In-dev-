/**
 * Shared motion tokens and prefers-reduced-motion helper.
 * Exposes duration and spring-easing constants as CSS variables and disables
 * spatial/large motion whenever prefers-reduced-motion: reduce is active.
 */

export const MOTION_TOKENS = Object.freeze({
  durationInstant: '0ms',
  durationFast: '140ms',
  durationNormal: '220ms',
  durationSlow: '340ms',
  easeStandard: 'cubic-bezier(0.2, 0, 0, 1)',
  easeSpring: 'cubic-bezier(0.22, 1.28, 0.36, 1)',
  easeExit: 'cubic-bezier(0.4, 0, 1, 1)'
});

export const REDUCED_MOTION_TOKENS = Object.freeze({
  durationInstant: '0ms',
  durationFast: '100ms',
  durationNormal: '120ms',
  durationSlow: '120ms',
  easeStandard: 'linear',
  easeSpring: 'linear',
  easeExit: 'linear'
});

/**
 * Checks whether the user prefers reduced motion.
 * @param {Window} [win]
 * @returns {boolean}
 */
export function prefersReducedMotion(win = typeof window !== 'undefined' ? window : null) {
  if (!win || typeof win.matchMedia !== 'function') return false;
  return Boolean(win.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/**
 * Resolves the active motion token set based on reduced-motion state.
 * @param {boolean} reduced
 */
export function resolveMotionTokens(reduced) {
  return reduced ? REDUCED_MOTION_TOKENS : MOTION_TOKENS;
}

/**
 * Applies motion tokens as CSS custom properties and sets data-reduced-motion
 * on the root element so CSS animations can disable large spatial transforms.
 * @param {object} [options]
 * @param {HTMLElement} [options.root]
 * @param {Window} [options.win]
 */
export function initMotion(options = {}) {
  const win = options.win || (typeof window !== 'undefined' ? window : null);
  const root =
    options.root || (typeof document !== 'undefined' ? document.documentElement : null);

  function apply(reduced) {
    const tokens = resolveMotionTokens(reduced);
    if (!root) return tokens;

    root.setAttribute('data-reduced-motion', reduced ? 'true' : 'false');
    if (root.style && typeof root.style.setProperty === 'function') {
      root.style.setProperty('--duration-instant', tokens.durationInstant);
      root.style.setProperty('--duration-fast', tokens.durationFast);
      root.style.setProperty('--duration-normal', tokens.durationNormal);
      root.style.setProperty('--duration-slow', tokens.durationSlow);
      root.style.setProperty('--ease-standard', tokens.easeStandard);
      root.style.setProperty('--ease-spring', tokens.easeSpring);
      root.style.setProperty('--ease-exit', tokens.easeExit);
    }
    return tokens;
  }

  let isReduced = prefersReducedMotion(win);
  apply(isReduced);

  let mediaQuery = null;
  const handleChange = (event) => {
    isReduced = Boolean(event.matches);
    apply(isReduced);
  };

  if (win && typeof win.matchMedia === 'function') {
    mediaQuery = win.matchMedia('(prefers-reduced-motion: reduce)');
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
    }
  }

  return {
    isReducedMotion: () => isReduced,
    /**
     * Returns whether large spatial motion (3D flips, spring slides) is allowed.
     */
    canAnimateLargeMotion: () => !isReduced,
    refresh: () => {
      isReduced = prefersReducedMotion(win);
      return apply(isReduced);
    },
    destroy: () => {
      if (mediaQuery && typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', handleChange);
      }
    }
  };
}

/**
 * Counts up a numeric text display from `fromValue` to `toValue` with zero layout reflow.
 * Jumps immediately when prefers-reduced-motion is active.
 */
export function animateXpCountUp(element, fromValue, toValue, durationMs = 450) {
  if (!element) return;
  if (prefersReducedMotion() || fromValue === toValue || typeof requestAnimationFrame === 'undefined') {
    element.textContent = `${toValue} XP`;
    return;
  }
  const start = performance.now();
  const delta = toValue - fromValue;

  function step(now) {
    const progress = Math.min(1, (now - start) / durationMs);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(fromValue + delta * eased);
    element.textContent = `${current} XP`;
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }
  requestAnimationFrame(step);
}
