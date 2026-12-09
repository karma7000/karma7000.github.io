"""레이더 '지금 신청 가능한 공고' 수집기 → live.json
실행: python -I -X utf8 radar/collect.py   (필요: requests, beautifulsoup4)
기업마당·소상공인 지식배움터·쇼피코리아 블로그를 읽는다. 실패한 출처는 직전 데이터를 유지한다."""
import json, re, sys
from datetime import date, timedelta
from pathlib import Path
import requests
from bs4 import BeautifulSoup

OUT = Path(__file__).with_name("live.json")
TODAY = date.today()
S = requests.Session()
S.headers["User-Agent"] = "Mozilla/5.0"
BIZ = "https://www.bizinfo.go.kr/sii/siia/"

SKIP = re.compile(r"의료|로봇|실증|석사|피지컬|스마트팜|농|수산|BuS|특례보증|협약보증|이차보전|이자|ESG|카드수수료|아이돌봄|식품|가구|바이오|방산|신발|반도체|제약|건강기능|기계|조선|원전|자동차|항공|에너지|섬유|기술개발|팁스|TIPS|푸드|해외점포")
SELL = re.compile(r"쇼피|라자다|큐텐|아마존|틱톡|이커머스|전자상거래|역직구|해외 ?온라인|글로벌 ?쇼핑몰|(물류|수출) ?바우처|이동코트라|소상공인.*(수출|해외)")
EXPORT = re.compile(r"수출|해외|글로벌|바이어|전시회|박람회|무역|KOTRA|코트라|현지")
OVX = re.compile(r"수출|해외|글로벌|쇼피|라자다|큐텐|아마존|틱톡|동남아|중화권|대만|홍콩|중국|역직구|바이어|전시회|박람회|무역|KOTRA|코트라")
AI = re.compile(r"AI ?(훈련|교육|활용|홍보|맞춤|솔루션|콘텐츠|컨텐츠)|소상공인.*(AI|인공지능|교육|디지털)|생성형|중소기업.*AI")
ONLINE = re.compile(r"라이브커머스|홈쇼핑|판판|소담스퀘어|소상공인.*(온라인|쇼핑몰|판로)|크라우드펀딩")
SBIZ = re.compile(r"소상공인.*(바우처|정책자금|통합|비즈플러스|고용보험|경영안정|건강|립스|지원사업)|1인 ?(기업|자영업)")
CAPITAL = re.compile(r"서울|경기|인천")
LOCAL = re.compile(r"전주|울산|대구|부산|대전|광주|강원|제주|전북|전남|경북|경남|충북|충남|세종|과천|\S+시 ")


def get(url):
    r = S.get(url, timeout=30)
    r.raise_for_status()
    return BeautifulSoup(r.text, "html.parser")


PARTNER = re.compile(r"(수행기관|수행사|전문기관|운영기관|공급기업|공급기관|컨설턴트|전문가|파트너|위탁사업자).*(모집|공모|등록|선정)")
PTOPIC = re.compile(r"수출|해외|글로벌|온라인|판로|쇼핑몰|커머스|소상공인|바우처|전시|마케팅|컨설팅")


def group(t):
    for g, rx in (("수행기관 모집", None), ("쇼피·해외판매", SELL), ("해외 진출", EXPORT), ("AI·교육", AI), ("온라인 판로", ONLINE), ("소상공인 지원", SBIZ)):
        if (PARTNER.search(t) and PTOPIC.search(t)) if rx is None else rx.search(t):
            return g


