/**
 * Web Speech API (zh-CN) player and light haptic feedback helper.
 * Rule: First tap plays normal speed; a consecutive second tap on the same item plays slower.
 */

export const NORMAL_SPEECH_RATE = 0.95;
export const SLOW_SPEECH_RATE = 0.6;

/**
 * @param {object} [options]
 * @param {SpeechSynthesis|null} [options.synth]
 * @param {(text: string) => SpeechSynthesisUtterance} [options.createUtterance]
 */
export function createSpeechPlayer(options = {}) {
  const synth =
    options.synth !== undefined
      ? options.synth
      : typeof globalThis !== 'undefined' && 'speechSynthesis' in globalThis
        ? globalThis.speechSynthesis
        : null;

  const makeUtterance =
    options.createUtterance ||
    ((text) =>
      typeof SpeechSynthesisUtterance !== 'undefined'
        ? new SpeechSynthesisUtterance(text)
        : null);

  let lastKey = null;
  let nextSlow = false;

  function pickChineseVoice() {
    if (!synth || typeof synth.getVoices !== 'function') return null;
    const voices = synth.getVoices() || [];
    return (
      voices.find((v) => v.lang && v.lang.toLowerCase() === 'zh-cn') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('zh')) ||
      null
    );
  }

  /**
   * Speaks Mandarin text; toggles between normal and slow rate on consecutive taps of the same key.
   * @param {string} text
   * @param {string} [key] - Optional identifier to distinguish word audio vs example audio
   */
  function speak(text, key = text) {
    if (typeof text !== 'string' || !text.trim()) {
      return { supported: Boolean(synth), isSlow: false, rate: NORMAL_SPEECH_RATE };
    }

    const isSameItem = lastKey === key;
    const isSlow = isSameItem ? nextSlow : false;
    const rate = isSlow ? SLOW_SPEECH_RATE : NORMAL_SPEECH_RATE;

    lastKey = key;
    nextSlow = !isSlow;

    if (!synth) {
      return { supported: false, isSlow, rate };
    }

    try {
      if (typeof synth.cancel === 'function') {
        synth.cancel();
      }
      const utterance = makeUtterance(text.trim());
      if (!utterance) {
        return { supported: false, isSlow, rate };
      }
      utterance.lang = 'zh-CN';
      utterance.rate = rate;
      const voice = pickChineseVoice();
      if (voice) {
        utterance.voice = voice;
      }
      synth.speak(utterance);
      return { supported: true, isSlow, rate };
    } catch {
      return { supported: false, isSlow, rate };
    }
  }

  function resetTapMemory() {
    lastKey = null;
    nextSlow = false;
  }

  return { speak, resetTapMemory };
}

let defaultPlayer = null;

/**
 * Convenience wrapper around a shared speech player for screens that only need one-tap TTS.
 * @param {string} text
 * @param {{ itemKey?: string }} [options]
 */
export function speakChinese(text, options = {}) {
  if (!defaultPlayer) {
    defaultPlayer = createSpeechPlayer();
  }
  return defaultPlayer.speak(text, options.itemKey || text);
}

/**
 * Triggers subtle haptic tap feedback where supported and allowed by motion settings.
 * @param {number} [durationMs]
 * @param {object} [options]
 * @param {Navigator} [options.nav]
 * @param {boolean} [options.reducedMotion]
 */
export function triggerHaptic(durationMs = 12, options = {}) {
  if (options.reducedMotion) return false;
  const nav =
    options.nav || (typeof navigator !== 'undefined' ? navigator : null);
  if (!nav || typeof nav.vibrate !== 'function') return false;
  try {
    return Boolean(nav.vibrate(durationMs));
  } catch {
    return false;
  }
}
