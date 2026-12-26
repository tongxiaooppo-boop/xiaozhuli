// 沒網路也能開。照坐火車逛逛的 sw.js：同網域先連網、失敗才用快取。
// 多做一件事：小助理很小，安裝時就把全部檔案存好，不用另外按「下載到手機」。
const VERSION = '6bc413e8329a';
const FILES = ["./","THIRD-PARTY.txt","app.js","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","install.js","manifest.webmanifest","style.css","xiaozhuli-skill.zip"];
const PREFIX = 'xiaozhuli-';
const SCOPE = ':' + new URL(self.registration.scope).pathname;
const CACHE = PREFIX + VERSION + SCOPE;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key !== CACHE && key.startsWith(PREFIX) && key.endsWith(SCOPE)) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin || req.url.endsWith('.apk')) return;
  e.respondWith((async () => {
    const cached = async () => (await caches.open(CACHE)).match(req, { ignoreSearch: true });
    try {
      const res = await fetch(req);
      return res.status >= 500 ? (await cached()) ?? res : res;
    } catch {
      return (await cached()) ?? Response.error();
    }
  })());
});
