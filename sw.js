/**
 * Offline Service Worker for HanFlow (HSK 1–9).
 * - Auto-versioned cache prefix via SW_CACHE_VERSION (updated by scripts/bump-sw-version.js or release).
 * - Precaches app shell + HSK 1 starter pack; lazily caches HSK 2–9 vocab packs in DATA_CACHE.
 * - Caches webfonts (Google Fonts & self-hosted woff2) in FONT_CACHE so Thai & Chinese fonts work offline.
 * - Uses event.waitUntil() for background stale-while-revalidate refresh and notifies clients on update.
 */

const SW_CACHE_VERSION = '2026.12.09-v15';
const SHELL_CACHE = `hsk-thai-shell-${SW_CACHE_VERSION}`;
const AUDIO_CACHE = 'hsk-thai-audio-v1';
const DATA_CACHE = 'hsk-thai-data-v2';
const FONT_CACHE = 'hsk-thai-fonts-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512-maskable.png',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './vendor/hanzi-writer-3.7.2.min.js',
  './fonts/sora-1.woff2',
  './fonts/sora-2.woff2',
  './fonts/noto-sans-thai-1.woff2',
  './fonts/noto-sans-thai-2.woff2',
  './fonts/noto-sans-thai-3.woff2',
  './fonts/ma-shan-zheng-subset-1.woff2',
  './fonts/noto-sans-sc-subset-1-1.woff2',
  './fonts/noto-sans-sc-subset-2-1.woff2',
  './fonts/noto-sans-sc-subset-3-1.woff2',
  './fonts/noto-sans-sc-subset-4-1.woff2',
  './fonts/noto-sans-sc-subset-5-1.woff2',
  './fonts/noto-sans-sc-subset-6-1.woff2',
  './fonts/noto-sans-sc-subset-7-1.woff2',
  './fonts/noto-sans-sc-subset-8-1.woff2',
  './fonts/noto-sans-sc-subset-9-1.woff2',
  './fonts/noto-sans-sc-subset-10-1.woff2',
  './fonts/noto-sans-sc-subset-11-1.woff2',
  './data/hsk1.json',
  './data/lessons-hsk1-unit1.json',
  './data/lessons-hsk2.json',
  './data/lessons-hsk3.json',
  './data/lessons-hsk4.json',
  './data/lessons-hsk5.json',
  './data/lessons-hsk6.json',
  './data/lessons-hsk7-9.json',
  './data/hsk1-strokes.json',
  './data/reader-texts.json',
  './src/app.js',
  './src/core/analytics.js',
  './src/core/audio.js',
  './src/core/backup.js',
  './src/core/cloud-config.js',
  './src/core/cloud-sync.js',
  './src/core/coach.js',
  './src/core/content.js',
  './src/core/curriculum.js',
  './src/core/deck.js',
  './src/core/dictionary.js',
  './src/core/events.js',
  './src/core/fsrs-math.js',
  './src/core/idb-storage.js',
  './src/core/lesson-engine.js',
  './src/core/mock-exam.js',
  './src/core/offline.js',
  './src/core/placement.js',
  './src/core/pitch-extractor.js',
  './src/core/progression.js',
  './src/core/pronunciation.js',
  './src/core/reader.js',
  './src/core/review-log.js',
  './src/core/router.js',
  './src/core/scheduler.js',
  './src/core/sfx.js',
  './src/core/share-card.js',
  './src/core/social.js',
  './src/core/storage.js',
  './src/core/sync-merge.js',
  './src/core/theme.js',
  './src/core/tone-drill.js',
  './src/core/tones.js',
  './src/core/writing.js',
  './src/screens/coach-chat-tab.js',
  './src/screens/coach-pronunciation-tab.js',
  './src/screens/coach-screen.js',
  './src/screens/dictionary-screen.js',
  './src/screens/exam-screen.js',
  './src/screens/home-screen.js',
  './src/screens/lesson-screen.js',
  './src/screens/leagues-screen.js',
  './src/screens/reader-screen.js',
  './src/screens/routes.js',
  './src/screens/settings-screen.js',
  './src/screens/speak-screen.js',
  './src/screens/study-screen.js',
  './src/screens/tones-screen.js',
  './src/screens/writing-screen.js',
  './src/ui/exam.css',
  './src/ui/coach.css',
  './src/ui/dialog.css',
  './src/ui/dictionary.css',
  './src/ui/fonts.css',
  './src/ui/hanflow.css',
  './src/ui/home.css',
  './src/ui/lesson.css',
  './src/ui/leagues.css',
  './src/ui/motion.js',
  './src/ui/reader.css',
  './src/ui/settings.css',
  './src/ui/shell.css',
  './src/ui/study-controls.css',
  './src/ui/study.css',
  './src/ui/tokens.css',
  './src/ui/tones.css',
  './src/ui/writing.css',
  './src/ui/components/bottom-nav.js',
  './src/ui/components/dialog.js',
  './src/ui/components/exam-views.js',
  './src/ui/components/exercise-views.js',
  './src/ui/components/flashcard-view.js',
  './src/ui/components/hanflow-brand.js',
  './src/ui/components/hanflow-loaders.js',
  './src/ui/components/icons.js',
  './src/ui/components/onboarding-view.js',
  './src/ui/components/pitch-overlay.js',
  './src/ui/components/reader-sheet.js',
  './src/ui/components/ruby-pinyin.js',
  './src/ui/components/settings-backup-card.js',
  './src/ui/components/settings-trust-cards.js',
  './src/ui/components/settings-voice-card.js',
  './src/ui/components/state-cards.js',
  './src/ui/components/tone-contours.js',
  './src/ui/components/top-bar.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([SHELL_CACHE, AUDIO_CACHE, DATA_CACHE, FONT_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => !validCaches.has(k))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isAudioRequest(request, url) {
  return (
    request.destination === 'audio' ||
    /\.(mp3|ogg|wav|m4a|aac)$/i.test(url.pathname)
  );
}

