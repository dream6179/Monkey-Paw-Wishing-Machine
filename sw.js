const CACHE_NAME = 'monkeys-paw-v2';
const ASSETS = [
  '/',
  '/index.html',
  '/style.css',
  '/manifest.json'
];

// 安裝 Service Worker 並快取基本靜態資源
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 啟用時自動清除舊版快取
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// 只攔截「同網域」且非 API 的 GET 請求
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // 外部網域（如 Cloudflare beacon）、非 GET、或 API 請求一律放行
  if (
    e.request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  e.respondWith(
    fetch(e.request).catch(async () => {
      const cached = await caches.match(e.request);
      return cached || Response.error();
    })
  );
});
