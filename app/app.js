/* 제로투원 진단 앱 — 서버·유료 API 없이 브라우저에서만 동작합니다. */
(function () {
  "use strict";
  var D = window.Z21, $ = function (s) { return document.querySelector(s); };
  var KEY = "z21-saved", last = null, toResult = false;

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
    Object.keys(D.mods).forEach(function (k) { if (k.length > 1 && name.indexOf(k) >= 0 && m.indexOf(D.mods[k]) < 0) m += D.mods[k]; });
    return { text: m + base, sure: !!w };
  }
  /* ---------- 진단 계산: 점수 대신 항목별 상태(양호·보완·확인 필요)와 이유를 보여 준다 ---------- */
  /* 받침에 맞는 조사: josa("미국", "은", "는") → 미국은. "으로/로"는 ㄹ 받침을 예외 처리 */
  function josa(t, a, b) { var c = t.replace(/\(.*\)$/, "").slice(-1).charCodeAt(0) - 44032, r = c >= 0 && c < 11172 ? c % 28 : 0; return t + (r && !(a === "으로" && r === 8) ? a : b); }
  var OK = "ok", FIX = "fix", CHK = "chk", LABEL = { ok: "양호", fix: "보완", chk: "확인 필요" };
  function group(v) {
    var w = word(v.name), k = w && Object.keys(D.groups).filter(function (g) { return D.groups[g].w.split(" ").indexOf(w[0]) >= 0; })[0];
    var sure = !!k && (w[2] === v.cat || D.groups[k].cat === v.cat);
    if (!sure) k = D.base[v.cat];
    var g = D.groups[k];
    return { id: k, sure: sure, g: g, claims: D.claims.filter(function (c) { return new RegExp(c[0]).test(v.name); }),
      intro: sure ? "입력하신 '" + v.name + "' 제품을 " + josa(g.name, "으로", "로") + " 보고 진단했습니다." : "제품 종류를 찾지 못해 " + D.cats[v.cat] + " 공통 기준으로 진단했습니다. 제품명에 '" + g.w.split(" ")[0] + "'처럼 종류를 넣으면 더 구체적으로 나옵니다." };
  }
  function shipFor(gid, ct) { return D.shipCost[D.info[ct][0]][D.weight[gid] - 1]; }
  /* 국가 추천: 카테고리 기본값에 고객 입력 조건을 더하고, 적용한 이유를 그대로 보여 준다 */
  function rankCountries(v, gid) {
    var strong = v.exp && v.budget && v.team, heavy = D.weight[gid] === 3;
    return Object.keys(D.all).map(function (k, i) {
      var f = D.info[k], s = D.FIT[v.cat][k], why = [];
      function add(on, n, t) { if (on) { s += n; if (t) why.push(t); } }
      add(!v.exp && /TW|SG|HK/.test(k), 0.6, "첫 수출이라 시작 부담이 적은 곳을 우선했습니다");
      add(v.price < 15000 && f[0] === "near", 1, "판매가가 낮은 편이라 배송비가 적은 가까운 나라가 유리합니다");
      add(v.price < 15000 && f[0] === "far", -2);
      add(v.price >= 50000 && /JP|US|SG|EU|UK|AE/.test(k), 0.7, "판매가가 높아 해외 배송비를 감당할 여지가 있습니다");
      add(heavy && f[0] === "near", 0.7, "무겁거나 부피가 큰 제품이라 가까운 나라가 유리합니다");
      add(heavy && f[0] === "far", -1);
      add(gid === "outer" && f[2], -3);
      add(gid === "outer" && !f[2], 1, "추운 계절이 있어 아우터를 팔 수 있는 기간이 깁니다");
      add(gid === "sun" && f[2], 1, "햇볕이 강한 기간이 길어 꾸준히 팔 수 있습니다");
      add(!!(D.special[gid] && D.special[gid][k]), -2);
      add(!v.budget && /CN|US/.test(k), -1);
      add(!v.tm && k === "CN", -0.5);
      add(strong && /CN|US|JP/.test(k), 1.2, "수출 경험·예산·담당자가 있어 큰 시장에 도전할 수 있습니다");
      return { k: k, s: s, i: i, why: why };
    }).sort(function (a, b) { return b.s - a.s || a.i - b.i; });
  }
  function line(x) { return D.all[x.k] + ": " + D.why[x.k] + "." + (x.why.length ? " " + x.why.join(". ") + "." : ""); }

  function diagExport(v) {
    var G = group(v), g = G.g, rank = rankCountries(v, G.id), any = v.country === "ANY", ct = any ? rank[0].k : v.country, cn = D.all[ct], f = D.info[ct];
    var ship = shipFor(G.id, ct), guess = !v.cost, room = v.price * 0.6 - ship, profit = v.price * 0.8 - ship - v.cost, m = v.price ? profit / v.price : 0;
    var minPrice = Math.ceil((guess ? ship / 0.3 : (v.cost + ship) / 0.6) / 1000) * 1000, share = v.price ? ship / v.price : 1;
    var rule = (D.special[G.id] && D.special[G.id][ct]) || D.rules[v.cat][ct] || D.rules[v.cat]._, mk = D.market[ct], extra = D.catCh[ct] && D.catCh[ct][v.cat];
    var price = guess
      ? (room <= 0 ? [FIX, "배송비만 약 " + won(ship) + "이라 " + won(v.price) + "에는 이익을 남기기 어렵습니다. 묶음으로 " + won(minPrice) + " 이상을 만들어 보세요."]
        : share > 0.3 ? [FIX, "배송비가 판매가의 " + pct(share) + "를 차지합니다. 제품 원가가 " + won(room) + " 이하여야 이익률 20%가 됩니다."]
        : [CHK, "제품 원가가 " + won(room) + " 이하이면 이익률 20% 이상입니다. 원가를 넣으면 이익을 바로 계산합니다."])
      : (m >= 0.2 ? [OK, "하나 팔면 약 " + won(profit) + "이 남습니다(이익률 " + pct(m) + "). " + (ct === "US" || ct === "EU" ? "관세를 빼기 전 금액이니 품목별 관세를 꼭 반영하세요." : "관세와 현지 세금을 빼기 전 금액입니다.")]
        : m >= 0 ? [FIX, "이익률이 " + pct(m) + "입니다. 이익률 20%를 만들려면 판매가 " + won(minPrice) + " 이상이나 묶음 구성이 필요합니다."]
        : [FIX, "하나 팔 때마다 약 " + won(-profit) + " 손해입니다. 판매가를 " + won(minPrice) + " 이상으로 올리거나 묶음으로 바꾸세요."]);
    var ops = [["stock", "재고"], ["team", "담당자"], ["budget", "마케팅 예산"]].filter(function (x) { return !v[x[0]]; }).map(function (x) { return x[1]; });
    var rows = [
      ["인증·규제", v.cert ? OK : CHK, (v.cert ? "확인하셨다면 이 항목이 포함됐는지 다시 보세요. " : "") + rule],
      ["가격·이익"].concat(price),
      ["상표", v.tm ? OK : FIX, v.tm ? "출원 국가에 " + josa(cn, "이", "가") + " 포함됐는지 확인하세요." : ct === "CN" ? "중국은 먼저 출원한 사람이 권리를 갖습니다. 제품 공개 전에 출원하세요." : cn + "에 같은 이름의 상표가 있는지 검색한 뒤 출원하세요."],
      ["상세페이지", v.page ? OK : FIX, v.page ? cn + " 고객에게 맞는 언어(" + f[1] + ")인지 확인하세요." : f[1] + " 상세페이지가 필요합니다. 대표 상품 1~3개만 먼저 만드세요."],
      ["구매 신뢰", v.proof ? OK : FIX, v.proof ? "국내 후기에서 자주 나온 장점 3개를 " + cn + " 상세페이지에 옮기세요." : "보여 줄 후기가 없습니다. 체험단 10~20명으로 사용 장면과 후기를 먼저 모으세요."],
      ["운영 준비", ops.length ? FIX : OK, ops.length ? ops.join(", ") + " 준비가 더 필요합니다." : "재고, 담당자, 예산이 준비되어 있습니다."]
    ];
    if (G.id === "plug") rows.splice(1, 0, ["전압", CHK, cn + "의 일반 전압은 " + f[3] + "입니다. 제품 정격과 플러그가 맞는지 확인하세요."]);
    var bad = price[0] === FIX, verdict = bad ? "가격 구성을 먼저 바꾸세요" : !v.cert ? "인증 확인이 먼저입니다" : !v.tm || !v.page ? "상표와 상세페이지를 갖추면 테스트할 수 있습니다" : "소량 테스트를 시작할 수 있습니다";
    if (!bad && v.cert && (v.tm !== v.page)) verdict = (v.tm ? "상세페이지" : "상표") + "만 갖추면 테스트할 수 있습니다";
    var todo = [];
    if (bad) todo.push("묶음 구성과 새 판매가를 정하고 마진 계산기로 다시 확인하기");
    if (!v.cert) todo.push(cn + " 인증 요건을 관할기관이나 수입 파트너에게 확인하기");
    if (!v.tm) todo.push(cn + " 상표 검색과 출원 상담 받기");
    if (!v.page) todo.push("대표 상품 1개의 " + f[1] + " 상세페이지 만들기");
    if (!v.proof) todo.push("체험 후기와 사용 영상 10개 모으기");
    if (!v.budget) todo.push("수출바우처 등 지원사업 신청 일정 확인하기");
    if (!v.team) todo.push("주 5시간 이상 맡을 담당자 정하기");
    if (!v.stock) todo.push("테스트 물량과 재발주 기간 정하기");
    todo.push(mk.ch[0][0] + "에서 경쟁 상품 5개의 가격·후기 비교하기", g.test);
    var ch = mk.ch.slice(); if (extra) ch.splice(1, 0, extra);
    return {
      title: v.name + " · " + cn + (any ? " 추천" : ""), intro: G.intro, verdict: verdict, rows: rows, calc: { price: v.price, cost: guess ? Math.max(0, room) : v.cost, ship: ship },
      note: "가격·이익은 개당 배송비 " + won(ship) + ", 판매 수수료 10%, 광고비 10%로 가정했습니다. 배송비는 실제 견적이 아니며 관세와 현지 세금은 포함하지 않았습니다." + (D.more[ct] ? " " + josa(cn, "은", "는") + " 기본 진단만 제공하는 국가입니다. 제로투원의 전문 지역은 중화권·동남아입니다." : ""),
      blocks: [
        any ? ["먼저 검토할 국가", rank.slice(0, 3).map(function (x, i) { return (i + 1) + "순위 " + line(x); })] : ["함께 비교할 국가", rank.filter(function (x) { return x.k !== ct; }).slice(0, 2).map(line)],
        ["이 제품은 이렇게 파세요", [g.sell].concat(G.claims.map(function (c) { return c[1]; }), [g.test])],
        [cn + " 추천 채널", ch.map(function (x) { return x[0] + ": " + x[1]; })],
        ["놓치기 쉬운 점", [g.risk, mk.tip]],
        ["지금부터 할 일", todo.slice(0, 5)]
      ],
      prompt: "너는 한국 브랜드의 해외진출을 돕는 컨설턴트야. 최신 정보를 웹에서 검색하고 출처 링크를 함께 적어 줘.\n\n제품: " + v.name + " (" + D.cats[v.cat] + " / " + g.name + ")\n진출 국가: " + cn + "\n판매가: " + won(v.price) + " / 원가: " + (guess ? "미정" : won(v.cost)) + "\n\n간단 진단 결과\n" + rows.map(function (r) { return "- " + r[0] + " [" + LABEL[r[1]] + "] " + r[2]; }).join("\n") + "\n\n위 진단에서 틀린 내용이 있으면 먼저 바로잡고, 아래 순서로 분석해 줘.\n1. 이 제품의 현지 수요와 최근 소비 트렌드\n2. 경쟁 상품 5개의 가격, 용량·사양, 후기 불만\n3. 온라인 채널별 적합도와 수수료\n4. 인증·관세·부가세 요건\n5. '보완'과 '확인 필요' 항목의 해결 방법과 예상 비용\n6. 3개월 실행 계획\n확실하지 않은 내용은 추정이라고 표시해 줘."
    };
  }

  function diagSourcing(v) {
    var G = group(v), g = G.g, s = D.sourcing[v.cat], z = zhName(v.name, v.cat), zh = z.text, qn = Number(bucket(v.qty)), qt = D.qty[qn], w = Number(v.weeks);
    var guess = !v.cost, cost = guess ? v.price * D.assume.cost : v.cost, share = v.price ? cost / v.price : 1, cny = cost * 0.75 / 200, heavy = D.weight[G.id] === 3, area = g.area || s.area;
    var make = qn >= 100, sizes = v.cat === "fashion" || G.id === "shoes";
    var type = !make ? ["도매·현물 매입", "제작보다 완제품을 소량 매입해 판매 반응부터 확인하세요."] : w <= 4 ? ["현물에 라벨만 변경", "4주 안에는 새로 만들기 어렵습니다. 공장 재고에 라벨과 포장만 바꾸세요."] : qn < 1000 ? (v.spec ? ["소량 OEM 공장", "준비한 사양을 공장 3곳에 똑같이 보내 견적을 비교하세요."] : ["ODM 공장", "공장 기존 모델에서 라벨·색상만 바꾸면 최소 주문량과 개발비를 줄일 수 있습니다."]) : (v.spec ? ["OEM 공장 직거래", "수량이 충분하니 공장과 직접 단가를 협상하세요."] : ["ODM으로 시작해 OEM으로 전환", "기존 모델로 시작하고 재발주부터 자체 사양으로 바꾸세요."]);
    var split = !sizes ? "" : qn < 100 ? " 색상 1개, 사이즈 2~3개로 줄이세요." : " 색상 2개×사이즈 3개로 나누면 종류당 약 " + Math.floor(qn / 6) + "개부터입니다.";
    var qtyRow = qn < 100 ? [FIX, "100개 미만은 제작을 받아 주는 공장이 적습니다." + split] : qn < 300 ? [CHK, "소량 제작이 가능한 공장을 골라야 합니다." + split] : [OK, (qn >= 1000 ? "단가를 협상할 수 있는 수량입니다." : "소량 제작을 상담할 수 있는 수량입니다.") + split];
    var timeRow = w <= 4 ? [make ? FIX : CHK, make ? "샘플 확인까지 하면 4주 안에 받기 어렵습니다. 현물이나 일정 조정이 필요합니다." : "현물이라면 가능할 수 있습니다. 재고와 출고일을 먼저 확인하세요."] : w <= 8 ? [v.sample ? OK : CHK, v.sample ? "샘플이 있어 바로 견적과 생산 일정을 잡을 수 있습니다." : "샘플 수정이 한 번 넘으면 늦어질 수 있습니다. 2주 안에 샘플을 확정하세요."] : [OK, "샘플 수정과 " + (heavy ? "해상 운송" : "검품") + "까지 고려할 수 있는 일정입니다."];
    var costRow = share > 0.45 ? [FIX, "희망 원가가 판매가의 " + pct(share) + "입니다. 광고비를 쓰려면 " + won(v.price * 0.35) + " 이하로 낮추는 편이 안전합니다."] : share < 0.12 ? [CHK, "희망 원가가 판매가의 " + pct(share) + "로 낮습니다. 품질이 떨어지지 않는지 샘플로 확인하세요."] : [guess ? CHK : OK, (guess ? "판매가의 30%인 " : "") + won(cost) + (guess ? "을 한국 도착 기준 목표로 잡으세요." : "은 판매가의 " + pct(share) + "로 광고비를 쓸 여유가 있습니다.")];
    costRow[1] += " 공장에는 개당 약 " + (cny < 10 ? cny.toFixed(1) : Math.round(cny)) + "위안 이하를 목표로 문의하세요.";
    var rows = [
      ["주문 수량"].concat(qtyRow), ["납기"].concat(timeRow), ["목표 원가"].concat(costRow),
      ["제품 사양", v.spec ? OK : FIX, (v.spec ? "사양서에 다음 내용이 있는지 확인하세요: " : "견적 전에 다음 내용을 정하세요: ") + g.spec.join(", ") + "."],
      ["샘플", v.sample ? OK : FIX, v.sample ? "샘플을 봉인해 두고 대량 생산품과 비교하세요." : "공장 2~3곳의 샘플을 같은 조건으로 비교한 뒤 발주하세요."],
      ["수입 요건", v.kc ? OK : CHK, (v.kc ? "확인하신 요건에 포함됐는지 보세요: " : "발주 전에 확인하세요: ") + D.kc[v.cat] + "."],
      ["거래 안전", v.exp ? OK : CHK, v.exp ? "거래 경험이 있어도 새 공장이라면 영업집조와 계좌 명의를 다시 확인하세요." : "첫 거래라면 현지 검품이 가능한 소싱 에이전트를 함께 쓰는 편이 안전합니다."]
    ];
    var verdict = make && w <= 4 ? "제작보다 현물 매입이 현실적입니다" : costRow[0] === FIX ? "목표 원가부터 다시 정하세요" : !make ? "소량 매입으로 반응부터 확인하세요" : !v.spec ? "사양을 정하면 견적을 받을 수 있습니다" : !v.kc ? "견적과 함께 수입 요건을 확인하세요" : "공장 견적을 시작할 수 있습니다";
    var plan = !make ? ["1주차: 도매상 5곳에 재고와 단가 문의", "2주차: 샘플 구매와 품질 비교", "3주차: 소량 매입과 검품", "4주차 이후: 통관, 판매 반응 확인"]
      : w <= 4 ? ["1주차: 재고가 있는 공장 확인, 샘플 특송", "2주차: 라벨·포장 확정과 계약", "3주차: 작업과 출고 검품", "4주차: 항공 특송과 통관. 하루만 늦어도 일정을 넘길 수 있습니다"]
      : w <= 8 ? [v.sample ? "1주차: 같은 샘플로 공장 3곳 견적" : "1~2주차: 공장 3곳 샘플 비교", v.sample ? "2~3주차: 단가 협상과 계약" : "3주차: 단가 협상과 계약", "4~6주차: 생산과 중간 검품", "7주차: 출고 검품", "8주차: " + (heavy ? "빠른 해상 운송 검토와 통관" : "항공 또는 빠른 해상 운송과 통관")]
      : ["1~2주차: 공장 5곳 문의, 3곳으로 압축", "3~5주차: 샘플 제작과 수정", "6주차: 계약과 검수 기준 확정", "7~" + (w - 3) + "주차: 생산과 중간 검품", (w - 2) + "~" + w + "주차: 출고 검품, 해상 운송, 통관"];
    var ask = "您好，我们是韩国公司，想采购以下产品：\n1. 产品：" + zh + "\n2. 首单数量：" + qt[1] + "\n3. 希望交期：" + (w >= 16 ? "可协商" : w + "周以内") + "\n4. 请提供：单价（含税/不含税）、起订量、样品费及样品周期、大货交期\n5. 请确认以下规格：" + g.zh.join("、") + "\n6. " + (!make ? "是否有现货？可以混批吗？" : w <= 4 ? "是否有现货？可以只更换唛头和包装吗？" : v.spec ? "我们有详细规格，是否可以按要求生产（OEM）？" : "是否有现有款式可以贴牌（ODM）？") + "\n7. 请提供营业执照和产品检测报告。\n8. 付款方式：定金30%，验货合格后付70%，是否可以？\n谢谢！";
    return {
      title: v.name + " · 중국 소싱", intro: G.intro, verdict: verdict, rows: rows,
      note: "공장 단가는 도착 원가의 75%를 제품값으로 보고 1위안 200원으로 계산한 가정값입니다. 실제 견적과 환율로 다시 확인하세요.",
      blocks: [
        ["추천 산지", area.map(function (x) { return x[0] + ": " + x[1]; })],
        ["추천 거래 방식", [type[0] + ": " + type[1], qn >= 100 ? "최소 수량 " + qn.toLocaleString("ko-KR") + "개 기준 상품 대금은 도착 원가로 약 " + won(cost * qn) + "입니다." : "50개를 산다면 상품 대금은 도착 원가로 약 " + won(cost * 50) + "입니다."]],
        ["이 제품의 검수 항목", ["대량 생산품을 샘플과 비교하세요: " + g.qc + "."].concat(G.claims.map(function (c) { return c[2]; }), ["공장에 전액을 먼저 보내지 말고 계약금 30%, 검품 후 70%를 제안하세요."])],
        ["희망 납기 기준 일정", plan]
      ],
      zh: ask, zhName: zh, sure: z.sure, zhNote: "수량과 납기, 단가, 최소 주문량, 샘플비를 묻고 다음 사양을 확인하는 내용입니다: " + g.spec.join(", ") + ". 사업자등록증, 검사성적서, 결제 조건(계약금 30%, 검품 후 70%)도 함께 묻습니다.",
      prompt: "너는 중국 소싱 전문가야. 최신 정보를 웹에서 검색하고 출처 링크를 함께 적어 줘.\n\n제품: " + v.name + " (중국어: " + zh + ", " + g.name + ")\n첫 주문 수량: " + qt[0] + "\n목표 원가: " + (guess ? "미정" : won(cost)) + " / 국내 판매가: " + won(v.price) + "\n희망 납기: " + D.weeks[w] + "\n\n간단 진단 결과\n" + rows.map(function (r) { return "- " + r[0] + " [" + LABEL[r[1]] + "] " + r[2]; }).join("\n") + "\n\n위 진단에서 틀린 내용이 있으면 먼저 바로잡고, 아래 순서로 분석해 줘.\n1. 적합한 생산 지역과 이유\n2. 1688·알리바바 기준 예상 단가 범위와 최소 주문량\n3. 공장을 고르는 기준과 검색용 중국어 키워드 10개\n4. 관세·부가세와 국내 인증 요건\n5. 단가 협상 문장(중국어와 한국어)\n6. 샘플부터 입고까지 일정표\n확실하지 않은 내용은 추정이라고 표시해 줘."
    };
  }

  /* ---------- 화면 ---------- */
  function asText(r) {
    return "[제로투원 간단 진단표] " + r.title + "\n" + r.verdict + "\n" + r.intro + "\n\n" + r.rows.map(function (x) { return "[" + LABEL[x[1]] + "] " + x[0] + ": " + x[2]; }).join("\n") + "\n" + r.note + "\n\n" +
      r.blocks.map(function (b) { return "■ " + b[0] + "\n" + b[1].map(function (x) { return "- " + x; }).join("\n"); }).join("\n\n");
  }
  function render(type, v, scroll) {
    var r = type === "export" ? diagExport(v) : diagSourcing(v), box = $("#r-" + type);
    last = { type: type, v: v, r: r };
    box.innerHTML = "<h2 style='margin-top:0'>" + esc(r.title) + "</h2><p class='verdict'>" + esc(r.verdict) + "</p><p class='hint' style='margin-top:4px'>" + esc(r.intro) + "</p><table class='diag'><caption>간단 진단표</caption><tbody>" +
      r.rows.map(function (x) { return "<tr><th scope='row'>" + x[0] + "<span class='st " + x[1] + "'>" + LABEL[x[1]] + "</span></th><td>" + esc(x[2]) + "</td></tr>"; }).join("") + "</tbody></table><p class='hint'>" + esc(r.note) + "</p>" + (type === "export" && !v.cost && !D.ready.some(function (x) { return v[x[0]]; }) ? "<div class='more noprint'><p>국가, 원가, 준비된 항목을 더하면 결과가 구체적으로 바뀝니다.</p><button type='button' class='btn line' data-a='edit'>조건 더 넣기</button></div>" : "") +
      r.blocks.map(function (b) { return "<h3>" + b[0] + "</h3><ul>" + b[1].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }).join("") +
      (r.zh ? "<h3>공장에 바로 보내는 중국어 문의문</h3>" + (r.sure ? "" : "<p class='hint' style='margin-top:0'>제품명을 자동으로 옮기지 못해 카테고리 이름으로 적었습니다. 제품 사진을 함께 보내세요.</p>") + "<div class='zh' lang='zh'>" + esc(r.zh) + "</div><p class='hint'>" + esc(r.zhNote) + "</p><div class='row noprint'><button type='button' class='btn line' data-a='zh'>문의문 복사</button></div>" +
        "<h3 class='noprint'>공장 찾기</h3><ul class='noprint'><li><a target='_blank' rel='noopener' href='https://www.alibaba.com/trade/search?SearchText=" + encodeURIComponent(r.zhName) + "'>알리바바에서 검색</a></li><li><a target='_blank' rel='noopener' href='https://www.1688.com'>1688 열기</a> (검색어: " + esc(r.zhName) + ")</li><li><a target='_blank' rel='noopener' href='https://www.qcc.com'>기업정보 조회(企查查)</a></li></ul>" : "") +
      "<div class='noprint'><h3>AI로 더 깊이 분석하기</h3><p class='hint' style='margin-top:0'>위 진단표가 담긴 질문을 복사해 평소 쓰는 AI에 붙여넣으세요. 각 서비스의 무료 이용 범위 안에서 쓸 수 있습니다.</p><div class='row'><button type='button' class='btn' data-a='prompt'>AI 질문 복사</button></div><p class='hint'><a target='_blank' rel='noopener' href='https://claude.ai'>Claude</a> · <a target='_blank' rel='noopener' href='https://chatgpt.com'>ChatGPT</a> · <a target='_blank' rel='noopener' href='https://gemini.google.com'>Gemini</a></p>" +
      "<div class='row'><button type='button' class='btn line' data-a='edit'>조건 바꾸기</button>" + (r.calc ? "<button type='button' class='btn line' data-a='calc'>비용 직접 계산</button>" : "") + "</div><div class='row'><button type='button' class='btn line' data-a='save'>저장</button><button type='button' class='btn line' data-a='share'>결과 공유</button><button type='button' class='btn line' data-a='print'>PDF·인쇄</button></div><div class='row'><button type='button' class='btn kakao' data-a='kakao'>결과 복사 후 카카오톡 상담</button></div></div>" +
      "<p class='hint'>입력하신 내용을 미리 정리한 기준과 비교한 참고 자료이며 시장 통계나 법률 자문이 아닙니다. 인증·관세는 계약 전에 관할기관이나 관세사에게 확인하세요.</p>";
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
      var s = load(); s.unshift({ type: last.type, v: last.v, title: last.r.title, at: new Date().toLocaleDateString("ko-KR") });
      toast(store(s.slice(0, 20)) ? "이 기기에 저장했습니다." : "이 브라우저에서는 저장할 수 없습니다."); saved();
    }
  }
  function saved() {
    var s = load();
    $("#saved").innerHTML = s.length ? s.map(function (x, i) { return "<div class='save'><button type='button' data-open='" + i + "'>" + esc(x.title) + " <small>" + esc(x.at) + "</small></button><button type='button' class='del' data-del='" + i + "' aria-label='" + esc(x.title) + " 삭제'>삭제</button></div>"; }).join("") : "<p class='hint' style='margin-top:0'>진단 결과에서 저장을 누르면 여기에 모입니다.</p>";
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
    if (toResult) { toResult = false; $("#r-export").scrollIntoView(); }
  }

  /* ---------- 시작 ---------- */
  var lists = { cat: D.cats, country: D.countries, more: D.more, qty: D.qty, weeks: D.weeks };
  document.querySelectorAll("[data-chips]").forEach(function (e) { e.innerHTML = chips(e.dataset.chips === "more" ? "country" : e.dataset.chips, lists[e.dataset.chips]); });
  $("#anyCountry").innerHTML = chips("country", { ANY: "내 제품에 맞는 국가 추천받기" });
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
      var ex = b.dataset.ex === "export" ? { name: "비건 수분크림", cat: "beauty", country: "ANY", price: 30000, page: true, proof: true } : { name: "남성 후드티", cat: "fashion", qty: 300, weeks: 8, price: 39000, spec: true, sample: true };
      fill($("#f-" + b.dataset.ex), ex); render(b.dataset.ex, vals($("#f-" + b.dataset.ex)), true);
    }
    if (b.dataset.del) { var s = load(); s.splice(b.dataset.del, 1); store(s); saved(); }
    if (b.dataset.open) { var x = load()[b.dataset.open]; fill($("#f-" + x.type), x.v); render(x.type, x.v, false); location.hash = x.type; }
  });
  $("#shareApp").addEventListener("click", function () { share("제로투원 무료 진단", "내 제품, 어느 나라에 팔면 좋을까? 설치 없이 1분 만에 무료로 진단해 보세요.", D.url); });
  /* 첫 화면의 두 칸 진단. 홈페이지에서는 #quick?name=…&price=… 로 넘어온다(# 뒤 내용은 서버로 전송되지 않음) */
  function quick(name, price, cat) {
    var w = word(name), c = cat || (w && w[2]);
    if (!c) {
      $("#f-quick").elements.name.value = name; $("#f-quick").elements.price.value = comma(price);
      $("#quickCat").hidden = $("#quickCat").disabled = false; $("#quickCat").scrollIntoView({ block: "center" });
      return;
    }
    fill($("#f-export"), { name: name, price: price, cat: c, country: "ANY" });
    render("export", vals($("#f-export")), false); toResult = true;
    if (location.hash === "#export") route(); else location.hash = "export";
  }
  $("#f-quick").addEventListener("submit", function (e) { e.preventDefault(); var v = vals(e.target); quick(v.name, v.price, !$("#quickCat").disabled && v.cat); });
  $("#f-quick").elements.name.addEventListener("input", function (e) { if (!$("#quickCat").disabled && word(e.target.value)) $("#quickCat").hidden = $("#quickCat").disabled = true; });
  function fromSite() {
    if (location.hash.indexOf("#quick?") !== 0) return false;
    var q = new URLSearchParams(location.hash.slice(7)), name = (q.get("name") || "").trim().slice(0, 60), price = num(comma(q.get("price") || ""));
    history.replaceState(null, "", location.pathname + location.search + "#home"); route();
    if (name && price) quick(name, price); else { $("#f-quick").elements.name.value = name; if (price) $("#f-quick").elements.price.value = comma(price); }
    return true;
  }
  window.addEventListener("hashchange", function () { if (!fromSite()) route(); });
  saved(); margin(); if (!fromSite()) route();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
