// 画面のファイルは保存しておき、ネットがなくても開けるようにする。
// questions.json だけは、つながっているときに最新を取りにいく。
const CACHE = "tsushin-v2";
const FILES = ["./", "index.html", "manifest.json", "questions.json", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.endsWith("questions.json")) {
    e.respondWith(fetch(e.request, {cache: "no-store"}).then(r => {
      const copy = r.clone(); caches.open(CACHE).then(c => c.put("questions.json", copy)); return r;
    }).catch(() => caches.match("questions.json")));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  })));
});
