// 로또·연금복권 번호 추출기 — 오프라인 지원
// 이 파일은 export_web.py 가 만듭니다. 직접 고치지 마세요.
const CACHE = "lotto-20261220-9cc9cd5d11cd";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

// 설치: 페이지와 아이콘을 통째로 저장해 둔다
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FILES))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())   // 하나라도 못 받아도 설치는 끝낸다
  );
});

// 활성화: 판 번호가 다른 예전 저장분을 지운다
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 요청 처리: 저장해 둔 것을 먼저 내어 주고, 없으면 받아 온다
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      // 받아 온 것도 저장해 두어 다음에는 인터넷 없이 열리게 한다
      if (res && res.ok && res.type === "basic") {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match("./index.html")))
  );
});
