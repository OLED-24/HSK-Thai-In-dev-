/**
 * Self-drawing SVG tone contour cards for the 4 Mandarin tones.
 * Uses clipPath <rect> with CSS transform: scaleX(0 -> 1) so contours draw smoothly
 * using strictly transform & opacity (zero stroke-dashoffset or layout thrash).
 */

import { TONE_META } from '../../core/tones.js';

export const TONE_CONTOUR_SPECS = Object.freeze([
  {
    tone: 1,
    pitchCode: '55',
    sampleHanzi: '妈',
    samplePinyin: 'mā',
    descThai: 'สูงคงที่',
    svgPath: 'M 14 18 L 106 18'
  },
  {
    tone: 2,
    pitchCode: '35',
    sampleHanzi: '茶',
    samplePinyin: 'chá',
    descThai: 'พุ่งขึ้น',
    svgPath: 'M 14 44 Q 60 34 106 16'
  },
  {
    tone: 3,
    pitchCode: '214',
    sampleHanzi: '好',
    samplePinyin: 'hǎo',
    descThai: 'ต่ำลง-ช้อนขึ้น',
    svgPath: 'M 14 50 Q 48 72 68 62 T 106 28'
  },
  {
    tone: 4,
    pitchCode: '51',
    sampleHanzi: '爱',
    samplePinyin: 'ài',
    descThai: 'ทิ้งดิ่งลง',
    svgPath: 'M 14 16 L 106 68'
  }
]);

let clipIdSeed = 0;

export function createToneContoursGrid({ accuracy = {}, onPlaySample }) {
  const grid = document.createElement('div');
  grid.className = 'tone-contour-grid';
  grid.dataset.testid = 'tone-contour-grid';

  for (const spec of TONE_CONTOUR_SPECS) {
    const meta = TONE_META[spec.tone];
    clipIdSeed += 1;
    const clipId = `tone-clip-${spec.tone}-${clipIdSeed}`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tone-contour-card';
    btn.dataset.tone = String(spec.tone);
    btn.setAttribute(
      'aria-label',
      `${meta.labelThai} ${meta.markSymbol} (${spec.descThai}) ตัวอย่างคำว่า ${spec.sampleHanzi} ${spec.samplePinyin} แตะเพื่อฟังและวาดเส้นเสียง`
    );

    const header = document.createElement('div');
    header.className = 'contour-card-head';

    const title = document.createElement('span');
    title.className = 'contour-tone-title';
    title.style.color = meta.colorToken;
    title.textContent = `${meta.labelThai} ${meta.markSymbol}`;

    const accBadge = document.createElement('span');
    accBadge.className = 'contour-acc-badge';
    const pct = accuracy[spec.tone];
    accBadge.textContent = pct === null || pct === undefined ? 'เริ่มฝึก' : `แม่น ${pct}%`;
    header.append(title, accBadge);

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 120 82');
    svg.setAttribute('class', 'contour-svg');
    svg.setAttribute('aria-hidden', 'true');

    const defs = document.createElementNS(ns, 'defs');
    const clipPath = document.createElementNS(ns, 'clipPath');
    clipPath.setAttribute('id', clipId);
    const clipRect = document.createElementNS(ns, 'rect');
    clipRect.setAttribute('x', '0');
    clipRect.setAttribute('y', '0');
    clipRect.setAttribute('width', '120');
    clipRect.setAttribute('height', '82');
    clipRect.setAttribute('class', 'contour-clip-rect is-drawing');
    clipPath.appendChild(clipRect);
    defs.appendChild(clipPath);
    svg.appendChild(defs);

    // Subtle 3-line pitch staff (high / mid / low)
    for (const y of [18, 43, 68]) {
      const guide = document.createElementNS(ns, 'line');
      guide.setAttribute('x1', '10');
      guide.setAttribute('x2', '110');
      guide.setAttribute('y1', String(y));
      guide.setAttribute('y2', String(y));
      guide.setAttribute('class', 'contour-guide-line');
      svg.appendChild(guide);
    }

    const curve = document.createElementNS(ns, 'path');
    curve.setAttribute('d', spec.svgPath);
    curve.setAttribute('clip-path', `url(#${clipId})`);
    curve.setAttribute('class', 'contour-curve');
    curve.style.stroke = meta.colorToken;
    svg.appendChild(curve);

    const footer = document.createElement('div');
    footer.className = 'contour-card-foot';
    footer.textContent = `${spec.sampleHanzi} ${spec.samplePinyin} · ${spec.descThai}`;

    btn.append(header, svg, footer);

    btn.addEventListener('click', () => {
      clipRect.classList.remove('is-drawing');
      // Retrigger GPU transform animation cleanly
      requestAnimationFrame(() => {
        clipRect.classList.add('is-drawing');
      });
      if (typeof onPlaySample === 'function') {
        onPlaySample(spec.sampleHanzi, `sample-tone-${spec.tone}`);
      }
    });

    grid.appendChild(btn);
  }

  return grid;
}
