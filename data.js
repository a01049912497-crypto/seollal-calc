/*
 * 2027 설 차례상·명절 선물 예산 계산기 — 품목·가격 데이터
 * 땅끝 청년어부 생존 노트 — https://blog.naver.com/vinza99
 *
 * [가격 출처]
 * 한국농수산식품유통공사(aT) 보도자료 「올해 4인 가족 설 차례상 차림비용 20만 3천원 선」 (2026-02-07 배포,
 * 2026-02-06 기준 조사) 붙임 「2026년 설 차례상 차림비용 조사결과」 표를 그대로 옮겼다.
 *   - 전국 23개 지역 · 전통시장 17곳 · 대형유통업체 36곳 · 4인 가족 기준 24개 품목(소고기는 설도·양지 2줄)
 *   - 공식 합계: 전통시장 185,313원 / 대형유통업체 227,876원 / 전체 202,691원
 *   - 품목별 25줄 합계도 위 공식 합계와 정확히 일치한다(테스트 tests/unit.test.js에서 고정).
 *   - 축산물(소고기·돼지고기·계란)은 축산물품질평가원 조사가격을 aT가 활용한 값이다.
 *
 * [주의]
 * 2026년 설 조사가이며, 2027년 설 조사(설 약 2주 전인 2027년 1월 하순 발표 예상)로 갱신되기 전까지의
 * 예산 참고값이다. 실제 시세는 지역·시기·크기·등급에 따라 다르다.
 *
 * [브라우저·Node 양쪽에서 로드]
 *   - 브라우저: <script src="data.js"></script> → window.SEOLLAL_DATA
 *   - Node:     require('./data.js')
 */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  root.SEOLLAL_DATA = data;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var items = [
    /* ---------- 과일 (과일류 + 임산물 대추·밤·곶감) ---------- */
    { id: 'apple',           cat: 'fruit',   name: '사과',            unit: '5개',    market: 15722, mart: 12922, search: '사과' },
    { id: 'pear',            cat: 'fruit',   name: '배',              unit: '3개',    market: 11094, mart: 8024,  search: '배' },
    { id: 'jujube',          cat: 'fruit',   name: '대추',            unit: '200g',   market: 4120,  mart: 4383,  search: '대추' },
    { id: 'chestnut',        cat: 'fruit',   name: '밤',              unit: '1kg',    market: 9229,  mart: 9433,  search: '밤' },
    { id: 'dried-persimmon', cat: 'fruit',   name: '곶감',            unit: '9개',    market: 8386,  mart: 9661,  search: '곶감' },

    /* ---------- 채소·나물 ---------- */
    { id: 'cabbage',         cat: 'veg',     name: '배추',            unit: '300g',   market: 518,   mart: 436,   search: '배추' },
    { id: 'radish',          cat: 'veg',     name: '무',              unit: '1개',    market: 2390,  mart: 1731,  search: '무' },
    { id: 'spinach',         cat: 'veg',     name: '시금치',          unit: '400g',   market: 3228,  mart: 5236,  search: '시금치' },
    { id: 'zucchini',        cat: 'veg',     name: '애호박',          unit: '1개',    market: 2319,  mart: 2510,  search: '애호박' },
    { id: 'bracken',         cat: 'veg',     name: '고사리',          unit: '400g',   market: 6565,  mart: 15892, search: '고사리' },

    /* ---------- 수산 ---------- */
    { id: 'pollack',         cat: 'seafood', name: '동태',            unit: '800g',   market: 7447,  mart: 11504, search: '동태' },
    { id: 'croaker',         cat: 'seafood', name: '조기',            unit: '3마리',  market: 6360,  mart: 4416,  search: '조기' },
    { id: 'dried-pollack',   cat: 'seafood', name: '북어',            unit: '1마리',  market: 4984,  mart: 6469,  search: '북어' },

    /* ---------- 축산 (축산물품질평가원 조사가격 활용) ---------- */
    { id: 'beef-sirloin',    cat: 'meat',    name: '소고기 설도',     unit: '900g',   market: 38997, mart: 52200, search: '소고기 설도 산적', note: '산적용' },
    { id: 'beef-brisket',    cat: 'meat',    name: '소고기 양지',     unit: '400g',   market: 20668, mart: 34612, search: '소고기 양지 국거리', note: '탕국용' },
    { id: 'pork-shoulder',   cat: 'meat',    name: '돼지고기 앞다리', unit: '300g',   market: 4602,  mart: 4338,  search: '돼지고기 앞다리살' },
    { id: 'egg',             cat: 'meat',    name: '계란',            unit: '10구',   market: 2060,  mart: 1780,  search: '계란 10구' },

    /* ---------- 전·떡 ---------- */
    { id: 'tteokguk-tteok',  cat: 'tteok',   name: '떡국떡',          unit: '1kg',    market: 6293,  mart: 5471,  search: '떡국떡' },
    { id: 'pyeon-tteok',     cat: 'tteok',   name: '편떡',            unit: '400g',   market: 3954,  mart: 7327,  search: '편떡' },
    { id: 'tofu',            cat: 'tteok',   name: '두부',            unit: '2모',    market: 3843,  mart: 6407,  search: '두부' },
    { id: 'flour',           cat: 'tteok',   name: '밀가루',          unit: '1kg',    market: 1974,  mart: 1686,  search: '밀가루' },

    /* ---------- 기타 (가공식품) ---------- */
    { id: 'cheongju',        cat: 'etc',     name: '청주',            unit: '700ml',  market: 5613,  mart: 4600,  search: '청주' },
    { id: 'sikhye',          cat: 'etc',     name: '식혜',            unit: '1.5L',   market: 5034,  mart: 5109,  search: '식혜' },
    { id: 'yakgwa',          cat: 'etc',     name: '약과',            unit: '1상자',  market: 4500,  mart: 4950,  search: '약과' },
    { id: 'sanja',           cat: 'etc',     name: '산자',            unit: '1봉지',  market: 5413,  mart: 6779,  search: '산자' }
  ];

  return {
    meta: {
      title: '2027 설 차례상·명절 선물 예산 계산기',
      siteUrl: 'https://a01049912497-crypto.github.io/seollal-calc/',
      blogUrl: 'https://blog.naver.com/vinza99',
      seollal: {
        date: '2027-02-07',
        label: '2027년 설날',
        weekday: '일',
        holidayStart: '2027-02-06',
        holidayEnd: '2027-02-09',
        holidayNote: '2/6(토)~2/9(화) 4일 · 2/9는 설날 대체공휴일'
      },
      survey: {
        name: '2026년 설 차례상 차림비용 조사',
        agency: '한국농수산식품유통공사(aT)',
        surveyedAt: '2026-02-06',
        publishedAt: '2026-02-07',
        familyBase: 4,
        itemCount: 24,      /* aT 공식 품목 수: 소고기(설도·양지)를 1품목으로 셈 → 표는 25줄 */
        rowCount: 25,
        regionCount: 23,
        marketCount: 17,
        martCount: 36,
        official: { market: 185313, mart: 227876, all: 202691 },
        marketCheaper: 14,
        martCheaper: 10,
        note: '2027년 설 조사는 설 약 2주 전(2027년 1월 하순) 발표 예정 — 그 전까지는 2026년 설 조사가를 예산 참고값으로 씁니다.'
      },
      disclosureDate: '2026-12-27',
      officialUrls: {
        atPress: 'https://www.at.or.kr/article/apko362000/view.action?articleId=51586',
        kamis: 'https://www.kamis.or.kr/customer/trend/peakseason_info/peakseason_info.do?action=detail&brdctsno=467816'
      }
    },

    /* 인원 배수 — aT 조사가 4인 기준이므로 2인·6인은 참고 배수로 조정(정비례 아님) */
    people: {
      2: { label: '2명', factor: 0.7, hint: '2명 · 조사 기준(4인)의 0.7배' },
      4: { label: '4명', factor: 1.0, hint: '4명 · aT 조사 기준 그대로(1.0배)' },
      6: { label: '6명', factor: 1.3, hint: '6명 · 조사 기준(4인)의 1.3배' }
    },

    /* 상차림 모드 — mult는 품목 수량 배수 */
    modes: {
      simple: { label: '간단하게', short: '간단하게', sub: '9품목', mult: 1.0, count: 9 },
      normal: { label: '보통',     short: '보통',     sub: '24품목', mult: 1.0, count: 25 },
      rich:   { label: '푸짐하게', short: '푸짐하게', sub: '×1.25 + 선물', mult: 1.25, count: 25 }
    },

    /* 간단하게 = 성균관의례정립위원회 「함께하는 설 차례 간소화」(2023-01-16) 9가지 음식을 aT 조사 품목에 맞춘 것
       떡국(떡국떡) · 나물(시금치) · 구이/적(소고기 설도) · 김치(배추) · 술(청주) · 과일 4종(사과·배·대추·곶감)
       과일 종류는 정해진 것이 없어(4~6가지) 사과·배·대추·곶감 4종으로 맞췄다. */
    simpleIds: ['tteokguk-tteok', 'spinach', 'beef-sirloin', 'cabbage', 'cheongju', 'apple', 'pear', 'jujube', 'dried-persimmon'],

    places: {
      market: { label: '전통시장',   short: '전통시장' },
      mart:   { label: '대형마트',   short: '대형마트' },
      best:   { label: '최저가 조합', short: '최저가 조합' }
    },

    /* 명절 선물세트 예산 — 품목별 실판매가가 아니라 '예산 기준 금액'이다. */
    gifts: {
      none: { key: 'none', tag: '선택 안 함', name: '선물 없음',     price: 0,      desc: '차례상만 차려요' },
      low:  { key: 'low',  tag: '실속',     name: '3만 원 이하 실속', price: 30000,  desc: '스팸·참치·오뎅 같은 식품 세트, 소형 견과·과일 구성', fit: '가볍게 마음 전할 때' },
      mid:  { key: 'mid',  tag: '무난',     name: '5만 원대 무난',    price: 50000,  desc: '혼합 식품세트, 사과·배·견과 실속 구성',              fit: '가까운 어른·거래처에' },
      high: { key: 'high', tag: '부모님',   name: '10만 원 이상 부모님용', price: 100000, desc: '한우·굴비·홍삼·프리미엄 견과 구성',             fit: '부모님·윗어른께' }
    },
    giftCounts: [1, 2, 3, 4],

    categories: [
      { id: 'fruit',   name: '과일',  note: '사과·배·대추·밤·곶감' },
      { id: 'veg',     name: '채소',  note: '배추·무·시금치·애호박·고사리' },
      { id: 'seafood', name: '수산',  note: '동태·조기·북어' },
      { id: 'meat',    name: '축산',  note: '소고기·돼지고기·계란' },
      { id: 'tteok',   name: '전/떡', note: '떡국떡·편떡·두부·밀가루' },
      { id: 'etc',     name: '기타',  note: '청주·식혜·약과·산자' }
    ],

    items: items
  };
});
