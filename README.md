# 2027 설 차례상·명절 선물 예산 계산기

땅끝 청년어부 생존 노트(`https://blog.naver.com/vinza99`)의 무료 웹 계산기 **4탄**.
1·2·3탄과 같은 순수 HTML/CSS/JS 정적 파일 구조로, **서버비 0원(GitHub Pages)** 배포를 전제로 한다.
입력값은 브라우저 안에서만 계산하고 서버로 보내지 않는다. 외부에서 불러오는 것은 글꼴(Google Fonts `Noto Serif KR`, jsDelivr `Pretendard Variable`), 쿠팡 파트너스 다이나믹 배너(`https://ads-partners.coupang.com/g.js`), Google 태그(GA4 `G-Y04ZNLBHTT`)뿐이다.
쿠팡 파트너스 링크를 누르면 GA4 `partner_click` 이벤트(`partner_key`, `link_url`, `link_text`, `page_path`)를 보낸다.

- 기준 확인일: **2026-12-27**
- 가격 출처: **aT 2026년 설 차례상 차림비용 조사** (2026-02-06 기준, 2026-02-07 배포) 붙임 표의 품목별 평균가 — **2027년 설 조사가 아님**
- 2027년 설날: **2027-02-07(일)** · 연휴 2/6(토)~2/9(화) (2/9는 대체공휴일) · D-Day 배지 자동 계산
- 상태: **GitHub Pages 배포 완료** — https://a01049912497-crypto.github.io/seollal-calc/ (허브 4탄 카드·사이트맵 등록, 2026-12-27)

## 파일 구성

```
web-tools/seollal-calc/
├── index.html              ← 페이지 본체 (SEO·OG 메타, JSON-LD WebApplication+FAQPage, GA4, 정적 마크업, #guide SEO 본문)
├── styles.css              ← 모던 한지 #F8F5EE · 먹색 #1C222D · 주홍 #8F2D27 · 딥 포레스트 #235D4B, 모바일 390px 우선 + 가이드/비교표/FAQ 스타일
├── data.js                 ← 품목·가격·인원 배수·모드·선물 등급·메타 (가격은 이 파일만 고치면 됨)
├── links.js                ← 쿠팡 파트너스 링크 28개(품목 25 + 선물 3) 전부 분리 — 단축 URL 10개 적용, 나머지 18개는 검색 URL
├── app.js                  ← 계산 로직(순수 함수, Node에서도 require) + UI 바인딩
├── tests/unit.test.js      ← Node 단위 테스트 101건 (외부 의존성 0)
├── tests/run_tests.py      ← node 테스트 호출 + Playwright UI·레이아웃 테스트 75건 + 스크린샷 재생성
├── tests/last-run.txt      ← 마지막 실행 로그
├── screenshots/            ← desktop-1280-top.png · desktop-1280-guide.png · mobile-390-top.png · mobile-390-checklist.png · mobile-390-guide.png
├── robots.txt / sitemap.xml / .nojekyll / README.md
```

## 로컬 실행·검증

```bash
cd web-tools/seollal-calc
python3 -m http.server 8080          # http://127.0.0.1:8080/index.html

# 1) Node 단위 테스트 (101건). 이 환경은 node가 PATH에 없어 pip 패키지 nodejs 바이너리를 쓴다.
/workspace/.local/lib/python3.12/site-packages/nodejs/bin/node tests/unit.test.js
#    node가 PATH에 있으면: node tests/unit.test.js

# 2) Playwright UI 검증 (75건 = node 1건 포함) + 스크린샷 5장 재생성
LD_LIBRARY_PATH=/workspace/.pw_deps/usr/lib/x86_64-linux-gnu \
PLAYWRIGHT_BROWSERS_PATH=/workspace/.pw_browsers \
python3 tests/run_tests.py
```

최근 실행 결과: **Node 단위 테스트 101개 통과 / 0개 실패**, **Playwright 75개 통과 / 0개 실패**,
전체 콘솔 오류 0건, 페이지 오류 0건, 모바일 390px·데스크톱 1280px 가로 넘침 0px.

## 데이터 — aT 2026년 설 차례상 차림비용 조사 (2026-02-06 기준)

출처: aT 보도자료 「올해 4인 가족 설 차례상 차림비용 20만 3천원 선」(2026-02-07) 붙임 「2026년 설 차례상 차림비용 조사결과」
— https://www.at.or.kr/article/apko362000/view.action?articleId=51586 · KAMIS 원문 https://www.kamis.or.kr/customer/trend/peakseason_info/peakseason_info.do?action=detail&brdctsno=467816
전국 23개 지역 · 전통시장 17곳 · 대형유통업체 36곳 · 4인 가족 · 24개 품목(소고기는 설도·양지 2줄).

