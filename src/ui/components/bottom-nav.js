/**
 * Bottom navigation bar with the 5 primary routes.
 * Active tab uses HanFlow primary gradient (#A855F7 -> #22D3EE) icon & label.
 * Each tab meets >= 44x44 px minimum touch target; height 64px + safe area.
 */

export const MAIN_NAV_ITEMS = Object.freeze([
  {
    path: '/home',
    label: 'หน้าแรก',
    svgPath: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'
  },
  {
    path: '/study',
    label: 'ทบทวน',
    svgPath: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 5h8m-8 4h5'
  },
  {
    path: '/tones',
    label: 'โทนเสียง',
    svgPath: 'M3 15c2.5-6 5-6 7.5 0s5 6 7.5 0 2.5-6 3-6'
  },
  {
    path: '/reader',
    label: 'อ่านจีน',
    svgPath: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22.5V5.5zm0 14.5A2.5 2.5 0 0 1 6.5 17.5H20'
  },
  {
    path: '/leagues',
    label: 'ลีกเพื่อน',
    svgPath: 'M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v2a3 3 0 0 0 3 3m10-5h3v2a3 3 0 0 1-3 3'
  }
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
