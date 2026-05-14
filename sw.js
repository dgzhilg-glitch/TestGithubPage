// ============================================================
//  旅の友 Service Worker - 支援離線使用
// ============================================================
const CACHE_NAME = "tabino-tomo-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  // API 請求不走 cache
  if (e.request.url.includes("script.google.com")) {
    e.respondWith(fetch(e.request).catch(() => new Response(JSON.stringify({ success: false, error: "離線中" }), { headers: { "Content-Type": "application/json" } })));
    return;
  }
  // 其他資源：Cache First
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request).then((res) => {
      const clone = res.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
      return res;
    }))
  );
});
