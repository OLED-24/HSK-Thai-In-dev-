/**
 * Application bootstrap for Phase 0 Foundation.
 * Wires storage, theme persistence, motion tokens, top bar, router, and bottom nav.
 */

import { events } from './core/events.js';
import { storage } from './core/storage.js';
import { createRouter } from './core/router.js';
import { createThemeController } from './core/theme.js';
import { createSfxController } from './core/sfx.js';
import { countDueCards } from './core/deck.js';
import { createProgressionService } from './core/progression.js';
import { initMotion } from './ui/motion.js';
import { createTopBar } from './ui/components/top-bar.js';
import { createBottomNav } from './ui/components/bottom-nav.js';
import { setDialogSfxController } from './ui/components/dialog.js';
import { mountSplashOverlay } from './ui/components/hanflow-brand.js';
import { buildRouteTable } from './screens/routes.js';
import {
  registerAppServiceWorker,
  createNetworkMonitor
} from './core/offline.js';

export async function bootApp(mountRoot = document.getElementById('app')) {
  if (!mountRoot) {
    throw new Error('Missing #app mount root');
  }

  const motion = initMotion();
  const themeController = createThemeController({
    storage,
    eventBus: events
  });
  const sfxController = createSfxController({
    storage,
    eventBus: events
  });
  const progression = createProgressionService({ storage });
  const [, , initialProgress] = await Promise.all([
    themeController.init(),
    sfxController.init(),
    progression.getState()
  ]);
  const detachSfx = sfxController.attachGlobalListeners(document);
  setDialogSfxController(sfxController);

  let onboardingLocked = !initialProgress.onboarding?.completed;

  const shell = document.createElement('div');
  shell.className = 'app-shell';

  const topBar = createTopBar({
    themeController,
    eventBus: events,
    storage
  });

  const networkMonitor = createNetworkMonitor({ eventBus: events });
  const offlineBanner = document.createElement('div');
  offlineBanner.className = 'offline-banner';
  offlineBanner.dataset.testid = 'global-offline-banner';
  offlineBanner.setAttribute('role', 'status');
  offlineBanner.textContent = 'โหมดออฟไลน์ · เรียนต่อได้ตามปกติ ความคืบหน้าถูกเก็บไว้ในเครื่องแล้ว';
  offlineBanner.hidden = networkMonitor.isOnline();

  events.on('network:change', ({ online }) => {
    offlineBanner.hidden = online;
  });

  const outlet = document.createElement('main');
  outlet.className = 'screen-outlet';
  outlet.id = 'main-content';

  const bottomNav = createBottomNav({
    eventBus: events
  });

  const refreshDueBadge = () => {
    countDueCards(storage)
      .then((count) => bottomNav.setDueCount(count))
      .catch(() => {});
  };
  events.on('deck:updated', refreshDueBadge);
  events.on('curriculum:levelChange', refreshDueBadge);
  events.on('route:change', refreshDueBadge);
  refreshDueBadge();

  function applyOnboardingLock(locked) {
    onboardingLocked = Boolean(locked);
    shell.classList.toggle('is-onboarding-locked', onboardingLocked);
    shell.dataset.onboardingLocked = String(onboardingLocked);
    bottomNav.element.hidden = onboardingLocked;
    bottomNav.element.setAttribute('aria-hidden', String(onboardingLocked));
    if (typeof topBar.setNavigationLocked === 'function') {
      topBar.setNavigationLocked(onboardingLocked);
    }
  }

  events.on('onboarding:lock', ({ locked }) => {
    applyOnboardingLock(locked);
  });
  events.on('onboarding:complete', () => {
    applyOnboardingLock(false);
  });

  applyOnboardingLock(onboardingLocked);

  shell.append(topBar, offlineBanner, outlet, bottomNav.element);
  mountRoot.replaceChildren(shell);

  mountSplashOverlay({ storage });

  registerAppServiceWorker(navigator, {
    onUpdateAvailable(applyUpdate) {
      if (shell.querySelector('.sw-update-toast')) return;
      const toast = document.createElement('div');
      toast.className = 'sw-update-toast';
      toast.dataset.testid = 'sw-update-toast';
      toast.setAttribute('role', 'status');

      const msg = document.createElement('span');
      msg.textContent = 'มีเวอร์ชันใหม่พร้อมใช้งาน';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sw-update-btn';
      btn.dataset.testid = 'sw-update-btn';
      btn.textContent = 'อัปเดตเลย';
      let updating = false;
      btn.addEventListener('click', () => {
        if (updating) return;
        updating = true;
        btn.disabled = true;
        btn.textContent = 'กำลังอัปเดต...';

        let reloaded = false;
        const doReload = () => {
          if (reloaded) return;
          reloaded = true;
          toast.remove();
          window.location.reload();
        };

        try {
          applyUpdate();
        } catch {
          // Fall through to reload fallback
        }

        if (navigator.serviceWorker && typeof navigator.serviceWorker.addEventListener === 'function') {
          navigator.serviceWorker.addEventListener('controllerchange', doReload, { once: true });
          setTimeout(doReload, 600);
        } else {
          doReload();
        }
      });

      toast.append(msg, btn);
      shell.appendChild(toast);
    }
  });

  const router = createRouter({
    routes: buildRouteTable({ themeController, sfxController }),
    outlet,
    defaultPath: '/home',
    eventBus: events,
    guard: (requestedPath) => (onboardingLocked && requestedPath !== '/home' ? '/home' : null)
  });

  router.start();

  return {
    router,
    themeController,
    sfxController,
    motion,
    events,
    storage,
    detachSfx
  };
}

if (typeof document !== 'undefined') {
  bootApp().catch((err) => {
    console.error('Failed to boot HSK Thai app:', err);
  });
}