**공식 합계와 품목별 25줄 합계가 정확히 일치한다(단위: 원).**

| aT 공식 발표 | 전통시장 | 대형유통업체 | 전체 평균 |
|---|---:|---:|---:|
| 4인 · 24품목 | **185,313** | **227,876** | 202,691 |
| 품목별 25줄 합계(계산기 기본값) | **185,313** ✓ | **227,876** ✓ | — |
| 최저가 조합(품목마다 싼 곳) | **174,091** | | |

| 분류(화면) | aT 분류 | 품목(단위) | 전통시장 | 대형마트 |
|---|---|---|---:|---:|
| 과일 | 과일류·임산물 | 사과(5개) | 15,722 | 12,922 |
| | | 배(3개) | 11,094 | 8,024 |
| | | 대추(200g) | 4,120 | 4,383 |
| | | 밤(1kg) | 9,229 | 9,433 |
| | | 곶감(9개) | 8,386 | 9,661 |
| 채소 | 채소류·임산물 | 배추(300g) | 518 | 436 |
| | | 무(1개) | 2,390 | 1,731 |
| | | 시금치(400g) | 3,228 | 5,236 |
| | | 애호박(1개) | 2,319 | 2,510 |
| | | 고사리(400g) | 6,565 | 15,892 |
| 수산 | 수산물 | 동태(800g) | 7,447 | 11,504 |
| | | 조기(3마리) | 6,360 | 4,416 |
| | | 북어(1마리) | 4,984 | 6,469 |
| 축산 | 축산물 | 소고기 설도(900g, 산적용) | 38,997 | 52,200 |
| | | 소고기 양지(400g, 탕국용) | 20,668 | 34,612 |
| | | 돼지고기 앞다리(300g) | 4,602 | 4,338 |
| | | 계란(10구) | 2,060 | 1,780 |
| 전/떡 | 가공식품 | 떡국떡(1kg) | 6,293 | 5,471 |
| | | 편떡(400g) | 3,954 | 7,327 |
| | | 두부(2모) | 3,843 | 6,407 |
| | | 밀가루(1kg) | 1,974 | 1,686 |
| 기타 | 가공식품 | 청주(700ml) | 5,613 | 4,600 |
| | | 식혜(1.5L) | 5,034 | 5,109 |
| | | 약과(1상자) | 4,500 | 4,950 |
| | | 산자(1봉지) | 5,413 | 6,779 |

- 대형마트가 싼 품목 10개(배추·무·사과·배·돼지고기 앞다리·계란·조기·떡국떡·밀가루·청주) / 전통시장이 싼 줄 15개(소고기 설도·양지를 1품목으로 세면 14개) — aT 발표(14 대 10)와 일치.
- 축산물(소고기·돼지고기·계란)은 축산물품질평가원 조사가격을 aT가 활용한 값.
- 분류는 화면 편의상 6개(과일·채소·수산·축산·전/떡·기타)로 묶었다. aT 원표는 채소류·과일류·축산물·수산물·임산물·가공식품 6분류이고, 임산물(고사리·대추·밤·곶감)을 고사리는 채소, 나머지는 과일로 나눠 담았다. 소계는 위 표로 따로 계산할 수 있다.
- **2027년 설 조사는 설 약 2주 전(2027년 1월 하순) 발표 예정.** 나오면 `data.js`의 `items`·`meta.survey`와 테스트 기대값만 바꾸면 된다.

### 추정·참고값 (공식 수치는 아님 — 화면에도 그렇게 표시)

| 항목 | 값 | 근거 |
|---|---|---|
| 인원 배수 | 2명 ×0.7 · 4명 ×1.0 · 6명 ×1.3 | aT가 4인 기준이라 완만하게 조정한 참고 배수 |
| 간단하게 | 9품목 · 배수 ×1.0 | 성균관의례정립위원회 「함께하는 설 차례 간소화」(2023-01-16) 9가지 음식(떡국·나물·구이·김치·술·과일 4종)을 aT 품목 9개로 매핑 — 떡국떡·시금치·소고기 설도·배추·청주·사과·배·대추·곶감. 과일 종류는 정해진 것이 없어(4~6가지) 4종으로 맞춤. 4인 기준 시장 93,971원 / 마트 102,933원 / 최저가 86,184원 |
| 푸짐하게 | 24품목 ×1.25 + 선물세트 예산 | 품목별 `⌈단가×1.25⌉` 합(4인 시장 231,645원) + 선물 예산 |
| 선물세트 예산 | 실속 30,000 · 무난 50,000 · 부모님 100,000원 × 세트 수(1~4) | 온라인 시세를 본 **예산 기준 금액**이며 실제 판매가가 아님. 기본값은 '무난 5만 원 × 1세트' |
| 최저가 조합 | 품목마다 `min(전통시장, 대형마트)` | 4인 24품목 174,091원 |

