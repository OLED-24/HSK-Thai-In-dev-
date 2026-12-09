/**
 * Reusable accessible modal dialog component.
 * Exports showDialog({ title, body, accept, decline, tone }) -> Promise<boolean>.
 * Features: role="dialog", aria-modal, aria-labelledby, focus trap, Esc/backdrop decline,
 * focus restoration to trigger, SFX 'nav' on open, and reduced-motion support.
 */

import { prefersReducedMotion } from '../motion.js';

let dialogCounter = 0;
let defaultSfxController = null;

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function setDialogSfxController(sfxController) {
  defaultSfxController = sfxController || null;
}

function getFocusableElements(container) {
  if (typeof container.querySelectorAll === 'function') {
    return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR));
  }
  const list = [];
  function walk(node) {
    if (!node) return;
    const tag = String(node.tagName || '').toLowerCase();
    if ((tag === 'button' || tag === 'a' || tag === 'input') && !node.disabled) {
      list.push(node);
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) walk(child);
    }
  }
  walk(container);
  return list;
}

/**
 * Displays a modal dialog and resolves to true (accept) or false (decline / Esc / backdrop).
 * @param {object} options
 * @param {string} options.title
 * @param {string | string[] | Node} [options.body]
 * @param {string} [options.accept]
 * @param {string} [options.decline]
 * @param {'default' | 'danger'} [options.tone]
 * @param {{ isEnabled?: () => boolean, play?: (kind: string) => boolean } | null} [options.sfx]
 * @param {Document} [options.doc]
 * @param {boolean} [options.immediateClose]
 * @returns {Promise<boolean>}
 */
export function showDialog({
  title,
  body = '',
  accept = 'ตกลง',
  decline = 'ยกเลิก',
  tone = 'default',
  sfx = defaultSfxController,
  doc = typeof document !== 'undefined' ? document : null,
  immediateClose = false
} = {}) {
  if (!doc || !doc.body) {
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    dialogCounter += 1;
    const titleId = `hf-dialog-title-${dialogCounter}`;
    const triggerEl = doc.activeElement || null;

    const backdrop = doc.createElement('div');
    backdrop.className = 'hf-dialog-backdrop';
    backdrop.dataset.testid = 'hf-dialog-backdrop';

    const card = doc.createElement('div');
    card.className = 'hf-dialog-card';
    card.dataset.testid = 'hf-dialog-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', titleId);
    card.setAttribute('tabindex', '-1');

    const titleEl = doc.createElement('h2');
    titleEl.id = titleId;
    titleEl.className = 'hf-dialog-title';
    titleEl.textContent = String(title || '');

    const bodyEl = doc.createElement('div');
    bodyEl.className = 'hf-dialog-body';
    if (Array.isArray(body)) {
      const ul = doc.createElement('ul');
      ul.className = 'hf-dialog-bullets';
      for (const item of body) {
        const li = doc.createElement('li');
        li.textContent = String(item);
        ul.appendChild(li);
      }
      bodyEl.appendChild(ul);
    } else if (body && typeof body === 'object' && 'tagName' in body) {
      bodyEl.appendChild(body);
    } else if (body) {
      const p = doc.createElement('p');
      p.textContent = String(body);
      bodyEl.appendChild(p);
    }

    const actions = doc.createElement('div');
    actions.className = 'hf-dialog-actions';

    const declineBtn = doc.createElement('button');
    declineBtn.type = 'button';
    declineBtn.className = 'hf-dialog-btn hf-dialog-btn--decline';
    declineBtn.dataset.testid = 'hf-dialog-decline';
    declineBtn.textContent = String(decline);

    const acceptBtn = doc.createElement('button');
    acceptBtn.type = 'button';
    acceptBtn.className = `hf-dialog-btn ${tone === 'danger' ? 'hf-dialog-btn--danger' : 'hf-dialog-btn--accept'}`;
    acceptBtn.dataset.testid = 'hf-dialog-accept';
    acceptBtn.textContent = String(accept);

    actions.append(declineBtn, acceptBtn);
    card.append(titleEl, bodyEl, actions);
    backdrop.appendChild(card);
    doc.body.appendChild(backdrop);

    if (sfx && typeof sfx.play === 'function') {
      if (typeof sfx.isEnabled !== 'function' || sfx.isEnabled()) {
        sfx.play('nav');
      }
    }

    // Trigger CSS enter transition
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => backdrop.classList.add('is-open'));
    } else {
      backdrop.classList.add('is-open');
    }

    let closed = false;

    function finishClose(result) {
      if (closed) return;
      closed = true;
      if (typeof doc.removeEventListener === 'function') {
        doc.removeEventListener('keydown', onKeyDown, true);
      }
      backdrop.classList.remove('is-open');
      backdrop.classList.add('is-closing');

      const teardown = () => {
        if (typeof backdrop.remove === 'function') {
          backdrop.remove();
        } else if (backdrop.parentNode && typeof backdrop.parentNode.removeChild === 'function') {
          backdrop.parentNode.removeChild(backdrop);
        }
        if (triggerEl && typeof triggerEl.focus === 'function') {
          triggerEl.focus();
        }
        resolve(result);
      };

      const delay = immediateClose ? 0 : prefersReducedMotion() ? 100 : 150;
      if (delay === 0 || typeof setTimeout !== 'function') {
        teardown();
      } else {
        setTimeout(teardown, delay);
      }
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        if (typeof event.preventDefault === 'function') event.preventDefault();
        if (typeof event.stopPropagation === 'function') event.stopPropagation();
        finishClose(false);
        return;
      }

      if (event.key === 'Tab') {
        const focusables = getFocusableElements(card);
        if (focusables.length === 0) {
          if (typeof event.preventDefault === 'function') event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = doc.activeElement;

        if (event.shiftKey) {
          if (active === first || !focusables.includes(active)) {
            if (typeof event.preventDefault === 'function') event.preventDefault();
            if (typeof last.focus === 'function') last.focus();
          }
        } else if (active === last || !focusables.includes(active)) {
          if (typeof event.preventDefault === 'function') event.preventDefault();
          if (typeof first.focus === 'function') first.focus();
        }
      }
    }

    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) {
        finishClose(false);
      }
    });
    declineBtn.addEventListener('click', () => finishClose(false));
    acceptBtn.addEventListener('click', () => finishClose(true));

    if (typeof doc.addEventListener === 'function') {
      doc.addEventListener('keydown', onKeyDown, true);
    }

    const focusables = getFocusableElements(card);
    const initialFocus = focusables[0] || card;
    if (typeof initialFocus.focus === 'function') {
      initialFocus.focus();
    }
  });
}
