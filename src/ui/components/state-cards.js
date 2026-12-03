/**
 * Shared accessible Loading, Empty, Error, and Mi-zi-ge SVG helper components.
 * Ensures every screen has consistent, kind Thai microcopy and retry actions.
 */

export function createLoadingCard(messageThai = 'กำลังโหลดข้อมูล รอแป๊บเดียว...') {
  const card = document.createElement('div');
  card.className = 'shell-card';
  card.setAttribute('role', 'status');
  card.setAttribute('aria-busy', 'true');
  const note = document.createElement('p');
  note.className = 'shell-note';
  note.textContent = messageThai;
  card.appendChild(note);
  return card;
}

export function createEmptyStateCard(titleThai, noteThai) {
  const resolvedTitle =
    titleThai && typeof titleThai === 'object' ? titleThai.title || '' : titleThai;
  const resolvedNote =
    titleThai && typeof titleThai === 'object' ? titleThai.message || titleThai.note || '' : noteThai;
  const card = document.createElement('div');
  card.className = 'shell-card';
  const title = document.createElement('h1');
  title.className = 'shell-title';
  title.textContent = resolvedTitle;
  const note = document.createElement('p');
  note.className = 'shell-note';
  note.textContent = resolvedNote;
  card.append(title, note);
  return card;
}

export function createErrorStateCard(messageThai, onRetry) {
  const card = document.createElement('div');
  card.className = 'shell-card';
  card.setAttribute('role', 'alert');

  const note = document.createElement('p');
  note.className = 'shell-note';
  note.textContent = messageThai;
  card.appendChild(note);

  if (typeof onRetry === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'primary-action-btn';
    btn.textContent = 'ลองใหม่อีกครั้ง';
    btn.addEventListener('click', onRetry);
    card.appendChild(btn);
  }
  return card;
}

export function createMiZiGeSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 260 260');
  svg.setAttribute('class', 'writing-grid-guides');
  svg.setAttribute('aria-hidden', 'true');

  const lines = [
    [130, 0, 130, 260],
    [0, 130, 260, 130],
    [0, 0, 260, 260],
    [260, 0, 0, 260]
  ];
  for (const [x1, y1, x2, y2] of lines) {
    const l = document.createElementNS(ns, 'line');
    l.setAttribute('x1', String(x1));
    l.setAttribute('y1', String(y1));
    l.setAttribute('x2', String(x2));
    l.setAttribute('y2', String(y2));
    l.setAttribute('class', 'writing-guide-line');
    svg.appendChild(l);
  }
  return svg;
}

export function readCssColorVar(varName, fallback) {
  if (typeof getComputedStyle === 'undefined') return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return val || fallback;
}
