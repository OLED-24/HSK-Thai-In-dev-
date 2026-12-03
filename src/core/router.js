/**
 * Hash-based router with zero page reloads.
 * Normalizes hashes like "#/study", "#study", or "" into canonical "/study" paths.
 */

import { animateScreenEnter } from '../ui/motion.js';

export function parseHashQuery(rawHash) {
  if (typeof rawHash !== 'string') return new URLSearchParams();
  const qIndex = rawHash.indexOf('?');
  if (qIndex === -1) return new URLSearchParams();
  return new URLSearchParams(rawHash.slice(qIndex + 1));
}

export function normalizeHash(rawHash, defaultPath = '/home') {
  if (typeof rawHash !== 'string' || !rawHash.trim() || rawHash === '#' || rawHash === '#/') {
    return defaultPath;
  }
  let cleaned = rawHash.trim();
  if (cleaned.startsWith('#')) {
    cleaned = cleaned.slice(1);
  }
  const queryIndex = cleaned.indexOf('?');
  if (queryIndex !== -1) {
    cleaned = cleaned.slice(0, queryIndex);
  }
  if (!cleaned.startsWith('/')) {
    cleaned = `/${cleaned}`;
  }
  if (cleaned.length > 1 && cleaned.endsWith('/')) {
    cleaned = cleaned.slice(0, -1);
  }
  return cleaned || defaultPath;
}

/**
 * @param {object} options
 * @param {Record<string, { title: string, navGroup?: string, render: (ctx: { path: string }) => HTMLElement }>} options.routes
 * @param {HTMLElement} options.outlet
 * @param {string} [options.defaultPath]
 * @param {{ emit: (event: string, payload: any) => void }} [options.eventBus]
 * @param {Window} [options.win]
 */
export function createRouter(options) {
  const {
    routes,
    outlet,
    defaultPath = '/home',
    eventBus = null,
    win = typeof window !== 'undefined' ? window : null,
    guard = null
  } = options;

  if (!routes || typeof routes !== 'object') {
    throw new TypeError('Router requires a routes map');
  }
  if (!outlet) {
    throw new TypeError('Router requires a mount outlet element');
  }

  let currentPath = null;
  let currentRouteKey = null;
  let currentCleanup = null;

  function resolve(rawHash) {
    const requested = normalizeHash(rawHash, defaultPath);
    const query = parseHashQuery(rawHash);
    if (typeof guard === 'function') {
      const guardedPath = guard(requested, query);
      if (typeof guardedPath === 'string' && Object.prototype.hasOwnProperty.call(routes, guardedPath)) {
        return {
          path: guardedPath,
          query: new URLSearchParams(),
          route: routes[guardedPath],
          redirected: true
        };
      }
    }
    if (Object.prototype.hasOwnProperty.call(routes, requested)) {
      return { path: requested, query, route: routes[requested], redirected: false };
    }
    return { path: defaultPath, query: new URLSearchParams(), route: routes[defaultPath], redirected: true };
  }

  function renderCurrent() {
    const rawHash = win ? win.location.hash : `#${defaultPath}`;
    const { path, query, route, redirected } = resolve(rawHash);
    const queryStr = query.toString();
    const routeKey = queryStr ? `${path}?${queryStr}` : path;

    if (redirected && win) {
      const targetHash = `#${path}`;
      if (win.location.hash !== targetHash) {
        win.history.replaceState(null, '', targetHash);
      }
    }

    if (routeKey === currentRouteKey) return;

    if (typeof currentCleanup === 'function') {
      currentCleanup();
      currentCleanup = null;
    }

    currentPath = path;
    currentRouteKey = routeKey;
    outlet.replaceChildren();
    const result = route.render({ path, query });

    if (result && typeof result === 'object' && 'element' in result) {
      outlet.appendChild(result.element);
      animateScreenEnter(result.element);
      currentCleanup = typeof result.cleanup === 'function' ? result.cleanup : null;
    } else if (result) {
      outlet.appendChild(result);
      animateScreenEnter(result);
    }

    if (win && win.document && route.title) {
      win.document.title = `${route.title} · HSK ไทย`;
    }

    if (eventBus) {
      eventBus.emit('route:change', {
        path,
        navGroup: route.navGroup || path,
        title: route.title
      });
    }
  }

  function navigate(path) {
    const normalized = normalizeHash(path, defaultPath);
    if (win) {
      const nextHash = `#${normalized}`;
      if (win.location.hash === nextHash) {
        renderCurrent();
      } else {
        win.location.hash = nextHash;
      }
    }
  }

  function start() {
    if (win) {
      win.addEventListener('hashchange', renderCurrent);
      if (!win.location.hash) {
        win.history.replaceState(null, '', `#${defaultPath}`);
      }
    }
    renderCurrent();
  }

  function stop() {
    if (win) {
      win.removeEventListener('hashchange', renderCurrent);
    }
    if (typeof currentCleanup === 'function') {
      currentCleanup();
      currentCleanup = null;
    }
  }

  function getCurrentPath() {
    return currentPath;
  }

  return { start, stop, navigate, getCurrentPath, resolve };
}
