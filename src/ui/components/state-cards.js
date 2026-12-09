/**
 * Shared accessible Loading (HanFlow Enso Loader), Empty, Error (78% seal Enso),
 * and Mi-zi-ge SVG helper components.
 */

import { createEnsoLoader } from './hanflow-brand.js';

export function createLoadingCard(messageThai = 'กำลังโหลดข้อมูล รอแป๊บเดียว...', onRetry = null) {
  const card = document.createElement('div');
  card.className = 'shell-card shell-card--centered';
  card.setAttribute('aria-busy', 'true');
  const enso = createEnsoLoader({
    label: messageThai,
    state: 'loading',
    onRetry,
    delayMs: 300,
    slowThresholdMs: 10000
  });
  card.appendChild(enso);
  card._destroyEnso = enso._destroyEnso;
  return card;
}

export function createSkeletonCard({ rows = 3, label = 'กำลังโหลดข้อมูล...' } = {}) {
  const card = document.createElement('div');
  card.className = 'shell-card skeleton-card';
  card.setAttribute('aria-busy', 'true');
  card.setAttribute('aria-label', label);

  const titleBar = document.createElement('div');
  titleBar.className = 'skeleton-line skeleton-line--title';
  card.appendChild(titleBar);

  for (let i = 0; i < rows; i += 1) {
    const line = document.createElement('div');
    line.className = `skeleton-line${i === rows - 1 ? ' skeleton-line--short' : ''}`;
    card.appendChild(line);
  }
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
  card.className = 'shell-card shell-card--centered';
  const enso = createEnsoLoader({
    state: 'error',
    errorMessage: messageThai,
    onRetry,
    delayMs: 0,
    slowThresholdMs: 0
  });
  card.appendChild(enso);
  card._destroyEnso = enso._destroyEnso;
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
