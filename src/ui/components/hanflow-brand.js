/**
 * HanFlow Brand Assets, HSK 0-9 Water Theme Registry, and Once-Per-Install Splash (<=800ms).
 * Loaders and progress indicators live in hanflow-loaders.js (re-exported here).
 */

import { prefersReducedMotion } from '../motion.js';
export {
  ENSO_GLYPHS,
  createEnsoLoader,
  createInkProgress,
  createWaterStreakIcon
} from './hanflow-loaders.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

export const SPLASH_SEEN_KEY = 'app.splashSeen';
export const MAX_SPLASH_MS = 800;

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

let uidCounter = 0;
function nextUid(prefix) {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

export function getHskWaterTheme(level) {
  const idx = Math.max(0, Math.min(9, Number(level) || 0));
  return HSK_WATER_THEMES[idx];
}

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

  const waveGroup = document.createElementNS(SVG_NS, 'g');
  waveGroup.setAttribute('stroke', `url(#${gradId})`);
  waveGroup.setAttribute('stroke-width', '62');

  const waveOffsets = [0, 203, 409];
  const waveDelays = ['40ms', '120ms', '200ms'];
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

  const hanGroup = document.createElementNS(SVG_NS, 'g');
  hanGroup.setAttribute('stroke', 'var(--color-ink, #F6F4FF)');
  hanGroup.setAttribute('stroke-width', '72');

  const hanPaths = [
    { d: 'M602 368H952C970 368 972 380 968 398C945 560 880 680 808 745C755 800 690 850 632 886', delay: '280ms' },
    { d: 'M665 475C700 600 750 690 808 745C860 800 920 850 972 886', delay: '380ms' }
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
 * Mounts the one-shot HanFlow Splash overlay ONCE per install (flag in storage).
 * Returning users skip it immediately. Max duration 800ms, tap-to-skip.
 */
export async function mountSplashOverlay({
  storage = null,
  mountPoint = typeof document !== 'undefined' ? document.body : null,
  force = false,
  durationMs = MAX_SPLASH_MS,
  onDone = null
} = {}) {
  if (!mountPoint || typeof document === 'undefined') return null;

  if (!force) {
    try {
      if (storage && typeof storage.get === 'function') {
        const seen = await storage.get(SPLASH_SEEN_KEY, false);
        if (seen) {
          if (typeof onDone === 'function') onDone();
          return null;
        }
        await storage.set(SPLASH_SEEN_KEY, true);
      } else if (typeof localStorage !== 'undefined') {
        if (localStorage.getItem(SPLASH_SEEN_KEY) === '1') {
          if (typeof onDone === 'function') onDone();
          return null;
        }
        localStorage.setItem(SPLASH_SEEN_KEY, '1');
      }
    } catch {
      // ignore storage errors
    }
  }

  const reduced = prefersReducedMotion();
  const cappedMs = Math.min(MAX_SPLASH_MS, Math.max(120, Number(durationMs) || MAX_SPLASH_MS));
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
    const removeDelay = reduced ? 0 : 140;
    setTimeout(() => {
      overlay.remove();
      if (typeof onDone === 'function') onDone();
    }, removeDelay);
  }

  overlay.addEventListener('click', dismiss);
  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') dismiss();
  });

  timer = setTimeout(dismiss, reduced ? Math.min(300, cappedMs) : cappedMs);
  return { element: overlay, dismiss };
}
