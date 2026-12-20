/* 旅行記帳 PWA service worker
   - App shell 快取：離線都開到
   - 導航 network-first：有網拎最新版，冇網用快取 shell
   - Apps Script API（script.google.com）永遠唔快取，資料照舊即時同步
   - 改版時 bump CACHE_VERSION，舊快取自動清走 */
const CACHE_VERSION = 'money-pwa-v20261220travelpersist';
const SHELL_CACHE = CACHE_VERSION + '-shell';
const RUNTIME_CACHE = CACHE_VERSION + '-runtime';

const SHELL_URLS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icon.png',
  'boy.png',
  'girl.png',
  'styles.css?v=20261220travelpersist',
  'offlineQueue.js?v=20261220travelpersist',
  'syncManager.js?v=20261220travelpersist',
  'embedded-icons.js?v=20261220travelpersist',
  'app.js?v=20261220travelpersist'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => Promise.all(SHELL_URLS.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function isAppsScript(url) {
  return url.hostname === 'script.google.com' || url.hostname.endsWith('.googleusercontent.com');
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // 資料 API 永遠直連，唔入快取
  if (isAppsScript(url)) return;
  // 跨域請求（地圖、字體 CDN 等）交返瀏覽器自己處理
  if (url.origin !== self.location.origin) return;

  // 導航：network-first，離線用快取 shell
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) { const copy = response.clone(); caches.open(SHELL_CACHE).then((cache) => cache.put('index.html', copy)); }
          return response;
        })
        .catch(() => caches.match('index.html', { ignoreSearch: true })
          .then((cached) => cached || caches.match('./', { ignoreSearch: true })))
    );
    return;
  }

  // 帶版本號嘅 shell 資源：cache-first（版本號變先會拎新）
  if (url.searchParams.has('v')) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      }))
    );
    return;
  }

  // 其他同源資源（貼圖、字體等）：stale-while-revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
