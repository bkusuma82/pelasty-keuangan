/* Service worker PELASTY: hanya menyimpan cangkang aplikasi.
   Data keuangan (Supabase) dan login (Google) TIDAK pernah di-cache. */
const V = "pelasty-v2";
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

// Notifikasi (Web Push). Isi hanya judul/ringkasan; data keuangan tidak disimpan di perangkat.
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title || "PELASTY Keuangan", {
    body: d.body || "", tag: d.tag || "pelasty", icon: "icon-192.png", badge: "favicon-32.png",
    data: { url: d.url || "./" }
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ("focus" in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
