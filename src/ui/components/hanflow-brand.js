/**
 * HanFlow Brand Assets, Splash Overlay, Enso Loader, Ink Progress,
 * Water Streak Icon, and HSK 0-9 Water Theme Registry.
 * Strictly implements the HanFlow Logo + Loaders + Handoff specification.
 */

import { prefersReducedMotion } from '../motion.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

export const HSK_WATER_THEMES = Object.freeze([
  { level: 0, token: 'hsk-0', hex: '#A5F3FC', nameThai: 'ต้นน้ำ', label: 'เริ่มต้น (ก่อน HSK)' },
  { level: 1, token: 'hsk-1', hex: '#67E8F9', nameThai: 'หยดน้ำ', label: 'HSK 1' },
  { level: 2, token: 'hsk-2', hex: '#38BDF8', nameThai: 'ลำธาร', label: 'HSK 2' },
  { level: 3, token: 'hsk-3', hex: '#60A5FA', nameThai: 'แม่น้ำ', label: 'HSK 3' },
  { level: 4, token: 'hsk-4', hex: '#818CF8', nameThai: 'ทะเลสาบ', label: 'HSK 4' },
  { level: 5, token: 'hsk-5', hex: '#A78BFA', nameThai: 'ทะเล', label: 'HSK 5' },
  { level: 6, token: 'hsk-6', hex: '#C084FC', nameThai: 'มหาสมุทร', label: 'HSK 6' },
  { level: 7, token: 'hsk-7', hex: '#D946EF', nameThai: 'กระแสน้ำลึก', label: 'HSK 7' },
  { level: 8, token: 'hsk-8', hex: '#F472B6', nameThai: 'น้ำวน', label: 'HSK 8' },
  { level: 9, token: 'hsk-9', hex: '#FB7185', nameThai: 'ห้วงน้ำลึก', label: 'HSK 9' }
]);

export const ENSO_GLYPHS = Object.freeze(['你', '好', '学', '汉', '流']);

let uidCounter = 0;
function nextUid(prefix) {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

export function getHskWaterTheme(level) {
  const idx = Math.max(0, Math.min(9, Number(level) || 0));
  return HSK_WATER_THEMES[idx];
}

/**
 * Creates the canonical HanFlow `汉` (氵 + 又) SVG mark.
 * @param {{ size?: number, animated?: boolean, className?: string }} [options]
 */
export function createHanFlowLogo({ size = 48, animated = false, className = '' } = {}) {
  const gradId = nextUid('hf-wave-grad');
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '230 280 800 670');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', ['hanflow-logo', animated ? 'is-animated' : '', className].filter(Boolean).join(' '));
  if (size) {
    svg.style.width = `${size}px`;
    svg.style.height = `${Math.round(size * (670 / 800))}px`;
  }

  const defs = document.createElementNS(SVG_NS, 'defs');
  const grad = document.createElementNS(SVG_NS, 'linearGradient');
  grad.setAttribute('id', gradId);
  grad.setAttribute('x1', '0');
  grad.setAttribute('y1', '0');
  grad.setAttribute('x2', '1');
  grad.setAttribute('y2', '1');

  const s1 = document.createElementNS(SVG_NS, 'stop');
  s1.setAttribute('offset', '0');
  s1.setAttribute('stop-color', '#A855F7');
  const s2 = document.createElementNS(SVG_NS, 'stop');
  s2.setAttribute('offset', '1');
  s2.setAttribute('stop-color', '#22D3EE');
  grad.append(s1, s2);
  defs.appendChild(grad);
  svg.appendChild(defs);

  // 氵 : 3 wave strokes (stroke-width 62)
  const waveGroup = document.createElementNS(SVG_NS, 'g');
  waveGroup.setAttribute('stroke', `url(#${gradId})`);
  waveGroup.setAttribute('stroke-width', '62');

  const waveOffsets = [0, 203, 409];
  const waveDelays = ['50ms', '200ms', '350ms'];
  waveOffsets.forEach((dy, idx) => {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', 'M288 338C395 338 420 476 540 476');
    if (dy > 0) p.setAttribute('transform', `translate(0 ${dy})`);
    if (animated) {
      p.setAttribute('pathLength', '1');
      p.setAttribute('class', 'hf-stroke hf-stroke-wave');
      p.style.setProperty('--stroke-delay', waveDelays[idx]);
    }
    waveGroup.appendChild(p);
  });

  // 又 : 2 strokes (stroke-width 72, color-ink)
  const hanGroup = document.createElementNS(SVG_NS, 'g');
  hanGroup.setAttribute('stroke', 'var(--color-ink, #F6F4FF)');
  hanGroup.setAttribute('stroke-width', '72');

  const hanPaths = [
    {
      d: 'M602 368H952C970 368 972 380 968 398C945 560 880 680 808 745C755 800 690 850 632 886',
      delay: '700ms'
    },
    {
      d: 'M665 475C700 600 750 690 808 745C860 800 920 850 972 886',
      delay: '1150ms'
    }
  ];
  hanPaths.forEach(({ d, delay }) => {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    if (animated) {
      p.setAttribute('pathLength', '1');
      p.setAttribute('class', 'hf-stroke hf-stroke-han');
      p.style.setProperty('--stroke-delay', delay);
    }
    hanGroup.appendChild(p);
  });

  svg.append(waveGroup, hanGroup);
  return svg;
}