### 계산식

```
품목 금액 = round(구매처 단가 × 인원 배수 × 모드 배수)          원 단위 반올림
총액     = 담은(체크된) 품목 금액의 합 + 선물세트 예산(푸짐하게만)
1인당    = round(총액 ÷ 인원)
최저가 조합 = 품목마다 전통시장·대형마트 중 싼 단가(수정값 반영)로 합산
절약 배지 = 고른 구매처와 다른 구매처의 차이 (예: 시장 185,313 vs 마트 227,876 → 42,563원 · 18.7%)
```

## 화면·기능 메모

- **버튼 3줄(입력 칸 없음)**: ① 몇 명? 2/4/6명 → ② 얼마나 차릴래? 간단하게(9품목)·보통(24품목)·푸짐하게(×1.25+선물) → ③ 어디서 살래? 전통시장·대형마트·최저가 조합. 누르면 결과 카드가 즉시 갱신(숫자 카운트 애니메이션, `prefers-reduced-motion` 존중).
- **결과 히어로 카드**: 예상 총액 · 1인당 분담금 · 담은 품목 수 · 절약 배지(초록 `is-save` / 주홍 `is-warn` / 회색 `is-same`) · 가로 비교 막대 3줄(최저 조합에 '최저' 태그) · 내역 한 줄 · `카톡·문자 정산 복사`(클립보드 + 토스트) · `CSV 장보기표 저장`(UTF-8 BOM, 엑셀 한글 안 깨짐).
- **접이식 장보기 체크리스트(기본 접힘)**: 6분류 · 25줄. 체크박스(해제 시 금액 즉시 제외 + 분류 소계 갱신) · 단위 · 현재 구매처 기준 금액 · 다른 구매처 비교 한 줄 · `쿠팡 최저가 →`(`target="_blank" rel="sponsored noopener"`). **단가 수정은 가격 숫자를 누를 때만** 인라인 입력이 열림(Enter·blur 커밋, Esc 취소, 100~9,999,999원만 허용, '수정됨' 배지 + '되돌리기'). `초기화`는 기본 상태로 복원.
- **localStorage 자동 저장**: 키 `seollal-calc-v1` — 인원·모드·구매처·선물 등급·세트 수·체크 상태·단가 수정값. 새로고침 후 복원, 값이 깨져 있으면 `normalizeState`가 버린다. 모드를 바꾸면 체크리스트는 그 모드 기본값으로 돌아간다.
- **명절 선물세트 3카드(광고)**: 3만 원 이하 실속 / 5만 원대 무난 / 10만 원 이상 부모님용. `쿠팡 최저가 보기 →`(`data-partner="gift:low|mid|high"`) + `이 예산으로 계산에 넣기`(누르면 푸짐하게 모드 + 그 등급으로 바꾸고 결과로 스크롤).
- **쿠팡 파트너스 대가성 고지**: 페이지 최상단 `.partner-disclosure`(앰버 톤) — "이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다."
- **쿠팡 다이나믹 배너**: 결과·체크리스트·선물·팁 아래 `.partner-banner`에 1개 인스턴스(`id 1072991`, `trackingCode AF3423654`, 320×140 carousel).
- **절약 팁**: 2027 설 전통시장 온누리상품권 환급(잠정 — aT 용역 공고 2026-12-17: 2027-02-01~05, 750개소 잠정, 최대 30%, 농축산물·수산물 각 1만/2만 원 구간) · 디지털 온누리상품권 2027년 개편(구매 5% + 명절 환급 10% → 최대 15%, 중기부 2026-12-23) · 품목별 싼 곳 14 대 10 · 설날 2/7·연휴 2/6~2/9.
- **모바일 390px**: 첫 화면에 히어로 + 버튼 3줄 + 하단 미니바(예상 총액·결과 보기)가 모두 들어오고, 결과 카드가 화면 위쪽에 들어오면 미니바가 사라진다. 데스크톱 1280px은 선택(왼쪽 440px)·결과(오른쪽) 2단.
- SEO: title·description·keywords·og·twitter·canonical(`https://a01049912497-crypto.github.io/seollal-calc/`)·JSON-LD(`WebApplication` + `FAQPage` 5문항)·파비콘(SVG data URI)·Google/Naver 소유권 확인 메타. `og:image`는 1200×630 커버를 올린 뒤 넣는다.
- **2027 설 차례상 가이드 (`#guide`, 계산기·체크리스트 바로 아래)**: 계산 기준 · 전통시장 vs 대형마트 품목 비교표(8줄+합계) · 활전복 선물세트 미수별 무게표(8/10/12/15/20미 → 약 125/100/83/67/50g) · FAQ 5개(`<details>`, 답 접힘) · 공식 출처 8개(aT·KAMIS·국립수산과학원·수산물안전정보서비스·해양수산부·성균관·우주항공청·인터넷우체국). 본문 1,798자(공백 제외 1,393자), FAQPage JSON-LD 문구는 화면 FAQ와 일치. 표는 390px에서도 넘침 없이 들어간다.

