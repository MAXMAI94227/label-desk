// 標籤桌：離線使用。程式先抓最新版，沒有網路時用上次存的；字體存過就不再下載。
const APP = "label-desk-app", FONTS = "label-desk-fonts", FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "no-cache" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.host === "fonts.googleapis.com" || u.host === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONTS).then(async c => { const hit = await c.match(r.url); if (hit) return hit; const n = await fetch(r); if (n.ok && n.type === "cors") c.put(r.url, n.clone()); return n; }));
    return;
  }
  if (u.origin !== location.origin) return;
  const key = r.mode === "navigate" ? "./" : r;
  e.respondWith(caches.open(APP).then(async c => {
    const old = await c.match(key), net = fetch(r.mode === "navigate" ? new Request(u.pathname, { cache: "no-cache" }) : r).then(n => { if (n.ok) c.put(key, n.clone()); return n; });
    if (!old) return net;
    e.waitUntil(net.catch(() => { }));
    return Promise.race([net.catch(() => old), new Promise(ok => setTimeout(() => ok(old), 2500))]).then(n => n.ok ? n : old);
  }));
});
