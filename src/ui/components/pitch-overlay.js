/**
 * Phase 12 Pitch Curve Overlay SVG & Syllable-Level Tone Score Breakdown.
 * Overlays the learner's pitch curve (solid) onto the reference Mandarin tone contour (dashed).
 */

function pointsToSvgPath(points, xStart, width, height) {
  const padY = 12;
  const usableH = height - padY * 2;
  const stepX = points.length > 1 ? width / (points.length - 1) : 0;

  return points
    .map((v, i) => {
      const x = xStart + i * stepX;
      const y = padY + (1 - v) * usableH;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

export function renderPitchOverlayCard(assessment) {
  const wrap = document.createElement('div');
  wrap.className = 'pitch-overlay-card';
  wrap.dataset.testid = 'pitch-overlay-card';

  if (!assessment || assessment.mode === 'unavailable') {
    const msg = document.createElement('p');
    msg.className = 'pitch-unavailable-msg';
    msg.dataset.testid = 'pitch-unavailable-msg';
    msg.setAttribute('role', 'status');
    msg.textContent = assessment?.messageThai || 'ฟังไม่ชัด ลองอัดใหม่';
    wrap.appendChild(msg);
    return wrap;
  }

  const header = document.createElement('div');
  header.className = 'pitch-header';

  const scoreBadge = document.createElement('div');
  scoreBadge.className = 'pitch-overall-score';
  scoreBadge.textContent = `คะแนนโทนเสียงรวม ${assessment.overallScore}/100`;

  const legend = document.createElement('div');
  legend.className = 'pitch-legend';
  const legendRef = document.createElement('span');
  legendRef.className = 'legend-ref';
  legendRef.textContent = '--- โทนต้นแบบ';
  const legendUser = document.createElement('span');
  legendUser.className = 'legend-user';
  legendUser.textContent = '━━ เสียงของคุณ';
  legend.append(legendRef, legendUser);

  header.append(scoreBadge, legend);

  const count = Math.max(1, assessment.syllables.length);
  const segWidth = 76;
  const gap = 14;
  const totalW = count * segWidth + (count - 1) * gap + 16;
  const svgH = 110;

  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${totalW} ${svgH}`);
  svg.setAttribute('class', 'pitch-svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'กราฟเปรียบเทียบเส้นระดับเสียงของผู้เรียนกับโทนเสียงต้นแบบ');

  // Subtle horizontal reference grid lines
  for (const frac of [0.2, 0.5, 0.8]) {
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', '0');
    line.setAttribute('x2', String(totalW));
    line.setAttribute('y1', String(Math.round(svgH * frac)));
    line.setAttribute('y2', String(Math.round(svgH * frac)));
    line.setAttribute('class', 'pitch-grid-line');
    svg.appendChild(line);
  }

  assessment.syllables.forEach((syl, idx) => {
    const xStart = 8 + idx * (segWidth + gap);

    const refPath = document.createElementNS(ns, 'path');
    refPath.setAttribute('d', pointsToSvgPath(syl.refCurve, xStart, segWidth, svgH));
    refPath.setAttribute('class', 'pitch-curve-ref');
    svg.appendChild(refPath);

    if (Array.isArray(syl.learnerCurve) && syl.learnerCurve.length > 0) {
      const userPath = document.createElementNS(ns, 'path');
      userPath.setAttribute('d', pointsToSvgPath(syl.learnerCurve, xStart, segWidth, svgH));
      userPath.setAttribute('class', 'pitch-curve-user');
      userPath.style.stroke = syl.colorToken;
      svg.appendChild(userPath);
    }
  });

  // Per-syllable score chips
  const sylGrid = document.createElement('div');
  sylGrid.className = 'syllable-score-grid';
  sylGrid.dataset.testid = 'syllable-score-grid';

  for (const syl of assessment.syllables) {
    const chip = document.createElement('div');
    chip.className = 'syllable-score-chip';
    chip.dataset.tone = String(syl.tone);

    const hanzi = document.createElement('span');
    hanzi.className = 'syllable-char';
    hanzi.lang = 'zh-CN';
    hanzi.textContent = syl.char;

    const py = document.createElement('span');
    py.className = 'syllable-pinyin';
    py.style.color = syl.colorToken;
    py.style.backgroundColor = syl.bgToken;
    py.textContent = syl.tone === 5 ? `·${syl.syllable}` : syl.syllable;

    const sc = document.createElement('span');
    sc.className = 'syllable-num';
    sc.textContent = `${syl.score}%`;

    const tip = document.createElement('span');
    tip.className = 'syllable-tip';
    tip.textContent = syl.feedbackThai;

    chip.append(hanzi, py, sc, tip);
    sylGrid.appendChild(chip);
  }

  const svgWrap = document.createElement('div');
  svgWrap.className = 'pitch-svg-wrap';
  const revealMask = document.createElement('div');
  revealMask.className = 'pitch-reveal-mask';
  revealMask.dataset.testid = 'pitch-reveal-mask';
  revealMask.setAttribute('aria-hidden', 'true');
  svgWrap.append(svg, revealMask);

  wrap.append(header, svgWrap, sylGrid);
  return wrap;
}
