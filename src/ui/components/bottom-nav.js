/**
 * Bottom navigation bar with the 5 primary routes:
 * Home, Review, Coach, Tones (Speak), Read.
 * Uses shared inline SVG icons from icons.js. Tap targets >= 48px.
 */

import { ICON_PATHS } from './icons.js';

export const MAIN_NAV_ITEMS = Object.freeze([
  { path: '/home', label: 'หน้าแรก', icon: 'home', svgPath: ICON_PATHS.home },
  { path: '/study', label: 'ทบทวน', icon: 'study', svgPath: ICON_PATHS.study },
  { path: '/coach', label: 'โค้ช', icon: 'coach', svgPath: ICON_PATHS.coach },
  { path: '/speak', label: 'โทนเสียง', icon: 'tones', svgPath: ICON_PATHS.tones },
  { path: '/reader', label: 'อ่านจีน', icon: 'reader', svgPath: ICON_PATHS.reader }
]);

function createSvgIcon(pathData) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'bottom-nav-icon');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', pathData);
  svg.appendChild(path);
  return svg;
}

function createNavGradientDefs() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  svg.style.pointerEvents = 'none';
  const defs = document.createElementNS(ns, 'defs');
  const grad = document.createElementNS(ns, 'linearGradient');
  grad.setAttribute('id', 'hanflow-nav-grad');
  grad.setAttribute('x1', '0%');
  grad.setAttribute('y1', '0%');
  grad.setAttribute('x2', '100%');
  grad.setAttribute('y2', '100%');
  const s1 = document.createElementNS(ns, 'stop');
  s1.setAttribute('offset', '0%');
  s1.setAttribute('stop-color', '#A855F7');
  const s2 = document.createElementNS(ns, 'stop');
  s2.setAttribute('offset', '100%');
  s2.setAttribute('stop-color', '#22D3EE');
  grad.append(s1, s2);
  defs.appendChild(grad);
  svg.appendChild(defs);
  return svg;
}

export function createBottomNav({ eventBus, items = MAIN_NAV_ITEMS }) {
  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';
  nav.setAttribute('aria-label', 'เมนูหลัก');
  nav.appendChild(createNavGradientDefs());

  /** @type {Map<string, HTMLAnchorElement>} */
  const linkMap = new Map();
  let dueBadgeEl = null;

  for (const item of items) {
    const link = document.createElement('a');
    link.className = 'bottom-nav-link';
    link.href = `#${item.path}`;
    link.dataset.route = item.path;

    const icon = createSvgIcon(item.svgPath);
    const text = document.createElement('span');
    text.className = 'bottom-nav-label';
    text.textContent = item.label;

    link.append(icon, text);
    if (item.path === '/study') {
      dueBadgeEl = document.createElement('span');
      dueBadgeEl.className = 'nav-due-badge';
      dueBadgeEl.dataset.testid = 'nav-due-badge';
      dueBadgeEl.hidden = true;
      link.appendChild(dueBadgeEl);
    }
    nav.appendChild(link);
    linkMap.set(item.path, link);
  }

  function setDueCount(count) {
    if (!dueBadgeEl) return;
    const n = Math.max(0, Math.floor(Number(count) || 0));
    if (n <= 0) {
      dueBadgeEl.hidden = true;
      dueBadgeEl.textContent = '';
      return;
    }
    dueBadgeEl.hidden = false;
    dueBadgeEl.textContent = n > 99 ? '99+' : String(n);
    dueBadgeEl.setAttribute('aria-label', `${n} การ์ดรอทบทวน`);
  }

  function setActive(navGroup) {
    for (const [path, link] of linkMap.entries()) {
      if (path === navGroup) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }

  if (eventBus) {
    eventBus.on('route:change', ({ navGroup }) => {
      setActive(navGroup);
    });
    eventBus.on('deck:dueCount', ({ count }) => {
      setDueCount(count);
    });
  }

  return { element: nav, setActive, setDueCount };
}
