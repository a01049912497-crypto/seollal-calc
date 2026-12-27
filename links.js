/*
 * 2027 설 차례상·명절 선물 예산 계산기 — 쿠팡 파트너스 링크 모음 (이 파일 1개만 고치면 됩니다)
 *
 * 2026-12-27 사용자가 만든 쿠팡 파트너스 단축 URL(link.coupang.com/a/...) 10개를
 *   품목 7개(사과·배·동태·조기·소고기 설도·소고기 양지·떡국떡) + 선물세트 3카드에 넣었고,
 *   나머지 18개 품목은 기본값인 쿠팡 검색결과 주소(https://www.coupang.com/np/search?q=...)를 그대로 씁니다.
 *
 * ▶ 단축 URL로 바꾸는 법 (1분)
 *   1. 쿠팡 파트너스에서 상품/링크를 만들고 단축 URL(https://link.coupang.com/a/XXXX)을 복사합니다.
 *   2. 아래 partners 안의 해당 key 오른쪽 값만 그 주소로 바꿔 주세요. 예:
 *        'item:apple': 'https://link.coupang.com/a/abcd1234',
 *        'gift:mid':   'https://link.coupang.com/a/efgh5678',
 *   3. 저장하면 끝. index.html·app.js는 고칠 필요 없습니다.
 *   (키를 지우면 app.js가 자동으로 검색 URL로 대신 채웁니다.)
 *
 * 키 이름
 *   item:<품목 id>  — 장보기 체크리스트의 「쿠팡 최저가」 링크 (25개)
 *   gift:low / gift:mid / gift:high — 명절 선물세트 3카드 (3만 원 이하 / 5만 원대 / 10만 원 이상)
 *
 * 쿠팡 파트너스 링크는 rel="sponsored noopener" + target="_blank"로 열고,
 * 클릭하면 GA4 partner_click 이벤트(data-partner = key)를 보냅니다.
 */
(function (root, factory) {
  var links = factory();
  if (typeof module === 'object' && module.exports) module.exports = links;
  root.SEOLLAL_LINKS = links;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SEARCH_BASE = 'https://www.coupang.com/np/search?q=';

  function search(query) {
    return SEARCH_BASE + encodeURIComponent(query);
  }

  /* key → 쿠팡 URL (기본값: 검색결과) */
  var partners = {
    /* ---- 장보기 체크리스트 25품목 ---- */
    'item:apple':           'https://link.coupang.com/a/jO2b9Qj4i4',
    'item:pear':            'https://link.coupang.com/a/jO2dek80vA',
    'item:jujube':          search('대추'),
    'item:chestnut':        search('밤'),
    'item:dried-persimmon': search('곶감'),
    'item:cabbage':         search('배추'),
    'item:radish':          search('무'),
    'item:spinach':         search('시금치'),
    'item:zucchini':        search('애호박'),
    'item:bracken':         search('고사리'),
    'item:pollack':         'https://link.coupang.com/a/jO2d06SR9o',
    'item:croaker':         'https://link.coupang.com/a/jO2fVdIzLM',
    'item:dried-pollack':   search('북어'),
    'item:beef-sirloin':    'https://link.coupang.com/a/jO2gJqypj2',
    'item:beef-brisket':    'https://link.coupang.com/a/jO2icvYX4S',
    'item:pork-shoulder':   search('돼지고기 앞다리살'),
    'item:egg':             search('계란 10구'),
    'item:tteokguk-tteok':  'https://link.coupang.com/a/jO2i4TMOxU',
    'item:pyeon-tteok':     search('편떡'),
    'item:tofu':            search('두부'),
    'item:flour':           search('밀가루'),
    'item:cheongju':        search('청주'),
    'item:sikhye':          search('식혜'),
    'item:yakgwa':          search('약과'),
    'item:sanja':           search('산자'),

    /* ---- 명절 선물세트 3카드 ---- */
    'gift:low':             'https://link.coupang.com/a/jO18JTMNJQ',
    'gift:mid':             'https://link.coupang.com/a/jO2aDINiBo',
    'gift:high':            'https://link.coupang.com/a/jO2br5mEfc'
  };

  /* 등록되지 않은 key는 검색어를 그대로 써서 검색결과로 보낸다 */
  function get(key) {
    if (Object.prototype.hasOwnProperty.call(partners, key) && partners[key]) return partners[key];
    var q = String(key || '').replace(/^item:/, '').replace(/^gift:/, '');
    return search(q);
  }

  return {
    searchBase: SEARCH_BASE,
    search: search,
    partners: partners,
    keys: Object.keys(partners),
    get: get
  };
});
