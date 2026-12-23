/* 제로투원 진단 앱 — 서버·유료 API 없이 브라우저에서만 동작합니다. */
(function () {
  "use strict";
  var D = window.Z21, $ = function (s) { return document.querySelector(s); };
  var KEY = "z21-saved", installEvt = null, last = null;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function won(n) { return Math.round(n).toLocaleString("ko-KR") + "원"; }
  function pct(n) { return (isFinite(n) ? n * 100 : 0).toFixed(1) + "%"; }
  function toast(t) { var e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove("on"); }, 2200); }
  function copy(t, msg) {
    function old() { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); var ok = document.execCommand("copy"); a.remove(); toast(ok ? msg : "복사하지 못했습니다. 직접 선택해 복사해 주세요."); }
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast(msg); }, old); else old();
  }
  function share(title, text, url) {
    if (navigator.share) navigator.share({ title: title, text: text, url: url }).catch(function () {});
    else copy(text + "\n" + url, "복사했습니다. 원하는 곳에 붙여넣으세요.");
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function store(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch (e) { return false; } }
  function num(x) { return Number(String(x).replace(/[^0-9.]/g, "")) || 0; }
  function comma(x) { var n = String(x).replace(/[^0-9]/g, "").slice(0, 12); return n ? Number(n).toLocaleString("ko-KR") : ""; }
  function vals(f) {
    var v = {};
    Array.prototype.forEach.call(f.elements, function (e) {
      if (!e.name) return;
      if (e.type === "radio") { if (e.checked) v[e.name] = e.value; return; }
      v[e.name] = e.type === "checkbox" ? e.checked : e.type === "number" || "won" in e.dataset ? num(e.value) : e.value.trim();
    });
    return v;
  }
  function bucket(q) { q = Number(q); return String(q >= 1000 ? 1000 : q >= 300 ? 300 : q >= 100 ? 100 : 50); }
  function fill(f, v) {
    f.reset();
    Array.prototype.forEach.call(f.elements, function (e) {
      if (!e.name || !(e.name in v)) return;
      if (e.type === "checkbox") e.checked = v[e.name];
      else if (e.type === "radio") e.checked = e.value === (e.name === "qty" ? bucket(v.qty) : String(v[e.name]));
      else e.value = "won" in e.dataset ? comma(v[e.name]) : v[e.name];
    });
  }
  function chips(name, o) { return Object.keys(o).map(function (k) { return "<label class='chip'><input type='radio' name='" + name + "' value='" + k + "' required><span>" + (Array.isArray(o[k]) ? o[k][0] : o[k]) + "</span></label>"; }).join(""); }
  function word(name) {
    var n = name.replace(/\s/g, ""), hit = null;
    D.words.forEach(function (w) { var i = n.lastIndexOf(w[0]); if (i < 0) return; var end = i + w[0].length; if (!hit || end > hit.end || (end === hit.end && w[0].length > hit.w[0].length)) hit = { w: w, end: end }; });
    return hit && hit.w;
  }
  function zhName(name, cat) {
    var w = word(name), base = w ? w[1] : D.sourcing[cat].zh, m = "";
    name.split(/\s+/).forEach(function (t) { if (D.mods[t] && m.indexOf(D.mods[t]) < 0) m += D.mods[t]; });
    return { text: m + base, sure: !!w };
  }
  function marginScore(m) { return m >= 0.3 ? 25 : m >= 0.2 ? 20 : m >= 0.1 ? 12 : m >= 0 ? 6 : 0; }

  /* ---------- 진단 계산 ---------- */
  function diagExport(v) {
    var rank = Object.keys(D.countries).sort(function (x, y) { return D.FIT[v.cat][y] - D.FIT[v.cat][x]; });
    var any = v.country === "ANY", ct = any ? rank[0] : v.country, guess = !v.cost, cost = guess ? v.price * D.assume.cost : v.cost, ship = v.price * D.assume.ship;
    var done = D.ready.filter(function (r) { return v[r[0]]; });
    var a = done.length * 5, b = D.FIT[v.cat][ct] * 7;
    var m = v.price ? (v.price - cost - ship - v.price * 0.2) / v.price : 0, c = marginScore(m);
    var rule = D.rules[v.cat], mk = D.market[ct], s = a + b + c;
    return {
      title: v.name + " · " + D.countries[ct] + (any ? " 추천" : ""), score: s, calc: { price: v.price, cost: cost, ship: ship },
      verdict: s >= 75 ? "바로 테스트 판매를 시작할 만합니다" : s >= 50 ? "부족한 항목을 채운 뒤 소량 테스트를 권합니다" : "진출 전에 기본 준비가 먼저 필요합니다",
      bars: [["준비도", a, 40], ["시장 적합도", b, 35], ["가격 여력", c, 25]],
      blocks: (any ? [["먼저 검토할 국가", rank.slice(0, 3).map(function (k, i) { return (i + 1) + "순위 " + D.countries[k] + ": " + D.market[k].tip; })]] : []).concat([
        ["예상 이익", ["하나 팔면 약 " + won(v.price * m) + "이 남습니다(이익률 " + pct(m) + ").", "배송·통관비 15%, 수수료 10%, 광고비 10%" + (guess ? ", 제품 원가 30%" : "") + "로 가정했습니다. 정확한 비용은 마진 계산기에서 바꿀 수 있습니다.", m < 0.2 ? "이익률이 20%보다 낮습니다. 세트 구성으로 객단가를 높이거나 배송비를 줄여 보세요." : "광고 테스트를 해 볼 여유가 있는 가격 구조입니다."]],
        ["추천 채널", mk.ch.map(function (x) { return x[0] + ": " + x[1]; })],
        ["먼저 확인할 규제", [rule[ct] || rule._, mk.tip]],
        ["다음에 할 일", D.ready.filter(function (r) { return !v[r[0]]; }).slice(0, 4).map(function (r) { return r[2]; }).concat(done.length === 8 ? ["첫 테스트 물량과 목표 판매 수량을 정하세요."] : [])]
      ]),
      prompt: "너는 한국 브랜드의 해외진출을 돕는 컨설턴트야. 최신 정보를 웹에서 검색하고 출처 링크를 함께 적어 줘.\n\n제품: " + v.name + " (" + D.cats[v.cat] + ")\n진출 국가: " + D.countries[ct] + "\n현지 판매가: " + won(v.price) + " / 원가: " + (guess ? "미정" : won(cost)) + "\n준비된 항목: " + (done.map(function (r) { return r[1]; }).join(", ") || "없음") + "\n\n아래 순서로 분석해 줘.\n1. 시장 규모와 최근 소비 트렌드\n2. 온라인 채널별 적합도와 수수료\n3. 오프라인 유통 구조와 진입 방법\n4. 인증·관세·부가세 요건\n5. 경쟁 브랜드 5개와 가격대\n6. 3개월 실행 계획\n확실하지 않은 내용은 추정이라고 표시해 줘."
    };
  }
  function diagSourcing(v) {
    var s = D.sourcing[v.cat], z = zhName(v.name, v.cat), zh = z.text, qn = Number(bucket(v.qty)), qt = D.qty[qn], guess = !v.cost, cost = guess ? v.price * D.assume.cost : v.cost, m = v.price ? (v.price - cost - v.price * 0.25) / v.price : 0;
    var ready = (v.spec ? 12 : 0) + (v.sample ? 8 : 0) + (v.exp ? 8 : 0) + (v.kc ? 7 : 0);
    var q = qn >= 1000 ? 25 : qn >= 300 ? 18 : qn >= 100 ? 10 : 5;
    var w = Number(v.weeks), t = w >= 12 ? 15 : w >= 8 ? 11 : 4, c = marginScore(m), total = ready + q + t + c;
    var type = qn < 100 ? ["도매·현물 매입", "제작보다 완제품을 소량 매입해 판매 반응부터 확인하세요."] : qn < 1000 ? (v.spec ? ["소량 OEM 공장", "사양이 있으니 소량 생산이 가능한 공장 3곳에 같은 조건으로 견적을 받으세요."] : ["ODM 공장", "공장 기존 모델에 라벨·색상만 바꾸면 최소 주문량과 개발비를 줄일 수 있습니다."]) : (v.spec ? ["OEM 공장 직거래", "수량이 충분하니 공장과 직접 단가를 협상하세요."] : ["ODM 공장 → OEM 전환", "기존 모델로 시작하고 재발주부터 자체 사양으로 바꾸세요."]);
    var ask = "您好，我们是韩国公司，想采购以下产品：\n1. 产品：" + zh + "\n2. 首单数量：" + qt[1] + "\n3. 请提供：单价（含税/不含税）、起订量、样品费及样品周期、大货交期\n4. 是否可以贴牌（OEM/ODM）？\n5. 请提供营业执照和产品检测报告。\n6. 付款方式：定金30%，验货合格后付70%，是否可以？\n谢谢！";
    return {
      title: v.name + " · 중국 소싱", score: total,
      verdict: total >= 75 ? "견적 요청을 시작해도 좋은 상태입니다" : total >= 50 ? "사양과 조건을 보완하면 진행할 수 있습니다" : "바로 발주하기에는 위험이 큽니다",
      bars: [["준비도", ready, 35], ["수량 협상력", q, 25], ["납기 여유", t, 15], ["가격 여력", c, 25]],
      blocks: [
        ["목표 원가", [(guess ? "판매가의 30%인 " : "희망하신 ") + won(cost) + (guess ? "을 한국 도착 기준 목표 원가로 잡고 협상하세요." : "은 판매가의 " + pct(cost / v.price) + "입니다. 30% 안팎이면 광고비를 쓸 여유가 생깁니다.")]],
        ["추천 산지", s.area.map(function (x) { return x[0] + ": " + x[1]; })],
        ["추천 거래 방식", [type[0] + ": " + type[1], v.exp ? "거래 경험이 있으니 직접 협상하되 출고 전 검품은 별도로 진행하세요." : "첫 거래라면 현지 검품이 가능한 소싱 에이전트를 함께 쓰는 편이 안전합니다."]],
        ["꼭 막아야 할 위험", ["품질: " + s.qc + " 항목을 샘플과 비교해 검수 기준서로 남기세요.", "대금: 전액 선입금은 피하고 계약금 30%, 검품 후 잔금 70% 조건을 제안하세요.", "업체: 영업집조(사업자등록증)와 계좌 명의가 같은지 확인하세요.", "수입: " + D.kc[v.cat] + " 요건을 발주 전에 확인하세요."].concat(w <= 4 ? ["납기: 4주 안에 새로 제작해 받기는 어렵습니다. 현물 매입이나 일정 조정을 검토하세요."] : [])],
        ["진행 순서", ["1주차: 공장 5곳에 문의하고 3곳으로 좁히기", "2~3주차: 샘플 비교와 단가 협상", "4주차: 계약, 검수 기준 확정, 계약금 지급", "5~8주차: 생산과 중간 검품", "이후: 출고 검품, 선적, 통관"]]
      ],
      zh: ask, zhName: zh, sure: z.sure,
      prompt: "너는 중국 소싱 전문가야. 최신 정보를 웹에서 검색하고 출처 링크를 함께 적어 줘.\n\n제품: " + v.name + " (중국어: " + zh + ", " + D.cats[v.cat] + ")\n첫 주문 수량: " + qt[0] + "\n목표 원가: " + (guess ? "미정" : won(cost)) + " / 국내 판매가: " + won(v.price) + "\n희망 납기: " + v.weeks + "주\n\n아래 순서로 분석해 줘.\n1. 적합한 생산 지역과 이유\n2. 1688·알리바바 기준 예상 단가 범위와 최소 주문량\n3. 공장 후보를 고르는 기준과 검색용 중국어 키워드 10개\n4. 관세·부가세와 국내 인증 요건\n5. 단가 협상 문장(중국어와 한국어)\n6. 샘플부터 입고까지 일정표\n확실하지 않은 내용은 추정이라고 표시해 줘."
    };
  }

  /* ---------- 화면 ---------- */
  function asText(r) {
    return "[제로투원 진단] " + r.title + "\n종합 " + r.score + "점 / 100점: " + r.verdict + "\n" + r.bars.map(function (b) { return b[0] + " " + b[1] + "/" + b[2]; }).join(", ") + "\n\n" +
      r.blocks.map(function (b) { return "■ " + b[0] + "\n" + b[1].map(function (x) { return "- " + x; }).join("\n"); }).join("\n\n");
  }
  function render(type, v, scroll) {
    var r = type === "export" ? diagExport(v) : diagSourcing(v), box = $("#r-" + type);
    var cls = r.score >= 75 ? "good" : r.score >= 50 ? "mid" : "bad";
    last = { type: type, v: v, r: r };
    box.innerHTML = "<h2 style='margin-top:0'>" + esc(r.title) + "</h2><div class='score'><strong class='" + cls + "'>" + r.score + "점</strong><span>100점 만점</span></div><p><b>" + r.verdict + "</b></p><div class='bars'>" +
      r.bars.map(function (b) { return "<div class='bar'><span>" + b[0] + "</span><i style='--w:" + (b[1] / b[2] * 100) + "%'></i><span>" + b[1] + "/" + b[2] + "</span></div>"; }).join("") + "</div>" +
      r.blocks.map(function (b) { return "<h3>" + b[0] + "</h3><ul>" + b[1].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }).join("") +
      (r.zh ? "<h3>공장에 바로 보내는 중국어 문의문</h3>" + (r.sure ? "" : "<p class='hint' style='margin-top:0'>제품명을 자동으로 옮기지 못해 카테고리 이름으로 적었습니다. 제품 사진을 함께 보내세요.</p>") + "<div class='zh' lang='zh'>" + esc(r.zh) + "</div><p class='hint'>수량, 단가, 최소 주문량, 샘플비, 납기, OEM 가능 여부, 사업자등록증과 검사성적서, 결제 조건(계약금 30%, 검품 후 70%)을 묻는 내용입니다.</p><div class='row noprint'><button type='button' class='btn line' data-a='zh'>문의문 복사</button></div>" +
        "<h3 class='noprint'>공장 찾기</h3><ul class='noprint'><li><a target='_blank' rel='noopener' href='https://www.alibaba.com/trade/search?SearchText=" + encodeURIComponent(r.zhName) + "'>알리바바에서 검색</a></li><li><a target='_blank' rel='noopener' href='https://www.1688.com'>1688 열기</a> (검색어: " + esc(r.zhName) + ")</li><li><a target='_blank' rel='noopener' href='https://www.qcc.com'>기업정보 조회(企查查)</a></li></ul>" : "") +
      "<div class='noprint'><h3>AI로 더 깊이 분석하기 (무료)</h3><p class='hint' style='margin-top:0'>진단 내용이 담긴 질문을 복사해 평소 쓰는 AI에 붙여넣으세요. 각 서비스의 무료 이용 범위 안에서 쓸 수 있습니다.</p><div class='row'><button type='button' class='btn' data-a='prompt'>AI 질문 복사</button></div><p class='hint'><a target='_blank' rel='noopener' href='https://claude.ai'>Claude</a> · <a target='_blank' rel='noopener' href='https://chatgpt.com'>ChatGPT</a> · <a target='_blank' rel='noopener' href='https://gemini.google.com'>Gemini</a></p>" +
      "<div class='row'><button type='button' class='btn line' data-a='edit'>입력 고치기</button>" + (r.calc ? "<button type='button' class='btn line' data-a='calc'>비용 직접 계산</button>" : "") + "</div><div class='row'><button type='button' class='btn line' data-a='save'>저장</button><button type='button' class='btn line' data-a='share'>결과 공유</button><button type='button' class='btn line' data-a='print'>PDF·인쇄</button></div><div class='row'><button type='button' class='btn kakao' data-a='kakao'>결과 복사 후 카카오톡 상담</button></div></div>" +
      "<p class='hint'>자체 간이 기준으로 계산한 참고 자료이며 시장 통계나 법률 자문이 아닙니다. 인증·관세는 계약 전에 관할기관이나 관세사에게 확인하세요.</p>";
    if (scroll) box.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" });
  }
  function act(a) {
    if (!last) return;
    var t = asText(last.r);
    if (a === "zh") copy(last.r.zh, "중국어 문의문을 복사했습니다.");
    if (a === "prompt") copy(last.r.prompt, "AI 질문을 복사했습니다.");
    if (a === "share") share("제로투원 진단 결과", t, D.url + "#" + last.type);
    if (a === "print") window.print();
    if (a === "edit") $("#v-" + last.type).scrollIntoView();
    if (a === "calc") { ["price", "cost", "ship"].forEach(function (k) { $("#f-out").elements[k].value = comma(Math.round(last.r.calc[k])); }); $("#f-out details").open = true; document.querySelector("[data-m=out]").click(); location.hash = "margin"; }
    if (a === "kakao") { copy(t, "결과를 복사했습니다. 채팅창에 붙여넣으세요."); window.open(D.kakao, "_blank", "noopener"); }
    if (a === "save") {
      var s = load(); s.unshift({ type: last.type, v: last.v, title: last.r.title, score: last.r.score, at: new Date().toLocaleDateString("ko-KR") });
      toast(store(s.slice(0, 20)) ? "이 기기에 저장했습니다." : "이 브라우저에서는 저장할 수 없습니다."); saved();
    }
  }
  function saved() {
    var s = load();
    $("#saved").innerHTML = s.length ? s.map(function (x, i) { return "<div class='save'><button type='button' data-open='" + i + "'>" + esc(x.title) + " <b>" + x.score + "점</b> <small>" + esc(x.at) + "</small></button><button type='button' class='del' data-del='" + i + "' aria-label='" + esc(x.title) + " 삭제'>삭제</button></div>"; }).join("") : "<p class='hint' style='margin-top:0'>진단 결과에서 저장을 누르면 여기에 모입니다.</p>";
  }
  function margin() {
    var out = !$("#f-out").hidden, v = vals(out ? $("#f-out") : $("#f-in")), rows, p, m;
    if (out) {
      var fee = v.price * v.fee / 100, ad = v.price * v.ad / 100, tax = v.price * v.tax / 100;
      p = v.price - v.cost - v.ship - fee - ad - tax; m = v.price ? p / v.price : 0;
      rows = [["플랫폼 수수료", won(fee)], ["광고비", won(ad)], ["판매세 부담", won(tax)], ["개당 총비용", won(v.price - p)]];
    } else {
      var q = Math.max(1, v.qty), g = v.cny * v.rate, sh = v.ship / q, du = (g + sh) * v.duty / 100, land = g + sh + du;
      p = v.price / 1.1 - land; m = v.price ? p / (v.price / 1.1) : 0;
      rows = [["공장 단가", won(g)], ["개당 운송·통관비", won(sh)], ["개당 관세", won(du)], ["개당 입고 원가", won(land)], ["첫 발주 필요 자금", won(land * q)]];
    }
    $("#r-margin").innerHTML = "<table>" + rows.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>"; }).join("") + "<tr class='sum'><td>개당 이익</td><td class='" + (m >= 0.2 ? "good" : m >= 0 ? "mid" : "bad") + "'>" + won(p) + " (" + pct(m) + ")</td></tr></table>" + (out ? "" : "<p class='hint'>수입 부가세는 환급을 전제로 제외했고, 이익은 판매가에서 부가세 10%를 뺀 금액 기준입니다. 국내 수수료·광고비는 포함하지 않았습니다.</p>");
  }
  function route() {
    var h = location.hash.slice(1).split("?")[0]; if (!/^(home|export|sourcing|margin)$/.test(h)) h = "home";
    document.querySelectorAll(".view").forEach(function (e) { e.hidden = e.id !== "v-" + h; });
    document.querySelectorAll(".tabs a").forEach(function (a) { if (a.getAttribute("href") === "#" + h) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    window.scrollTo(0, 0);
  }

  /* ---------- 시작 ---------- */
  var lists = { cat: D.cats, country: D.countries, qty: D.qty, weeks: D.weeks };
  document.querySelectorAll("[data-chips]").forEach(function (e) { e.innerHTML = chips(e.dataset.chips, lists[e.dataset.chips]); });
  $("[data-chips=country]").insertAdjacentHTML("afterbegin", chips("country", { ANY: "추천받기" }));
  $("#ready").innerHTML = D.ready.map(function (r) { return "<label class='chip'><input type='checkbox' name='" + r[0] + "'><span>" + r[3] + "</span></label>"; }).join("");
  /* 제품명을 입력하면 카테고리를 자동 선택하고, 고객이 직접 고르면 그 선택을 유지 */
  ["export", "sourcing"].forEach(function (t) {
    var f = $("#f-" + t), manual = false;
    f.addEventListener("change", function (e) { if (e.target.name === "cat") manual = true; });
    f.elements.name.addEventListener("input", function (e) {
      if (!e.target.value) manual = false;
      var w = word(e.target.value); if (w && !manual) f.querySelector("[name=cat][value=" + w[2] + "]").checked = true;
    });
  });
  document.addEventListener("input", function (e) {
    var i = e.target; if (!i.dataset || !("won" in i.dataset)) return;
    var right = i.value.length - i.selectionEnd; i.value = comma(i.value); var p = Math.max(0, i.value.length - right); i.setSelectionRange(p, p);
  }, true);
  ["export", "sourcing"].forEach(function (t) { $("#f-" + t).addEventListener("submit", function (e) { e.preventDefault(); render(t, vals(e.target), true); }); });
  ["#f-out", "#f-in"].forEach(function (f) { $(f).addEventListener("input", margin); $(f).addEventListener("submit", function (e) { e.preventDefault(); }); });
  document.querySelectorAll(".seg button").forEach(function (b) { b.addEventListener("click", function () {
    document.querySelectorAll(".seg button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    $("#f-out").hidden = b.dataset.m !== "out"; $("#f-in").hidden = b.dataset.m !== "in"; margin();
  }); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.a) act(b.dataset.a);
    if (b.dataset.ex) {
      var ex = b.dataset.ex === "export" ? { name: "수분크림", cat: "beauty", country: "ANY", price: 30000, page: true, proof: true } : { name: "남성 후드티", cat: "fashion", qty: 300, weeks: 8, price: 39000, spec: true };
      fill($("#f-" + b.dataset.ex), ex); render(b.dataset.ex, vals($("#f-" + b.dataset.ex)), true);
    }
    if (b.dataset.del) { var s = load(); s.splice(b.dataset.del, 1); store(s); saved(); }
    if (b.dataset.open) { var x = load()[b.dataset.open]; fill($("#f-" + x.type), x.v); render(x.type, x.v, false); location.hash = x.type; }
  });
  $("#shareApp").addEventListener("click", function () { share("제로투원 무료 진단 앱", "해외진출·중국 소싱을 1분 만에 무료로 진단해 보세요.", D.url); });
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvt = e; });
  $("#install").addEventListener("click", function () {
    if (inKakao) { goInstall(); return; }
    if (installEvt) { installEvt.prompt(); installEvt = null; return; }
    var h = $("#installHelp"); h.hidden = false;
    h.textContent = /iPhone|iPad/.test(navigator.userAgent) ? "Safari 아래쪽 공유 버튼을 누르고 '홈 화면에 추가'를 선택하세요." : "브라우저 메뉴에서 '앱 설치' 또는 '홈 화면에 추가'를 선택하세요.";
  });
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) $("#install").hidden = true;
  /* 카카오톡에서는 진단을 바로 쓰고, 설치를 원하면 기본 브라우저의 설치 안내로 이어 준다 */
  var inKakao = /KAKAOTALK/i.test(navigator.userAgent);
  function goInstall() { location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(location.origin + location.pathname + "?install=1"); }
  if (inKakao) $("#kakaoNote").hidden = false;
  $("#openExt").addEventListener("click", goInstall);
  if (!inKakao && /[?&]install=1/.test(location.search)) { $("#installHelp").hidden = false; $("#installHelp").textContent = "위의 '앱 설치하기'를 누르면 홈 화면에 추가할 수 있습니다."; }
  window.addEventListener("hashchange", route);
  saved(); margin(); route();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
