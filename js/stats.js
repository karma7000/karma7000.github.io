/* 방문 집계(구글 애널리틱스 GA4). ID 가 비어 있으면 아무것도 전송하지 않습니다.
   세는 것: 페이지 방문, 진단 실행, 카카오톡·전화 상담 클릭, 공유. 고객이 입력한 제품명과 가격은 보내지 않습니다. */
(function () {
  "use strict";
  var ID = "";
  if (!ID) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  function send(name) { gtag("event", name, { transport_type: "beacon" }); }
  gtag("js", new Date());
  gtag("config", ID, {
    page_location: location.origin + location.pathname + location.search, /* # 뒤 입력값 제외 */
    allow_google_signals: false, allow_ad_personalization_signals: false
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("a,button"); if (!b) return;
    var h = b.getAttribute("href") || "", a = b.dataset.a;
    if (a === "kakao" || h.indexOf("https://open.kakao.com") === 0) send("consult_kakao");
    else if (h.indexOf("tel:") === 0) send("consult_tel");
    else if (h.indexOf("mailto:") === 0) send("consult_mail");
    else if (a === "share" || b.id === "shareApp") send("share_app");
  }, true);
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (f.id === "f-quick" || f.id === "f-export" || f.id === "f-sell" || f.hasAttribute("data-quick")) send("diag_export");
    else if (f.id === "f-sourcing" || f.id === "f-buy") send("diag_sourcing");
  }, true);
  var s = document.createElement("script");
  s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
  document.head.appendChild(s);
  /* 쿠키 사용 안내: 집계가 켜져 있을 때만 표시 */
  var box = document.querySelector("footer .container") || document.querySelector("footer") || document.getElementById("v-home") || document.querySelector("main");
  if (box) {
    var p = document.createElement("p");
    p.id = "stats-note"; p.style.cssText = "margin-top:20px;font-size:13px;line-height:1.6;opacity:.85";
    var l = document.documentElement.lang.slice(0, 2);
    p.innerHTML = l === "en" ? "We use Google Analytics and cookies for visit statistics. Product names and prices you enter are not sent. <a href='https://tools.google.com/dlpage/gaoptout?hl=en' target='_blank' rel='noopener' style='text-decoration:underline'>Opt out</a>" : l === "zh" ? "本站使用Google Analytics和Cookie统计访问量，不会发送您输入的产品名称和价格。<a href='https://tools.google.com/dlpage/gaoptout?hl=zh-CN' target='_blank' rel='noopener' style='text-decoration:underline'>拒绝收集</a>" : "방문 통계를 위해 Google 애널리틱스와 쿠키를 사용합니다. 진단에 입력한 제품명과 가격은 보내지 않습니다. <a href='https://tools.google.com/dlpage/gaoptout?hl=ko' target='_blank' rel='noopener' style='text-decoration:underline'>수집 거부 방법</a>";
    box.appendChild(p);
  }
})();