/**
 * Creates the HanFlow wordmark (`Han` + bold gradient `Flow`) in Sora 700.
 */
export function createHanFlowWordmark({ size = 'md' } = {}) {
  const span = document.createElement('span');
  span.className = `hanflow-wordmark hanflow-wordmark--${size}`;

  const han = document.createElement('span');
  han.className = 'hanflow-wordmark-han';
  han.textContent = 'Han';

  const flow = document.createElement('span');
  flow.className = 'hanflow-wordmark-flow';
  flow.textContent = 'Flow';

  span.append(han, flow);
  return span;
}

/**
 * Mounts the 2.4s one-shot skippable HanFlow Splash overlay.
 * Respects prefers-reduced-motion (shows final static frame immediately) and tap-to-skip.
 */
export function mountSplashOverlay({
  mountPoint = typeof document !== 'undefined' ? document.body : null,
  force = false,
  durationMs = 2400,
  onDone = null
} = {}) {
  if (!mountPoint || typeof document === 'undefined') return null;

  const SESSION_KEY = 'hanflow.splash.shown';
  const RETURNING_KEY = 'hanflow.splash.seenBefore';
  if (!force) {
    try {
      if (typeof localStorage !== 'undefined' && localStorage.getItem(RETURNING_KEY) === '1') {
        if (typeof onDone === 'function') onDone();
        return null;
      }
      if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(SESSION_KEY) === '1') {
        if (typeof onDone === 'function') onDone();
        return null;
      }
      if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(SESSION_KEY, '1');
      if (typeof localStorage !== 'undefined') localStorage.setItem(RETURNING_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }

  const reduced = prefersReducedMotion();
  const overlay = document.createElement('div');
  overlay.className = `hanflow-splash${reduced ? ' is-reduced' : ''}`;
  overlay.dataset.testid = 'hanflow-splash';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'HanFlow กำลังเปิดแอป แตะเพื่อข้าม');

  const center = document.createElement('div');
  center.className = 'hanflow-splash-center';

  const logoWrap = document.createElement('div');
  logoWrap.className = 'hanflow-splash-logo-wrap';
  logoWrap.appendChild(createHanFlowLogo({ size: 132, animated: !reduced }));

  const wordmark = createHanFlowWordmark({ size: 'lg' });
  wordmark.classList.add('hanflow-splash-wordmark');

  const skipHint = document.createElement('span');
  skipHint.className = 'hanflow-splash-skip';
  skipHint.textContent = 'แตะเพื่อข้าม';

  center.append(logoWrap, wordmark, skipHint);
  overlay.appendChild(center);
  mountPoint.appendChild(overlay);

  let dismissed = false;
  let timer = null;

  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    if (timer) clearTimeout(timer);
    overlay.classList.add('is-exiting');
    const removeDelay = reduced ? 0 : 220;
    setTimeout(() => {
      overlay.remove();
      if (typeof onDone === 'function') onDone();
    }, removeDelay);
  }

  overlay.addEventListener('click', dismiss);
  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') dismiss();
  });

  timer = setTimeout(dismiss, reduced ? 450 : durationMs);

  return { element: overlay, dismiss };
}

/**
 * Creates the HanFlow Enso Loader (SVG + CSS + cycling HSK glyphs).
 * Enforces:
 * - <300ms delay before showing (no flicker) unless delayMs === 0
 * - >10s slow-loading message ("ใช้เวลานานกว่าปกติ") + retry button
 * - Error/Offline state: frozen at 78% in color-seal (#FF3B5C) + reason + retry
 * - Reduced motion: static 70% ring + "กำลังโหลด"
 * - ARIA: role="status" + aria-label, cycling glyph aria-hidden="true"
 */
