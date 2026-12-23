/* 방문 집계(GoatCounter, 쿠키·개인정보 없음). CODE 가 비어 있으면 아무것도 전송하지 않습니다.
   세는 것: 페이지 방문, 진단 실행, 카카오톡·전화 상담 클릭, 공유. 제품명과 가격은 보내지 않습니다. */
(function () {
  "use strict";
  var CODE = "", wait = [];
  if (!CODE) return;
  function send(name) {
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true });
    else wait.push(name);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("a,button"); if (!b) return;
    var h = b.getAttribute("href") || "", a = b.dataset.a;
    if (a === "kakao" || h.indexOf("https://open.kakao.com") === 0) send("consult-kakao");
    else if (h.indexOf("tel:") === 0) send("consult-tel");
    else if (a === "share" || b.id === "shareApp") send("share");
  }, true);
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (f.id === "f-quick" || f.id === "f-export" || f.hasAttribute("data-quick")) send("diag-export");
    else if (f.id === "f-sourcing") send("diag-sourcing");
  }, true);
  var s = document.createElement("script");
  s.async = true; s.src = "https://gc.zgo.at/count.js"; s.dataset.goatcounter = "https://" + CODE + ".goatcounter.com/count";
  s.onload = function () { wait.splice(0).forEach(send); };
  document.head.appendChild(s);
})();
