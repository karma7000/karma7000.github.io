/* 이전 진단 앱 종료: 이미 설치된 기기의 저장본을 지우고 서비스 워커를 해제합니다. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x.indexOf("z21-app-") === 0; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.registration.unregister(); }));
});
