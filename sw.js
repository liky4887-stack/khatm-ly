var VER = "khatm-fy-v1-p3";
self.addEventListener("install", function (e) { e.waitUntil(caches.open(VER).then(function (c) { return c.addAll(["./", "icon.svg", "manifest.json", "demo-links.js", "issuers.json", "revoked.json", "docs/demo/demo-issuer-private.json"]); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VER; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var r = e.request; if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  var live = /\/(issuers|revoked)\.json$/.test(new URL(r.url).pathname);
  e.respondWith(fetch(r, live ? { cache: "no-store" } : undefined).then(function (res) { var cp = res.clone(); caches.open(VER).then(function (c) { c.put(r, cp); }); return res; }).catch(function () { return caches.match(r, { ignoreSearch: true }); }));
});
