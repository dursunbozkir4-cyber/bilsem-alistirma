// Uygulama gibi kurulabilsin ve internet kesilince de açılsın: önce ağ, olmazsa kayıtlı kopya.
const AD = "bilsem-oyku";
const DOSYALAR = ["./", "sorular.js", "manifest.json", "simge-192.png", "../ortak/uygulama.js", "../ortak/stil.css"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(AD).then((c) => c.addAll(DOSYALAR))); self.skipWaiting(); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  // ses dosyaları parça parça istenir; araya girme (internet yoksa tablet sesi okur)
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith(".mp3")) return;
  e.respondWith(
    fetch(e.request)
      .then((y) => { if (y.ok) { const k = y.clone(); caches.open(AD).then((c) => c.put(e.request, k)); } return y; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
