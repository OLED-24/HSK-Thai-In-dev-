/**
 * Application bootstrap for Phase 0 Foundation.
 * Wires storage, theme persistence, motion tokens, top bar, router, and bottom nav.
 */

import { events } from './core/events.js';
import { storage } from './core/storage.js';
import { createRouter } from './core/router.js';
import { createThemeController } from './core/theme.js';
import { initMotion } from './ui/motion.js';
import { createTopBar } from './ui/components/top-bar.js';
import { createBottomNav } from './ui/components/bottom-nav.js';
import { buildRouteTable } from './screens/routes.js';

export async function bootApp(mountRoot = document.getElementById('app')) {
  if (!mountRoot) {
    throw new Error('Missing #app mount root');
  }

  const motion = initMotion();
  const themeController = createThemeController({
    storage,
    eventBus: events
  });
  await themeController.init();

  const shell = document.createElement('div');
  shell.className = 'app-shell';

  const topBar = createTopBar({
    themeController,
    eventBus: events
  });

  const outlet = document.createElement('main');
  outlet.className = 'screen-outlet';
  outlet.id = 'main-content';

  const bottomNav = createBottomNav({
    eventBus: events
  });

  shell.append(topBar, outlet, bottomNav.element);
  mountRoot.replaceChildren(shell);

  const router = createRouter({
    routes: buildRouteTable(),
    outlet,
    defaultPath: '/home',
    eventBus: events
  });

  router.start();

  return {
    router,
    themeController,
    motion,
    events,
    storage
  };
}

if (typeof document !== 'undefined') {
  bootApp().catch((err) => {
    console.error('Failed to boot HSK Thai app:', err);
  });
}
