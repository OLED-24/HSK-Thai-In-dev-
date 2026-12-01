/**
 * Lightweight synchronous pub/sub event bus.
 * Keeps core modules decoupled without global DOM coupling.
 */

export function createEventBus() {
  /** @type {Map<string, Set<(payload: any) => void>>} */
  const listeners = new Map();

  function on(event, handler) {
    if (typeof event !== 'string' || !event) {
      throw new TypeError('Event name must be a non-empty string');
    }
    if (typeof handler !== 'function') {
      throw new TypeError('Event handler must be a function');
    }
    let set = listeners.get(event);
    if (!set) {
      set = new Set();
      listeners.set(event, set);
    }
    set.add(handler);
    return () => off(event, handler);
  }

  function off(event, handler) {
    const set = listeners.get(event);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) {
      listeners.delete(event);
    }
  }

  function once(event, handler) {
    if (typeof handler !== 'function') {
      throw new TypeError('Event handler must be a function');
    }
    const unsubscribe = on(event, (payload) => {
      unsubscribe();
      handler(payload);
    });
    return unsubscribe;
  }

  function emit(event, payload) {
    const set = listeners.get(event);
    if (!set) return;
    // Snapshot listeners so unsubscribing inside a handler is safe.
    for (const handler of [...set]) {
      handler(payload);
    }
  }

  function clear(event) {
    if (typeof event === 'string') {
      listeners.delete(event);
    } else {
      listeners.clear();
    }
  }

  return { on, off, once, emit, clear };
}

export const events = createEventBus();