## links.js — 쿠팡 파트너스 단축 URL로 바꾸기 (1분)

2026-12-27 사용자가 만든 쿠팡 파트너스 단축 URL(`https://link.coupang.com/a/...`) **10개**를 넣었다.

| key | 단축 URL | 연결 검색어 |
|---|---|---|
| `gift:low` | `https://link.coupang.com/a/jO18JTMNJQ` | 설날 선물세트 3만원대 |
| `gift:mid` | `https://link.coupang.com/a/jO2aDINiBo` | 설날 선물세트 5만원대 |
| `gift:high` | `https://link.coupang.com/a/jO2br5mEfc` | 한우 과일 설날 선물세트 10만원대 |
| `item:apple` | `https://link.coupang.com/a/jO2b9Qj4i4` | 사과 |
| `item:pear` | `https://link.coupang.com/a/jO2dek80vA` | 배 |
| `item:pollack` | `https://link.coupang.com/a/jO2d06SR9o` | 동태 |
| `item:croaker` | `https://link.coupang.com/a/jO2fVdIzLM` | 조기 |
| `item:beef-sirloin` | `https://link.coupang.com/a/jO2gJqypj2` | 소고기 설도 산적 |
| `item:beef-brisket` | `https://link.coupang.com/a/jO2icvYX4S` | 소고기 양지 국거리 |
| `item:tteokguk-tteok` | `https://link.coupang.com/a/jO2i4TMOxU` | 떡국떡 |

나머지 18개 품목은 기본값인 **쿠팡 검색결과 주소**(`https://www.coupang.com/np/search?q=...`)를 그대로 쓴다.
`links.js`의 `partners` 객체에서 해당 key 값만 `https://link.coupang.com/a/XXXX`로 바꾸면 끝(다른 파일은 고칠 필요 없음).

키를 지우면 `LINKS.get(key)`가 검색어로 대신 채운다. 클릭 추적은 `a[data-partner]` 위임이라 href를 바꿔도 그대로 `partner_click`이 나간다.

## 배포·남은 일

1. ~~GitHub `seollal-calc` 저장소 배포·Pages 켜기~~ — 완료(2026-12-27). `index.html`, `styles.css`, `data.js`, `links.js`, `app.js`, `robots.txt`, `sitemap.xml`, `.nojekyll`, `README.md`만 올림(`tests/`·`screenshots/`는 로컬 전용).
2. ~~허브 `web-tools/hub/index.html` 4탄 카드·`sitemap.xml` 갱신~~ — 완료(2026-12-27).
3. ~~`links.js` 단축 URL 교체~~ — 10개 반영(2026-12-27), 나머지 18개 대기.
4. Search Console·네이버 서치어드바이저에 `https://a01049912497-crypto.github.io/seollal-calc/sitemap.xml` 제출.
5. 블로그 「땅끝 청년어부 생존 노트」 소개글·상단 고정 「무료 계산기 모음」 공지에 4탄 링크 추가.
6. 2027년 설 aT 조사가 나오면(2027년 1월 하순) `data.js` 가격·`meta.survey`·화면 문구의 "2026년 설 조사" 표기와 테스트 기대값을 갱신한다.

## 해마다 갱신하는 법

- `data.js`: `items`(단가), `meta.survey`(조사일·공식 합계), `meta.seollal`(설날·연휴), `meta.disclosureDate`.
- `index.html`: `<title>`·description·힌트 문구의 연도 표기, 푸터 기준일, `#guide` 본문과 FAQPage JSON-LD의 날짜·금액·택배 마감 문구.
- `app.js`: `SEOLLAL_TIME = new Date(2027, 1, 7)`.
- `tests/unit.test.js`·`tests/run_tests.py`: 합계 기대값·D-Day 기대 날짜.
