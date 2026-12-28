// 화면 파일만 저장해 두고, 데이터(/api)는 항상 서버에서 받는다.
const CACHE = 'hamkke-v9';
const SHELL = ['/', '/index.html', '/styles.css', '/app.js', '/icon-192.png', '/logo-symbol.png', '/logo-word.png', '/logo/child.png', '/logo/adult.png', '/logo/dot1.png', '/logo/dot2.png', '/logo/dot3.png', '/logo/dot4.png', '/manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api')) return;
  // 새 버전을 먼저 받고, 연결이 안 될 때만 저장본을 쓴다.
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('/index.html'))));
});
