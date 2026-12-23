/* 온라인이면 항상 최신 파일, 오프라인이면 저장본을 사용합니다. */
var C = "z21-app-5", F = ["./", "app.css", "app.js", "data.js", "guide.js", "manifest.webmanifest", "icons/icon-192.png", "../assets/favicon.svg"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(F); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf("z21-app-") === 0 && x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var k = r.clone(); caches.open(C).then(function (c) { c.put(e.request, k); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (m) { return m || (e.request.mode === "navigate" ? caches.match("./") : Response.error()); }); }));
});