def bizinfo():
    rows, seen = [], set()
    for p in range(1, 150):
        got = 0
        for r in get(f"{BIZ}selectSIIA200View.do?schEndAt=N&rows=15&cpage={p}").select("table tbody tr"):
            td = r.find_all("td")
            a = r.find("a", href=re.compile("pblancId="))
            if not a or len(td) < 7:
                continue
            pid = re.search(r"pblancId=(\w+)", a["href"]).group(1)
            if pid in seen:
                continue
            seen.add(pid)
            got += 1
            t = a.get_text(" ", strip=True)
            m = re.match(r"\[([^\]]+)\]", t)
            body = t[m.end():] if m else t
            if m and not CAPITAL.search(m.group(1)) or not m and LOCAL.search(t) or SKIP.search(t):
                continue
            g = group(body)
            if not g:
                continue
            period = re.sub(r"\s+", " ", td[3].get_text(" ", strip=True))
            ds = re.findall(r"\d{4}-\d{2}-\d{2}", period)
            if ds and ds[-1] < TODAY.isoformat():
                continue
            rows.append({"group": g, "scope": "해외" if g in ("쇼피·해외판매", "해외 진출") or OVX.search(t) else "국내", "title": t, "agency": td[5].get_text(strip=True), "region": m.group(1) if m else "전국",
                         "period": period, "deadline": ds[-1] if ds else "", "posted": td[6].get_text(strip=True),
                         "source": "기업마당", "link": f"{BIZ}selectSIIA200Detail.do?pblancId={pid}"})
        if not got:
            break
    if len(seen) < 50:
        raise ValueError("기업마당 목록을 읽지 못함")
    return rows


def edu():
    url, rows, n = "https://edu.sbiz.or.kr/edu/main/main.do", {}, 0
    for a in get(url).find_all("a"):
        m = re.match(r"접수중 (.+?) 교육기간 (\S+) ~ (\S+) 교육지역 (.+?) 교육비용 (.+)", a.get_text(" ", strip=True))
        if not m:
            continue
        n += 1
        t = re.split(r" (?:상생협업교육|경영개선교육|전용교육장) ", m[1])[0].replace("？", "-")
        if m[3] >= TODAY.isoformat() and re.search(r"AI|커머스|온라인|해외|수출|마케팅", t):
            rows[t] = {"group": "AI·교육", "scope": "해외" if OVX.search(t) else "국내", "title": t, "agency": "소상공인시장진흥공단", "region": m[4], "deadline": m[2],
                       "period": f"교육일 {m[2]} · {m[5]}", "posted": "", "source": "지식배움터", "link": url}
    if not n:
        raise ValueError("지식배움터 과정을 읽지 못함")
    return list(rows.values())


def shopee():
    rows, n = {}, 0
    for a in get("https://shopee.kr/blog/").select('a[href*="detail.php?seq="]'):
        m = re.search(r"(\d{4})\.(\d{2})\.(\d{2}) (.+)", a.get_text(" ", strip=True))
        if not m:
            continue
        n += 1
        d = date(int(m[1]), int(m[2]), int(m[3]))
        t = m[4].split(" #")[0]
        k = re.match(r"\[[^\]]+\][^\[]*", t)
        t = (k[0] if k else t).strip()[:80]
        if d >= TODAY - timedelta(days=30) and re.search(r"웨비나|세미나|모집|지원사업|교육", t):
            rows[a["href"]] = {"group": "쇼피·해외판매", "scope": "해외", "title": t, "agency": "쇼피코리아", "region": "온라인", "deadline": "",
                               "period": "마감 여부 확인 필요", "posted": d.isoformat(), "source": "쇼피코리아",
                               "link": "https://shopee.kr" + a["href"]}
    if not n:
        raise ValueError("쇼피 블로그를 읽지 못함")
    return list(rows.values())


old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {"rows": []}
rows, failed = [], []
for name, fn in (("기업마당", bizinfo), ("지식배움터", edu), ("쇼피코리아", shopee)):
    try:
        got = fn()
    except Exception as e:
        failed.append(name)
        print("실패:", name, e)
        got = [r for r in old["rows"] if r["source"] == name and (not r["deadline"] or r["deadline"] >= TODAY.isoformat())]
    print(name, len(got))
    rows += got
if len(failed) == 3:
    sys.exit(1)
rows.sort(key=lambda r: (r.get("scope") != "해외", r["deadline"] or "9999", r["group"]))
OUT.write_text(json.dumps({"updated": TODAY.isoformat(), "failed": failed, "rows": rows}, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
