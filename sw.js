// Offline cache. App shell: cache-first. Registry and revocation list: network-first, cached copy as fallback.
var VER = "khatm-v1";
var SHELL = ["./", "index.html", "style.css", "app.js", "demo-links.js", "vendor/qrcode.js", "manifest.json", "icon.svg", "issuers.json", "revoked.json"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(VER).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VER; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var req = e.request; if (req.method !== "GET") return;
  var url = new URL(req.url); if (url.origin !== location.origin) return;
  var live = /\/(issuers|revoked)\.json$/.test(url.pathname);
  if (live) {
    e.respondWith(fetch(req, { cache: "no-store" }).then(function (r) { var cp = r.clone(); caches.open(VER).then(function (c) { c.put(req, cp); }); return r; }).catch(function () { return caches.match(req); }));
  } else {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (m) { return m || fetch(req); }));
  }
});