function isFontRequest(request, url) {
  return (
    request.destination === 'font' ||
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com' ||
    /\.(woff2?|ttf|otf)$/i.test(url.pathname)
  );
}

function isLazyVocabDataRequest(url) {
  return /\/data\/hsk(?:[2-7](?:-9)?|[2-6]-strokes)\.json$/i.test(url.pathname);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never cache cloud auth, sync, or AI coach proxy API endpoints
  if (
    url.pathname.includes('/auth/v1') ||
    url.pathname.includes('/rest/v1') ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  // Cache-first strategy for webfonts (self-hosted or Google Fonts) so Thai & Chinese render offline
  if (isFontRequest(request, url)) {
    event.respondWith(
      caches.open(FONT_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const refreshPromise = fetch(request)
          .then((netRes) => {
            if (netRes && (netRes.ok || netRes.type === 'opaque')) {
              cache.put(request, netRes.clone());
            }
            return netRes;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(refreshPromise);
          return cached;
        }
        const netRes = await refreshPromise;
        return netRes || new Response('', { status: 504 });
      })
    );
    return;
  }

  // Dedicated cache-first audio strategy
  if (isAudioRequest(request, url)) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const networkRes = await fetch(request);
        if (networkRes.ok) {
          cache.put(request, networkRes.clone());
        }
        return networkRes;
      })
    );
    return;
  }

  // Lazy-loaded HSK 2–9 vocabulary packs: cache in DATA_CACHE on first access
  if (url.origin === self.location.origin && isLazyVocabDataRequest(url)) {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        const cached = await cache.match(request, { ignoreSearch: true });
        const refreshPromise = fetch(request)
          .then((netRes) => {
            if (netRes && netRes.ok) {
              cache.put(request, netRes.clone());
            }
            return netRes;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(refreshPromise);
          return cached;
        }
        const netRes = await refreshPromise;
        return netRes || new Response('Offline', { status: 503 });
      })
    );
    return;
  }

  // Same-origin shell & data: stale-while-revalidate with event.waitUntil()
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        let cached = await cache.match(request, { ignoreSearch: true });
        if (!cached) {
          const dataCache = await caches.open(DATA_CACHE);
          cached = await dataCache.match(request, { ignoreSearch: true });
        }
        const fetchPromise = fetch(request)
          .then((netRes) => {
            if (netRes && netRes.ok) {
              cache.put(request, netRes.clone());
            }
            return netRes;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(fetchPromise);
          return cached;
        }
        const netRes = await fetchPromise;
        if (netRes) return netRes;

        if (request.mode === 'navigate') {
          const fallback = await cache.match('./index.html');
          if (fallback) return fallback;
        }
        return new Response('Offline', { status: 503 });
      })
    );
  }
});
