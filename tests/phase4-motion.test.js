import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

import { renderPitchOverlayCard } from '../src/ui/components/pitch-overlay.js';

const ROOT = path.resolve(import.meta.dirname, '..');

test('phase4 CSS motion hygiene: Phase 4 animations use transform/opacity only and disable spatial motion under reduced-motion', async () => {
  const files = [
    'src/ui/dialog.css',
    'src/ui/coach.css',
    'src/ui/lesson.css',
    'src/ui/home.css',
    'src/ui/study.css'
  ];

  const layoutPropRe = /\b(width|height|top|left|right|bottom|margin|padding)\s*:/;
  const phase4Keyframes = [
    'rec-mic-pulse',
    'pitch-mask-reveal',
    'list-item-enter',
    'combo-pop',
    'progress-pop',
    'answer-correct-bounce',
    'answer-wrong-shake',
    'home-node-enter',
    'home-node-unlock',
    'home-continue-pulse'
  ];

  let combinedCss = '';
  for (const rel of files) {
    const css = await fs.readFile(path.join(ROOT, rel), 'utf8');
    combinedCss += `\n/* ${rel} */\n${css}`;
    assert.ok(css.includes('prefers-reduced-motion: reduce'), `${rel} must respect prefers-reduced-motion`);
    assert.ok(css.includes('data-reduced-motion="true"'), `${rel} must respect data-reduced-motion`);
  }

  for (const name of phase4Keyframes) {
    const match = combinedCss.match(new RegExp(`@keyframes\\s+${name}\\s*\\{([\\s\\S]*?)\\n\\}`));
    assert.ok(match, `Missing @keyframes ${name}`);
    assert.equal(layoutPropRe.test(match[1]), false, `@keyframes ${name} must not animate layout properties`);
  }

  // Verify stagger delay <= 40ms
  const staggerMatches = [...combinedCss.matchAll(/calc\(var\(--stagger-idx,\s*0\)\s*\*\s*(\d+)ms\)/g)];
  assert.ok(staggerMatches.length >= 2, 'Expected stagger rules for map nodes and recordings');
  for (const m of staggerMatches) {
    assert.ok(Number(m[1]) <= 40, `Stagger step ${m[1]}ms exceeds 40ms cap`);
  }
});

test('phase4 pitch reveal mask: renders scaleX mask on scored assessment and omits on unavailable', () => {
  const prevDoc = globalThis.document;
  const fakeEl = (tag) => ({
    tagName: tag.toUpperCase(),
    className: '',
    textContent: '',
    dataset: {},
    style: {},
    children: [],
    setAttribute() {},
    appendChild(c) { this.children.push(c); return c; },
    append(...cs) { this.children.push(...cs); },
    find(pred) {
      if (pred(this)) return this;
      for (const c of this.children) {
        if (c?.find) {
          const hit = c.find(pred);
          if (hit) return hit;
        }
      }
      return null;
    }
  });
  globalThis.document = { createElement: fakeEl, createElementNS: (_ns, t) => fakeEl(t) };

  try {
    const scoredCard = renderPitchOverlayCard({
      mode: 'local-pitch',
      overallScore: 88,
      syllables: [
        {
          char: '你',
          syllable: 'nǐ',
          tone: 3,
          colorToken: 'var(--tone-3)',
          bgToken: 'var(--tone-3-bg)',
          score: 88,
          feedbackThai: 'ดีมาก',
          refCurve: [0.35, 0.22, 0.14, 0.28, 0.55],
          learnerCurve: [0.36, 0.24, 0.16, 0.30, 0.52]
        }
      ]
    });
    assert.ok(scoredCard.find((n) => n.dataset?.testid === 'pitch-reveal-mask'));

    const unavailCard = renderPitchOverlayCard({
      mode: 'unavailable',
      overallScore: null,
      messageThai: 'ฟังไม่ชัด ลองอัดใหม่',
      syllables: []
    });
    assert.equal(unavailCard.find((n) => n.dataset?.testid === 'pitch-reveal-mask'), null);
    assert.ok(unavailCard.find((n) => n.dataset?.testid === 'pitch-unavailable-msg'));
  } finally {
    globalThis.document = prevDoc;
  }
});
