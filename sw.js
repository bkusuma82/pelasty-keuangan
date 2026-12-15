/* Service worker PELASTY: hanya menyimpan cangkang aplikasi.
   Data keuangan (Supabase) dan login (Google) TIDAK pernah di-cache. */
const V = "pelasty-v1";
const SHELL = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin) return; // Supabase/Google/fonts: biarkan langsung ke jaringan
  // Network-first: selalu ambil versi terbaru, cache hanya jadi cadangan saat offline
  e.respondWith(
    fetch(r)
      .then((res) => {
        if (res.ok && !u.pathname.endsWith("/config.js")) {
          const copy = res.clone();
          caches.open(V).then((c) => c.put(r, copy));
        }
        return res;
      })
      .catch(() => caches.match(r).then((m) => m || (r.mode === "navigate" ? caches.match("index.html") : undefined)))
  );
});
