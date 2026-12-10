/**
 * Phase 9 Service Worker registration, update notification, and live online/offline monitor.
 */

export async function registerAppServiceWorker(
  nav = typeof navigator !== 'undefined' ? navigator : null,
  { onUpdateAvailable = null } = {}
) {
  if (!nav || !('serviceWorker' in nav)) {
    return { supported: false, registered: false };
  }
  try {
    const reg = await nav.serviceWorker.register('./sw.js', { scope: './' });

    const notifyIfWaiting = (worker) => {
      if (worker && typeof onUpdateAvailable === 'function') {
        onUpdateAvailable(() => {
          const target = reg.waiting || worker;
          if (target && typeof target.postMessage === 'function') {
            target.postMessage({ type: 'SKIP_WAITING' });
          }
        });
      }
    };

    if (reg.waiting && nav.serviceWorker.controller) {
      notifyIfWaiting(reg.waiting);
    }

    if (typeof reg.addEventListener === 'function') {
      reg.addEventListener('updatefound', () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => {
          if (installing.state === 'installed' && nav.serviceWorker.controller) {
            notifyIfWaiting(installing);
          }
        });
      });
    }

    return { supported: true, registered: true, scope: reg.scope };
  } catch (err) {
    return { supported: true, registered: false, error: err.message };
  }
}

export function createNetworkMonitor({
  win = typeof window !== 'undefined' ? window : null,
  nav = typeof navigator !== 'undefined' ? navigator : null,
  eventBus = null
} = {}) {
  function isOnline() {
    return nav ? nav.onLine !== false : true;
  }

  const handleOnline = () => {
    if (eventBus) eventBus.emit('network:change', { online: true });
  };
  const handleOffline = () => {
    if (eventBus) eventBus.emit('network:change', { online: false });
  };

  if (win && typeof win.addEventListener === 'function') {
    win.addEventListener('online', handleOnline);
    win.addEventListener('offline', handleOffline);
  }

  return {
    isOnline,
    destroy() {
      if (win && typeof win.removeEventListener === 'function') {
        win.removeEventListener('online', handleOnline);
        win.removeEventListener('offline', handleOffline);
      }
    }
  };
}