export function createEnsoLoader({
  label = 'กำลังโหลด',
  state = 'loading',
  errorMessage = '',
  onRetry = null,
  delayMs = 300,
  slowThresholdMs = 10000,
  size = 96,
  useBrushFilter = false
} = {}) {
  const wrap = document.createElement('div');
  wrap.className = `enso-loader${state === 'error' || state === 'offline' ? ' is-error' : ''}`;
  wrap.dataset.testid = 'enso-loader';
  wrap.dataset.state = state;
  wrap.setAttribute('role', state === 'error' || state === 'offline' ? 'alert' : 'status');
  wrap.setAttribute('aria-label', errorMessage || label);

  const gradId = nextUid('gE');
  const filterId = nextUid('enso-brush');

  const stage = document.createElement('div');
  stage.className = 'enso-stage';
  stage.style.width = `${size}px`;
  stage.style.height = `${size}px`;

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('class', 'enso-svg');
  svg.setAttribute('aria-hidden', 'true');

  const defs = document.createElementNS(SVG_NS, 'defs');
  const grad = document.createElementNS(SVG_NS, 'linearGradient');
  grad.setAttribute('id', gradId);
  grad.setAttribute('gradientUnits', 'userSpaceOnUse');
  grad.setAttribute('x1', '10');
  grad.setAttribute('y1', '10');
  grad.setAttribute('x2', '90');
  grad.setAttribute('y2', '90');

  const st1 = document.createElementNS(SVG_NS, 'stop');
  st1.setAttribute('offset', '0');
  st1.setAttribute('stop-color', '#A855F7');
  const st2 = document.createElementNS(SVG_NS, 'stop');
  st2.setAttribute('offset', '1');
  st2.setAttribute('stop-color', '#22D3EE');
  grad.append(st1, st2);
  defs.appendChild(grad);

  if (useBrushFilter) {
    const flt = document.createElementNS(SVG_NS, 'filter');
    flt.setAttribute('id', filterId);
    const turb = document.createElementNS(SVG_NS, 'feTurbulence');
    turb.setAttribute('type', 'fractalNoise');
    turb.setAttribute('baseFrequency', '.035 .07');
    turb.setAttribute('numOctaves', '3');
    turb.setAttribute('seed', '7');
    const disp = document.createElementNS(SVG_NS, 'feDisplacementMap');
    disp.setAttribute('in', 'SourceGraphic');
    disp.setAttribute('scale', '8');
    flt.append(turb, disp);
    defs.appendChild(flt);
  }

  svg.appendChild(defs);

  const circle = document.createElementNS(SVG_NS, 'circle');
  circle.setAttribute('cx', '50');
  circle.setAttribute('cy', '50');
  circle.setAttribute('r', '40');
  circle.setAttribute('pathLength', '100');
  circle.setAttribute('fill', 'none');
  circle.setAttribute('stroke', state === 'error' || state === 'offline' ? 'var(--color-seal, #FF3B5C)' : `url(#${gradId})`);
  circle.setAttribute('stroke-width', '9');
  circle.setAttribute('stroke-linecap', 'round');
  circle.setAttribute('stroke-dasharray', state === 'error' || state === 'offline' ? '78 100' : '6 100');
  circle.setAttribute('class', 'enso-circle');
  if (useBrushFilter) {
    circle.setAttribute('filter', `url(#${filterId})`);
  }
  svg.appendChild(circle);

  const glyphEl = document.createElement('span');
  glyphEl.className = 'enso-glyph';
  glyphEl.lang = 'zh-CN';
  glyphEl.setAttribute('aria-hidden', 'true');
  glyphEl.textContent = state === 'error' || state === 'offline' ? '!' : ENSO_GLYPHS[0];

  stage.append(svg, glyphEl);

  const caption = document.createElement('p');
  caption.className = 'enso-caption';
  caption.textContent = errorMessage || label;

  wrap.append(stage, caption);

  let retryBtn = null;
  function attachRetry() {
    if (retryBtn || typeof onRetry !== 'function') return;
    retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'primary-action-btn enso-retry-btn';
    retryBtn.textContent = 'ลองใหม่อีกครั้ง';
    retryBtn.addEventListener('click', onRetry);
    wrap.appendChild(retryBtn);
  }

  let delayTimer = null;
  let slowTimer = null;
  let glyphTimer = null;
  let glyphIdx = 0;

  if (state === 'error' || state === 'offline') {
    attachRetry();
  } else {
    if (delayMs > 0) {
      wrap.classList.add('is-delayed');
      delayTimer = setTimeout(() => {
        wrap.classList.remove('is-delayed');
      }, delayMs);
    }

    if (!prefersReducedMotion() && typeof setInterval === 'function') {
      glyphTimer = setInterval(() => {
        if (typeof document !== 'undefined' && !document.body?.contains(wrap)) {
          clearInterval(glyphTimer);
          return;
        }
        glyphEl.classList.add('is-fading');
        setTimeout(() => {
          glyphIdx = (glyphIdx + 1) % ENSO_GLYPHS.length;
          glyphEl.textContent = ENSO_GLYPHS[glyphIdx];
          glyphEl.classList.remove('is-fading');
        }, 125);
      }, 900);
    }

    if (slowThresholdMs > 0 && typeof setTimeout === 'function') {
      slowTimer = setTimeout(() => {
        if (typeof document !== 'undefined' && !document.body?.contains(wrap)) return;
        caption.textContent = 'ใช้เวลานานกว่าปกติ';
        attachRetry();
      }, slowThresholdMs);
    }
  }

  function destroy() {
    if (delayTimer) clearTimeout(delayTimer);
    if (slowTimer) clearTimeout(slowTimer);
    if (glyphTimer) clearInterval(glyphTimer);
  }

  wrap._destroyEnso = destroy;
  return wrap;
}

