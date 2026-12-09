/**
 * Consistent inline-SVG UI icon set (24x24 stroke icons).
 * Replaces emoji UI icons across navigation, buttons, and status badges.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

export const ICON_PATHS = Object.freeze({
  home: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  study: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 5h8m-8 4h5',
  coach: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',
  tones: 'M3 15c2.5-6 5-6 7.5 0s5 6 7.5 0 2.5-6 3-6',
  reader: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22.5V5.5zm0 14.5A2.5 2.5 0 0 1 6.5 17.5H20',
  mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8',
  stop: 'M6 6h12v12H6z',
  speaker: 'M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14',
  slow: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 5v5l3 2',
  bulb: 'M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.74V17h8v-2.26A7 7 0 0 0 12 2z',
  crown: 'M3 18h18l-2-10-4.5 4L12 6l-2.5 6L5 8l-2 10z',
  exam: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M9 5h6M9 12h6M9 16h4',
  write: 'M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  package: 'M16.5 9.4l-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.27 6.96L12 12.01l8.73-5.05M12 22.08V12',
  timer: 'M10 2h4M12 14l3-3M12 6a8 8 0 1 0 8 8 8 8 0 0 0-8-8z',
  flame: 'M12 22c4.4 0 7-3.1 7-7 0-4.2-3.5-7.4-5.5-10-.4-.5-1.2-.2-1.1.4.2 1.8-.6 3.1-1.6 3.8-.3.2-.8 0-.8-.4C10 6.5 8.8 4.9 7.8 4c-.4-.3-1 0-.9.5C7.4 7.7 5 10.6 5 15c0 3.9 2.6 7 7 7z',
  more: 'M4 6h16M4 12h16M4 18h10',
  check: 'M20 6L9 17l-5-5',
  close: 'M18 6L6 18M6 6l12 12'
});

/**
 * Creates a clean inline SVG icon element.
 * @param {keyof typeof ICON_PATHS} name
 * @param {{ size?: number, className?: string }} [options]
 */
export function createIcon(name, { size = 18, className = '' } = {}) {
  const pathData = ICON_PATHS[name] || ICON_PATHS.more;
  const makeEl = (tag) =>
    typeof document.createElementNS === 'function'
      ? document.createElementNS(SVG_NS, tag)
      : document.createElement(tag);
  const svg = makeEl('svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.9');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', ['ui-icon', className].filter(Boolean).join(' '));

  const path = makeEl('path');
  path.setAttribute('d', pathData);
  svg.appendChild(path);
  return svg;
}

/**
 * Sets an element's children to an inline SVG icon + optional text label.
 */
export function setIconLabel(el, iconName, text = '', size = 18) {
  const icon = createIcon(iconName, { size });
  const nodes = [icon];
  if (text) {
    const span = document.createElement('span');
    span.textContent = text;
    nodes.push(span);
  }
  if (typeof el.replaceChildren === 'function') {
    el.replaceChildren(...nodes);
  } else {
    el.textContent = '';
    if (Array.isArray(el.children)) el.children.length = 0;
    for (const n of nodes) el.appendChild(n);
  }
}
