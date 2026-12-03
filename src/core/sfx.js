/**
 * Synthesized Web Audio UI sound effects controller.
 * Produces crisp, subtle tactile click/nav/success/celebration sounds with zero network assets
 * and persists the user's on/off preference in storage.
 */

export const SFX_STORAGE_KEY = 'settings.clickSounds';
export const DEFAULT_SFX_ENABLED = true;

const INTERACTIVE_SELECTOR =
  'button, a[href], [role="button"], summary, input[type="checkbox"], input[type="radio"]';

/**
 * @param {object} options
 * @param {{ get: Function, set: Function }} options.storage
 * @param {{ emit: Function }} [options.eventBus]
 * @param {() => AudioContext | null} [options.createAudioContext]
 */
export function createSfxController({
  storage,
  eventBus = null,
  createAudioContext = null
}) {
  if (!storage) {
    throw new TypeError('SFX controller requires a storage instance');
  }

  let enabled = DEFAULT_SFX_ENABLED;
  let audioCtx = null;

  function getAudioContext() {
    if (audioCtx) return audioCtx;
    if (typeof createAudioContext === 'function') {
      audioCtx = createAudioContext();
      return audioCtx;
    }
    if (typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
    } catch {
      audioCtx = null;
    }
    return audioCtx;
  }

  function scheduleTone(ctx, { freqStart, freqEnd, duration, gainPeak, type = 'sine', delay = 0 }) {
    const now = (ctx.currentTime || 0) + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== undefined && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function play(kind = 'click') {
    if (!enabled) return false;
    const ctx = getAudioContext();
    if (!ctx) return false;

    try {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(() => {});
      }

      if (kind === 'nav') {
        scheduleTone(ctx, {
          freqStart: 500,
          freqEnd: 660,
          duration: 0.032,
          gainPeak: 0.045,
          type: 'sine'
        });
      } else if (kind === 'success') {
        scheduleTone(ctx, { freqStart: 523.25, freqEnd: 523.25, duration: 0.08, gainPeak: 0.06, type: 'triangle', delay: 0 });
        scheduleTone(ctx, { freqStart: 659.25, freqEnd: 659.25, duration: 0.09, gainPeak: 0.06, type: 'triangle', delay: 0.055 });
        scheduleTone(ctx, { freqStart: 783.99, freqEnd: 783.99, duration: 0.14, gainPeak: 0.065, type: 'sine', delay: 0.11 });
      } else if (kind === 'wrong') {
        scheduleTone(ctx, {
          freqStart: 240,
          freqEnd: 175,
          duration: 0.11,
          gainPeak: 0.055,
          type: 'triangle'
        });
      } else if (kind === 'celebrate') {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          scheduleTone(ctx, {
            freqStart: freq,
            freqEnd: freq,
            duration: i === notes.length - 1 ? 0.24 : 0.1,
            gainPeak: 0.065,
            type: 'triangle',
            delay: i * 0.065
          });
        });
      } else {
        // Default crisp tactile click
        scheduleTone(ctx, {
          freqStart: 640,
          freqEnd: 410,
          duration: 0.036,
          gainPeak: 0.055,
          type: 'triangle'
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  async function init() {
    const saved = await storage.get(SFX_STORAGE_KEY, DEFAULT_SFX_ENABLED);
    enabled = typeof saved === 'boolean' ? saved : DEFAULT_SFX_ENABLED;
    if (eventBus) {
      eventBus.emit('sfx:change', { enabled });
    }
    return enabled;
  }

  async function setEnabled(nextValue) {
    enabled = Boolean(nextValue);
    await storage.set(SFX_STORAGE_KEY, enabled);
    if (eventBus) {
      eventBus.emit('sfx:change', { enabled });
    }
    if (enabled) {
      play('click');
    }
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  function attachGlobalListeners(target = typeof document !== 'undefined' ? document : null) {
    if (!target || typeof target.addEventListener !== 'function') {
      return () => {};
    }

    const handleClick = (event) => {
      if (!enabled) return;
      const el = event.target && typeof event.target.closest === 'function'
        ? event.target.closest(INTERACTIVE_SELECTOR)
        : null;
      if (!el) return;
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      if (el.dataset && el.dataset.sfx === 'none') return;

      const kind =
        (el.dataset && el.dataset.sfx) ||
        (el.classList && el.classList.contains('bottom-nav-link') ? 'nav' : 'click');
      play(kind);
    };

    target.addEventListener('click', handleClick, { capture: true });
    return () => target.removeEventListener('click', handleClick, { capture: true });
  }

  return {
    init,
    setEnabled,
    isEnabled,
    play,
    attachGlobalListeners
  };
}