/**
 * Creates the HanFlow Ink Progress bar (0%-100%) for lesson / offline pack downloads.
 * Accessible with role="progressbar", aria-valuemin, aria-valuemax, aria-valuenow.
 */
export function createInkProgress({ value = 0, label = 'กำลังดาวน์โหลด...' } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'ink-progress';
  wrap.dataset.testid = 'ink-progress';

  const header = document.createElement('div');
  header.className = 'ink-progress-header';

  const labelEl = document.createElement('span');
  labelEl.className = 'ink-progress-label';
  labelEl.textContent = label;

  const pctEl = document.createElement('span');
  pctEl.className = 'ink-progress-pct';

  header.append(labelEl, pctEl);

  const track = document.createElement('div');
  track.className = 'ink-progress-track';
  track.setAttribute('role', 'progressbar');
  track.setAttribute('aria-valuemin', '0');
  track.setAttribute('aria-valuemax', '100');

  const fill = document.createElement('div');
  fill.className = 'ink-progress-fill';

  track.appendChild(fill);
  wrap.append(header, track);

  function setValue(nextVal, nextLabel) {
    const clamped = Math.max(0, Math.min(100, Math.round(Number(nextVal) || 0)));
    track.setAttribute('aria-valuenow', String(clamped));
    pctEl.textContent = `${clamped}%`;
    fill.style.width = `${clamped}%`;
    if (typeof nextLabel === 'string') {
      labelEl.textContent = nextLabel;
    }
  }

  setValue(value, label);

  return {
    element: wrap,
    setValue
  };
}

/**
 * Creates the HanFlow Water-Wave / Droplet Streak Icon (replaces fire emoji).
 * Colored in color-accent (#FF3B5C); glows brighter as streak tier increases.
 */
export function createWaterStreakIcon(tier = 0) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 28 28');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'streak-wave-icon');
  svg.dataset.tier = String(tier);

  const droplet = document.createElementNS(SVG_NS, 'path');
  droplet.setAttribute(
    'd',
    'M14 3.2C14 3.2 6.5 11.4 6.5 16.8C6.5 21 9.9 24.4 14 24.4C18.1 24.4 21.5 21 21.5 16.8C21.5 11.4 14 3.2 14 3.2Z'
  );
  droplet.setAttribute('fill', 'var(--color-accent, #FF3B5C)');
  droplet.setAttribute('fill-opacity', tier >= 2 ? '0.96' : '0.82');

  const wave = document.createElementNS(SVG_NS, 'path');
  wave.setAttribute('d', 'M9.5 17.4C11.2 15.8 12.8 15.8 14.3 17.2C15.8 18.5 17.2 18.5 18.7 17');
  wave.setAttribute('stroke', 'var(--color-bg, #0B0F1A)');
  wave.setAttribute('stroke-width', '2.1');
  wave.setAttribute('stroke-linecap', 'round');

  svg.append(droplet, wave);
  return svg;
}
