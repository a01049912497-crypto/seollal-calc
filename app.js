/*
 * 2027 설 차례상·명절 선물 예산 계산기 — app.js
 * 땅끝 청년어부 생존 노트 — https://blog.naver.com/vinza99
 *
 * 외부 라이브러리 없음. data.js(품목·가격) · links.js(쿠팡 파트너스 링크) · app.js 세 파일로 동작한다.
 * 계산 로직은 모두 순수 함수로 분리해 Node 단위 테스트(tests/unit.test.js)에서 그대로 검증한다.
 * 기준 확인일: 2026-12-27 (가격은 aT 2026년 설 차례상 차림비용 조사, 2026-02-06 기준)
 */
(function (global) {
  'use strict';

  var DATA = (typeof SEOLLAL_DATA !== 'undefined' && SEOLLAL_DATA) ? SEOLLAL_DATA
    : (typeof require === 'function' ? require('./data.js') : null);
  var LINKS = (typeof SEOLLAL_LINKS !== 'undefined' && SEOLLAL_LINKS) ? SEOLLAL_LINKS
    : (typeof require === 'function' ? require('./links.js') : null);

  var STORAGE_KEY = 'seollal-calc-v1';
  var CSV_FILENAME = '2027-설-차례상-장보기표.csv';
  var CHANNELS = ['market', 'mart', 'best'];
  var SEOLLAL_TIME = new Date(2027, 1, 7).getTime();   /* 2027-02-07 (로컬 자정) */

  /* =====================================================================
   * 1. 작은 도우미
   * ===================================================================== */
  function fmt(n) {
    var v = Math.round(Number(n) || 0);
    var neg = v < 0;
    var s = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + s;
  }

  /* 소수 첫째 자리까지 백분율 문자열 (예: 18.7) */
  function pct1(part, whole) {
    if (!whole) return '0.0';
    return (Math.round((part / whole) * 1000) / 10).toFixed(1);
  }

  function trimFactor(f) {
    return String(Math.round(f * 1000) / 1000);
  }

  function itemById(id) {
    for (var i = 0; i < DATA.items.length; i++) {
      if (DATA.items[i].id === id) return DATA.items[i];
    }
    return null;
  }

  /* =====================================================================
   * 2. 상태 (기본값 · 저장값 정리)
   * ===================================================================== */
  function checkedPreset(mode) {
    var out = {};
    var simple = mode === 'simple';
    DATA.items.forEach(function (it) {
      out[it.id] = simple ? (DATA.simpleIds.indexOf(it.id) !== -1) : true;
    });
    return out;
  }

  function defaultState() {
    return {
      v: 1,
      people: 4,
      mode: 'normal',
      place: 'market',
      giftTier: 'mid',
      giftCount: 1,
      checked: checkedPreset('normal'),
      overrides: {}
    };
  }

  function isPlainObject(o) {
    return !!o && typeof o === 'object' && !Array.isArray(o);
  }

  /* localStorage에서 읽은(또는 외부에서 넘어온) 값이 이상해도 안전한 상태로 정리한다 */
  function normalizeState(raw) {
    var out = defaultState();
    out.checked = {};
    out.overrides = {};
    if (!isPlainObject(raw)) return defaultState();

    if (raw.people === 2 || raw.people === 4 || raw.people === 6) out.people = raw.people;
    if (raw.mode === 'simple' || raw.mode === 'normal' || raw.mode === 'rich') out.mode = raw.mode;
    if (raw.place === 'market' || raw.place === 'mart' || raw.place === 'best') out.place = raw.place;
    if (typeof raw.giftTier === 'string' && DATA.gifts[raw.giftTier]) out.giftTier = raw.giftTier;
    if (typeof raw.giftCount === 'number' && isFinite(raw.giftCount) && raw.giftCount >= 1 && raw.giftCount <= 4) {
      out.giftCount = Math.round(raw.giftCount);
    }

    var preset = checkedPreset(out.mode);
    var rawChecked = isPlainObject(raw.checked) ? raw.checked : {};
    DATA.items.forEach(function (it) {
      out.checked[it.id] = typeof rawChecked[it.id] === 'boolean' ? rawChecked[it.id] : preset[it.id];
    });

    var rawOv = isPlainObject(raw.overrides) ? raw.overrides : {};
    DATA.items.forEach(function (it) {
      CHANNELS.forEach(function (ch) {
        var k = ch + ':' + it.id;
        var val = rawOv[k];
        if (typeof val === 'number' && isFinite(val) && val >= 100 && val <= 9999999) {
          out.overrides[k] = Math.round(val);
        }
      });
    });
    return out;
  }

  /* =====================================================================
   * 3. 가격 계산 (순수 함수)
   * ===================================================================== */
  function hasOverride(overrides, ch, id) {
    var k = ch + ':' + id;
    return !!(overrides && typeof overrides[k] === 'number');
  }

  /* 구매처별 단가 한 개 — 수정값(overrides[channel:id])이 있으면 그 값, 없으면 aT 조사가
     best(최저가 조합)는 전통시장·대형마트 중 싼 값(수정값 반영) */
  function getUnit(item, ch, overrides) {
    var k = ch + ':' + item.id;
    if (overrides && typeof overrides[k] === 'number' && overrides[k] > 0) return overrides[k];
    if (ch === 'market') return item.market;
    if (ch === 'mart') return item.mart;
    return Math.min(getUnit(item, 'market', overrides), getUnit(item, 'mart', overrides));
  }

  /* 수정값을 빼고 봤을 때의 원래 단가 (되돌리기·중복 수정 판정용) */
  function baseUnit(item, ch, overrides) {
    if (ch === 'market') return item.market;
    if (ch === 'mart') return item.mart;
    return Math.min(getUnit(item, 'market', overrides), getUnit(item, 'mart', overrides));
  }

  function giftAmount(state) {
    if (state.mode !== 'rich') return 0;
    var g = DATA.gifts[state.giftTier];
    if (!g || !g.price) return 0;
    return g.price * state.giftCount;
  }

  function savingsBadge(r) {
    var t = r.totals;
    var p = r.state.place;
    if (p === 'market') {
      if (t.mart > t.market) {
        return { tone: 'save', text: '대형마트보다 ' + fmt(t.mart - t.market) + '원 절약 (' + pct1(t.mart - t.market, t.mart) + '%)' };
      }
      if (t.mart < t.market) return { tone: 'warn', text: '대형마트보다 ' + fmt(t.market - t.mart) + '원 더 비싸요' };
      return { tone: 'same', text: '대형마트와 같은 금액이에요' };
    }
    if (p === 'mart') {
      if (t.market < t.mart) return { tone: 'warn', text: '전통시장보다 ' + fmt(t.mart - t.market) + '원 더 나가요' };
      if (t.market > t.mart) return { tone: 'save', text: '전통시장보다 ' + fmt(t.market - t.mart) + '원 절약' };
      return { tone: 'same', text: '전통시장과 같은 금액이에요' };
    }
    /* best — 최저가 조합 */
    var sM = t.market - t.best;
    var sT = t.mart - t.best;
    if (sM <= 0 && sT <= 0) return { tone: 'same', text: '이미 가장 싼 조합이에요' };
    var parts = [];
    if (sM > 0) parts.push('전통시장보다 ' + fmt(sM) + '원');
    if (sT > 0) parts.push('대형마트보다 ' + fmt(sT) + '원');
    return { tone: 'save', text: parts.join(' · ') + ' 절약' };
  }

  function compute(inputState) {
    var s = normalizeState(inputState);
    var peopleDef = DATA.people[s.people];
    var modeDef = DATA.modes[s.mode];
    var factor = Math.round(peopleDef.factor * modeDef.mult * 10000) / 10000;
    var gift = s.mode === 'rich' ? giftAmount(s) : 0;

    var totals = { market: gift, mart: gift, best: gift };
    var catSums = {};
    DATA.categories.forEach(function (c) { catSums[c.id] = { count: 0, total: 0 }; });

    var lines = [];
    var includedCount = 0;

    DATA.items.forEach(function (item) {
      var units = {
        market: getUnit(item, 'market', s.overrides),
        mart: getUnit(item, 'mart', s.overrides),
        best: getUnit(item, 'best', s.overrides)
      };
      var amounts = {
        market: Math.round(units.market * factor),
        mart: Math.round(units.mart * factor),
        best: Math.round(units.best * factor)
      };
      var checked = !!s.checked[item.id];
      var line = {
        id: item.id,
        cat: item.cat,
        name: item.name,
        unit: item.unit,
        note: item.note || '',
        checked: checked,
        units: units,
        amounts: amounts,
        edited: {
          market: hasOverride(s.overrides, 'market', item.id),
          mart: hasOverride(s.overrides, 'mart', item.id),
          best: hasOverride(s.overrides, 'best', item.id)
        }
      };
      lines.push(line);
      if (checked) {
        includedCount += 1;
        totals.market += amounts.market;
        totals.mart += amounts.mart;
        totals.best += amounts.best;
        if (catSums[item.cat]) {
          catSums[item.cat].count += 1;
          catSums[item.cat].total += amounts[s.place];
        }
      }
    });

    var total = totals[s.place];
    var cheapestKey = 'best';
    if (totals.market <= totals.best && totals.market <= totals.mart) cheapestKey = 'market';
    else if (totals.mart <= totals.best && totals.mart <= totals.market) cheapestKey = 'mart';

    var result = {
      state: s,
      peopleLabel: peopleDef.label,
      modeLabel: modeDef.label,
      placeLabel: DATA.places[s.place].label,
      peopleFactor: peopleDef.factor,
      mult: modeDef.mult,
      factor: factor,
      gift: gift,
      giftTier: s.mode === 'rich' ? DATA.gifts[s.giftTier] : DATA.gifts.none,
      giftCount: s.mode === 'rich' ? s.giftCount : 0,
      itemTotals: {
        market: totals.market - gift,
        mart: totals.mart - gift,
        best: totals.best - gift
      },
      totals: totals,
      total: total,
      perPerson: Math.round(total / s.people),
      includedCount: includedCount,
      lines: lines,
      catSums: catSums,
      cheapestKey: cheapestKey
    };
    result.badge = savingsBadge(result);
    return result;
  }

  /* =====================================================================
   * 4. D-Day · 문구 · CSV
   * ===================================================================== */
  function daysUntilSeollal(now) {
    var d = (now instanceof Date) ? now : new Date(now);
    var today = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    return Math.round((SEOLLAL_TIME - today) / 86400000);
  }

  function ddayLabel(days) {
    if (days > 0) return 'D-' + days;
    if (days === 0) return 'D-DAY';
    return 'D+' + Math.abs(days);
  }

  /* 카톡·문자로 붙여넣을 정산 문구 */
  function buildSummaryText(r, days) {
    var s = r.state;
    var out = [];
    out.push('[2027 설 차례상 예산] ' + r.peopleLabel + ' · ' + r.modeLabel + ' · ' + r.placeLabel);
    out.push('총 ' + fmt(r.total) + '원 (1인당 ' + fmt(r.perPerson) + '원)');
    if (r.gift > 0) {
      out.push('· 차례상 ' + fmt(r.itemTotals[s.place]) + '원 + 선물세트 ' + fmt(r.gift) + '원 (' + r.giftTier.name + ' × ' + r.giftCount + '세트)');
    }
    out.push('전통시장 ' + fmt(r.totals.market) + '원 / 대형마트 ' + fmt(r.totals.mart) + '원 / 최저가 조합 ' + fmt(r.totals.best) + '원');
    out.push('→ ' + r.badge.text);
    out.push('차례상 ' + r.includedCount + '개 품목 · aT 2026년 설 조사(2026-02-06) 기준');
    var tail = [];
    if (typeof days === 'number') tail.push('2027 설날 ' + (days > 0 ? 'D-' + days : days === 0 ? 'D-DAY' : '2월 7일(일)'));
    tail.push(DATA.meta.siteUrl);
    out.push(tail.join(' · '));
    return out.join('\n');
  }

  function csvCell(v) {
    var s = (v === null || v === undefined) ? '' : String(v);
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  /* 장보기표 CSV (UTF-8 BOM — 엑셀에서 한글이 깨지지 않는다) */
  function buildCsv(r) {
    var place = r.state.place;
    var catName = {};
    DATA.categories.forEach(function (c) { catName[c.id] = c.name; });

    var rows = [['구분', '품목', '단위', '포함', '구매처', '기준단가(원)', '적용금액(원)']];

    r.lines.forEach(function (l) {
      var where;
      if (place === 'best') where = l.units.mart < l.units.market ? '대형마트' : '전통시장';
      else where = DATA.places[place].label;
      var name = l.name + (l.note ? ' (' + l.note + ')' : '');
      rows.push([
        catName[l.cat] || '',
        name,
        l.unit,
        l.checked ? '포함' : '제외',
        where,
        l.units[place],
        l.checked ? l.amounts[place] : 0
      ]);
    });

    if (r.gift > 0) {
      rows.push(['선물', '명절 선물세트 예산 (' + r.giftTier.name + ')', r.giftCount + '세트', '포함', '온라인', r.giftTier.price, r.gift]);
    }
    rows.push(['합계', '', '', '', '', '', r.total]);

    return '\uFEFF' + rows.map(function (row) { return row.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }

  /* =====================================================================
   * 5. 내보내기 (Node 테스트 · 콘솔 디버깅용)
   * ===================================================================== */
  var Core = {
    STORAGE_KEY: STORAGE_KEY,
    CSV_FILENAME: CSV_FILENAME,
    DATA: DATA,
    LINKS: LINKS,
    fmt: fmt,
    pct1: pct1,
    trimFactor: trimFactor,
    itemById: itemById,
    checkedPreset: checkedPreset,
    defaultState: defaultState,
    normalizeState: normalizeState,
    getUnit: getUnit,
    baseUnit: baseUnit,
    giftAmount: giftAmount,
    compute: compute,
    savingsBadge: savingsBadge,
    daysUntilSeollal: daysUntilSeollal,
    ddayLabel: ddayLabel,
    buildSummaryText: buildSummaryText,
    csvCell: csvCell,
    buildCsv: buildCsv
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Core;
  if (typeof document === 'undefined') return;
  global.SeollalCalc = Core;

  /* =====================================================================
   * 6. 브라우저 UI
   * ===================================================================== */
  var state = null;
  var current = null;
  var els = {};
  var editingId = null;
  var lastTotalShown = 0;
  var animId = null;
  var toastTimer = null;

  var MODE_HINTS = {
    simple: '성균관의례정립위원회 간소화 상차림(9가지 음식)을 aT 조사 품목 9개로 맞췄어요. 떡국·나물·구이·김치·술·과일 4종 — 전은 빠져요.',
    normal: 'aT 조사 24품목 그대로(소고기 설도·양지 2줄). 4인 가족 기준이에요.',
    rich: '24품목을 1.25배로 늘리고, 고른 선물세트 예산을 더해요.'
  };
  var PLACE_HINTS = {
    market: '전통시장 평균가 기준이에요. 채소·축산·수산·임산물 14개 품목이 더 싸요.',
    mart: '대형마트 평균가 기준이에요. 사과·배·무·조기·계란 등 10개 품목이 더 싸요.',
    best: '품목마다 전통시장·대형마트 중 싼 가격을 골라 담았어요.'
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function setPressed(btn, on) {
    btn.classList.toggle('is-active', !!on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function showToast(msg) {
    var el = els.toast;
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 2400);
  }

  function loadState() {
    try {
      var raw = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return defaultState();
      return normalizeState(JSON.parse(raw));
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      if (global.localStorage) global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* 저장 공간이 막혀 있어도 계산은 계속된다 */ }
  }

  /* ---------- 체크리스트 DOM (한 번만 만들고, 이후엔 값만 갱신) ---------- */
  function buildChecklist() {
    var html = '';
    DATA.categories.forEach(function (cat) {
      html += '<section class="shop-cat" data-cat="' + cat.id + '">' +
        '<header class="shop-cat-head">' +
          '<h3>' + cat.name + '<span class="shop-cat-note">' + cat.note + '</span></h3>' +
          '<span class="shop-cat-sum" data-cat-sum="' + cat.id + '"></span>' +
        '</header>' +
        '<ul class="shop-list">';
      DATA.items.filter(function (it) { return it.cat === cat.id; }).forEach(function (it) {
        var key = 'item:' + it.id;
        var href = LINKS && typeof LINKS.get === 'function' ? LINKS.get(key) : '#';
        html += '<li class="shop-item" data-id="' + it.id + '">' +
          '<label class="shop-check">' +
            '<input type="checkbox" data-check="' + it.id + '" aria-label="' + it.name + ' 담기">' +
            '<span class="shop-box" aria-hidden="true"></span>' +
          '</label>' +
          '<div class="shop-main">' +
            '<p class="shop-name">' + it.name + '<span class="shop-unit">' + it.unit + '</span>' +
              '<span class="shop-edited" data-edited="' + it.id + '" hidden>수정됨</span></p>' +
            '<p class="shop-sub"><span data-sub="' + it.id + '"></span>' +
              '<button type="button" class="shop-revert" data-revert="' + it.id + '" hidden>되돌리기</button></p>' +
          '</div>' +
          '<div class="shop-price-cell">' +
            '<button type="button" class="shop-price" data-price-btn="' + it.id + '" aria-label="' + it.name + ' 단가 직접 고치기"></button>' +
            '<span class="shop-input-wrap" data-input-wrap="' + it.id + '" hidden>' +
              '<input type="text" class="shop-input" inputmode="numeric" autocomplete="off" data-price-input="' + it.id + '" aria-label="' + it.name + ' 단가 입력">' +
              '<span class="shop-won">원</span>' +
            '</span>' +
          '</div>' +
          '<a class="shop-link" data-partner="' + key + '" href="' + href + '" target="_blank" rel="sponsored noopener" aria-label="' + it.name + ' 쿠팡 최저가 보기">쿠팡 최저가 →</a>' +
        '</li>';
      });
      html += '</ul></section>';
    });
    els.checklist.innerHTML = html;
  }

  function applyLinks() {
    $all('a[data-partner]').forEach(function (a) {
      if (LINKS && typeof LINKS.get === 'function') a.setAttribute('href', LINKS.get(a.getAttribute('data-partner')));
    });
  }

  /* ---------- 결과 숫자 (카운트 애니메이션) ---------- */
  function setTotal(total, animate) {
    if (animId) { cancelAnimationFrame(animId); animId = null; }
    var reduce = false;
    try { reduce = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
    var from = lastTotalShown;
    if (!animate || reduce || from === total) {
      els.totalNum.textContent = fmt(total);
      lastTotalShown = total;
      return;
    }
    var startTs = null;
    var dur = 320;
    function step(ts) {
      if (startTs === null) startTs = ts;
      var p = Math.min(1, (ts - startTs) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      els.totalNum.textContent = fmt(Math.round(from + (total - from) * e));
      if (p < 1) {
        animId = requestAnimationFrame(step);
      } else {
        els.totalNum.textContent = fmt(total);
        lastTotalShown = total;
        animId = null;
      }
    }
    animId = requestAnimationFrame(step);
  }

  function stdLine(r) {
    var s = r.state;
    var parts = ['aT 2026년 설 조사(2026-02-06 기준)'];
    if (s.mode === 'simple') parts.push('간소화 9품목');
    else if (s.mode === 'rich') parts.push('24품목 ×1.25 + 선물');
    else parts.push('4인·24품목');
    if (s.people !== 4) parts.push(r.peopleLabel + ' ×' + trimFactor(r.peopleFactor));
    return parts.join(' · ');
  }

  function breakdownText(r) {
    var s = r.state;
    var txt = '차례상 ' + r.includedCount + '품목 ' + fmt(r.itemTotals[s.place]) + '원';
    if (r.gift > 0) txt += ' + 선물세트 ' + fmt(r.gift) + '원 (' + r.giftTier.name + ' × ' + r.giftCount + '세트)';
    else if (s.mode === 'rich') txt += ' · 선물세트 없음';
    return txt;
  }

  function renderBars(r) {
    var max = Math.max(r.totals.market, r.totals.mart, r.totals.best, 1);
    var anyDiff = (r.totals.market !== r.totals.mart) || (r.totals.mart !== r.totals.best);
    CHANNELS.forEach(function (k) {
      var row = els.bars.querySelector('[data-bar="' + k + '"]');
      if (!row) return;
      var fill = row.querySelector('.bar-fill');
      var val = row.querySelector('.bar-val');
      var name = row.querySelector('.bar-name');
      fill.style.width = Math.max(6, Math.round((r.totals[k] / max) * 100)) + '%';
      val.textContent = fmt(r.totals[k]) + '원';
      row.classList.toggle('is-active', r.state.place === k);
      var isCheapest = anyDiff && k === r.cheapestKey;
      row.classList.toggle('is-cheapest', isCheapest);
      name.innerHTML = DATA.places[k].label + (isCheapest ? '<span class="bar-tag">최저</span>' : '');
    });
  }

  /* ---------- 체크리스트 값 갱신 ---------- */
  /* other(다른 구매처)와 cur(지금 구매처) 비교 — 짧게 한 줄에 들어가도록 */
  function cheaperHint(other, cur) {
    if (other < cur) return ' · ' + fmt(cur - other) + '원 싸요';
    if (other > cur) return ' · ' + fmt(other - cur) + '원 비싸요';
    return ' · 같은 값';
  }

  function subText(line, place) {
    var u = line.units;
    if (line.edited[place]) {
      var item = itemById(line.id);
      return '기본 ' + fmt(baseUnit(item, place, state.overrides)) + '원 → 직접 고친 값';
    }
    if (place === 'market') return '마트 ' + fmt(u.mart) + '원' + cheaperHint(u.mart, u.market);
    if (place === 'mart') return '시장 ' + fmt(u.market) + '원' + cheaperHint(u.market, u.mart);
    /* 최저가 조합: 싼 곳을 앞에 */
    if (u.mart < u.market) return '마트 ' + fmt(u.mart) + '원 · 시장 ' + fmt(u.market) + '원';
    if (u.market < u.mart) return '시장 ' + fmt(u.market) + '원 · 마트 ' + fmt(u.mart) + '원';
    return '시장·마트 ' + fmt(u.market) + '원';
  }

  function updateChecklist(r) {
    var place = r.state.place;
    r.lines.forEach(function (l) {
      var li = els.checklist.querySelector('.shop-item[data-id="' + l.id + '"]');
      if (!li) return;
      li.classList.toggle('is-on', l.checked);
      var cb = li.querySelector('input[data-check]');
      if (cb.checked !== l.checked) cb.checked = l.checked;
      var editing = editingId === l.id;
      var btn = li.querySelector('[data-price-btn]');
      var wrap = li.querySelector('[data-input-wrap]');
      var editedTag = li.querySelector('[data-edited]');
      var revert = li.querySelector('[data-revert]');
      var sub = li.querySelector('[data-sub]');
      btn.hidden = editing;
      wrap.hidden = !editing;
      btn.textContent = fmt(l.amounts[place]) + '원';
      editedTag.hidden = !l.edited[place];
      revert.hidden = !l.edited[place];
      sub.textContent = subText(l, place);
    });
    DATA.categories.forEach(function (cat) {
      var el = els.checklist.querySelector('[data-cat-sum="' + cat.id + '"]');
      if (!el) return;
      var cs = r.catSums[cat.id];
      el.textContent = cs.count + '개 · ' + fmt(cs.total) + '원';
    });
    els.shoppingMeta.textContent = r.includedCount + '개 담김 · ' + fmt(r.totals[place] - r.gift) + '원';
  }

  function updateGiftCards(r) {
    $all('.gift-tier').forEach(function (card) {
      var tier = card.getAttribute('data-tier');
      var btn = card.querySelector('[data-gift-add]');
      var on = r.state.mode === 'rich' && r.state.giftTier === tier;
      if (!btn) return;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? '계산에 들어가 있어요' : '이 예산으로 계산에 넣기';
    });
  }

  /* ---------- 렌더링 한 바퀴 ---------- */
  function render(animate) {
    var r = compute(state);
    current = r;

    $all('[data-people]').forEach(function (b) { setPressed(b, Number(b.getAttribute('data-people')) === r.state.people); });
    $all('[data-mode]').forEach(function (b) { setPressed(b, b.getAttribute('data-mode') === r.state.mode); });
    $all('[data-place]').forEach(function (b) { setPressed(b, b.getAttribute('data-place') === r.state.place); });

    els.peopleHint.textContent = DATA.people[r.state.people].hint;
    els.modeHint.textContent = MODE_HINTS[r.state.mode];
    els.placeHint.textContent = PLACE_HINTS[r.state.place];

    els.giftOptions.hidden = r.state.mode !== 'rich';
    $all('[data-gift-tier]').forEach(function (b) { setPressed(b, b.getAttribute('data-gift-tier') === r.state.giftTier); });
    els.giftCountRow.hidden = r.state.giftTier === 'none';
    $all('[data-gift-count]').forEach(function (b) { setPressed(b, Number(b.getAttribute('data-gift-count')) === r.state.giftCount); });

    els.resultPill.textContent = r.peopleLabel + ' · ' + r.modeLabel + ' · ' + r.placeLabel;
    els.resultStd.textContent = stdLine(r);
    setTotal(r.total, animate);
    els.perPerson.textContent = fmt(r.perPerson) + '원';
    els.itemCount.textContent = String(r.includedCount);
    els.factorNote.textContent = '×' + trimFactor(r.factor);
    els.badge.className = 'savings-badge is-' + r.badge.tone;
    els.badgeText.textContent = r.badge.text;
    renderBars(r);
    els.breakdown.textContent = breakdownText(r);

    updateChecklist(r);
    updateGiftCards(r);

    els.minibarTotal.textContent = fmt(r.total) + '원';
    els.minibarLabel.textContent = '예상 총액 · ' + r.peopleLabel + ' · ' + r.modeLabel + ' · ' + r.placeLabel;

    saveState();
  }

  /* ---------- 체크리스트 조작 ---------- */
  function openEditor(id) {
    if (editingId && editingId !== id) {
      editingId = null;
      render(false);
    }
    if (!current) return;
    var line = null;
    for (var i = 0; i < current.lines.length; i++) if (current.lines[i].id === id) line = current.lines[i];
    if (!line) return;
    editingId = id;
    var li = els.checklist.querySelector('.shop-item[data-id="' + id + '"]');
    var btn = li.querySelector('[data-price-btn]');
    var wrap = li.querySelector('[data-input-wrap]');
    var inp = li.querySelector('input[data-price-input]');
    btn.hidden = true;
    wrap.hidden = false;
    inp.value = String(Math.round(line.units[current.state.place]));
    inp.focus();
    try { inp.select(); } catch (e) {}
  }

  function cancelEditor(id) {
    if (editingId !== id) return;
    editingId = null;
    render(false);
  }

  function commitEditor(id) {
    if (editingId !== id) return;
    editingId = null;
    var inp = els.checklist.querySelector('input[data-price-input="' + id + '"]');
    var item = itemById(id);
    if (!inp || !item) { render(false); return; }
    var digits = String(inp.value || '').replace(/[^0-9]/g, '');
    var val = digits ? parseInt(digits, 10) : NaN;
    if (!isFinite(val) || val < 100 || val > 9999999) {
      showToast('100원 ~ 9,999,999원 사이 숫자로 넣어 주세요');
      render(false);
      return;
    }
    var place = state.place;
    var key = place + ':' + id;
    var base = baseUnit(item, place, state.overrides);
    if (val === base) {
      delete state.overrides[key];
      showToast(item.name + ' 단가를 원래대로 되돌렸어요');
    } else {
      state.overrides[key] = val;
      showToast(item.name + ' 단가를 ' + fmt(val) + '원으로 바꿨어요');
    }
    render(true);
  }

  function revertPrice(id) {
    var key = state.place + ':' + id;
    var item = itemById(id);
    if (!item || !state.overrides[key]) return;
    delete state.overrides[key];
    showToast(item.name + ' 단가를 원래대로 되돌렸어요');
    render(true);
  }

  function resetAll() {
    state = defaultState();
    editingId = null;
    try { if (global.localStorage) global.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    render(false);
    showToast('처음 상태로 되돌렸어요');
  }

  /* ---------- 복사 · CSV ---------- */
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }

  function copyText(text) {
    return new Promise(function (resolve) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { resolve(true); }, function () { resolve(legacyCopy(text)); });
      } else {
        resolve(legacyCopy(text));
      }
    });
  }

  function downloadCsv() {
    var csv = buildCsv(current);
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = CSV_FILENAME;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) {}
    }, 500);
    showToast('장보기표 CSV를 내려받았어요');
  }

  function scrollToResult() {
    if (els.resultCard && els.resultCard.scrollIntoView) {
      els.resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ---------- 이벤트 연결 ---------- */
  function bindPicker() {
    $all('[data-people]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.people = Number(b.getAttribute('data-people'));
        render(true);
      });
    });
    $all('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-mode');
        if (state.mode === m) return;
        state.mode = m;
        state.checked = checkedPreset(m);   /* 모드를 바꾸면 체크리스트를 그 모드 기본값으로 */
        render(true);
      });
    });
    $all('[data-place]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.place = b.getAttribute('data-place');
        render(true);
      });
    });
    $all('[data-gift-tier]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.giftTier = b.getAttribute('data-gift-tier');
        render(true);
      });
    });
    $all('[data-gift-count]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.giftCount = Number(b.getAttribute('data-gift-count'));
        render(true);
      });
    });
  }

  function bindChecklist() {
    els.checklist.addEventListener('change', function (e) {
      var cb = e.target && e.target.closest ? e.target.closest('input[data-check]') : null;
      if (!cb) return;
      state.checked[cb.getAttribute('data-check')] = cb.checked;
      render(true);
    });
    els.checklist.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-price-btn]') : null;
      if (btn) { openEditor(btn.getAttribute('data-price-btn')); return; }
      var rev = e.target.closest ? e.target.closest('[data-revert]') : null;
      if (rev) { revertPrice(rev.getAttribute('data-revert')); }
    });
    els.checklist.addEventListener('keydown', function (e) {
      var inp = e.target && e.target.matches && e.target.matches('input[data-price-input]') ? e.target : null;
      if (!inp) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        commitEditor(inp.getAttribute('data-price-input'));
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancelEditor(inp.getAttribute('data-price-input'));
      }
    });
    els.checklist.addEventListener('focusout', function (e) {
      var inp = e.target && e.target.matches && e.target.matches('input[data-price-input]') ? e.target : null;
      if (!inp) return;
      var id = inp.getAttribute('data-price-input');
      if (editingId === id) commitEditor(id);
    });
    $('#reset-all').addEventListener('click', resetAll);
  }

  function bindResultActions() {
    $('#copy-summary').addEventListener('click', function () {
      var text = buildSummaryText(current, daysUntilSeollal(new Date()));
      copyText(text).then(function (ok) {
        showToast(ok ? '정산 문구를 복사했어요 — 카톡·문자에 붙여넣기' : '복사가 안 됐어요. 다시 눌러 주세요');
      });
    });
    $('#save-csv').addEventListener('click', downloadCsv);
  }

  function bindGiftCards() {
    $all('[data-gift-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        var tier = b.getAttribute('data-gift-add');
        state.mode = 'rich';
        state.giftTier = tier;
        state.checked = checkedPreset('rich');
        render(true);
        scrollToResult();
        showToast(DATA.gifts[tier].name + ' 예산을 넣었어요');
      });
    });
  }

  function bindMinibar() {
    els.minibarGo.addEventListener('click', scrollToResult);
    if (typeof IntersectionObserver !== 'function') return;
    /* 결과 카드가 화면 아래쪽(아래 35%)에 걸쳐 있을 뿐일 때도 미니바를 보여 준다 — 첫 화면에서 총액을 바로 보여 주기 위함 */
    var io = new IntersectionObserver(function (entries) {
      var entry = entries[0];
      var show = !entry.isIntersecting;
      els.minibar.classList.toggle('is-show', show);
      els.minibar.setAttribute('aria-hidden', show ? 'false' : 'true');
      els.minibarGo.tabIndex = show ? 0 : -1;
    }, { threshold: 0.05, rootMargin: '0px 0px -35% 0px' });
    io.observe(els.resultCard);
  }

  /* 쿠팡 파트너스 링크 클릭 추적 — Google 태그(GA4)로 partner_click 이벤트 전송 (이벤트 위임 1블록) */
  function bindPartnerTracking() {
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('a[data-partner], a[href*="link.coupang.com"]') : null;
      if (!el) return;
      if (typeof gtag === 'function') {
        gtag('event', 'partner_click', {
          link_url: el.href,
          link_text: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 60),
          partner_key: el.getAttribute('data-partner') || '',
          page_path: location.pathname
        });
      }
    });
  }

  function init() {
    els = {
      dday: $('#dday-badge'),
      resultCard: $('#result-card'),
      resultStd: $('#result-std'),
      resultPill: $('#result-pill'),
      totalNum: $('#total-num'),
      perPerson: $('#per-person'),
      itemCount: $('#item-count'),
      factorNote: $('#factor-note'),
      badge: $('#savings-badge'),
      badgeText: $('#savings-text'),
      bars: $('#bars'),
      breakdown: $('#result-breakdown'),
      shopping: $('#shopping'),
      shoppingMeta: $('#shopping-meta'),
      checklist: $('#checklist'),
      giftOptions: $('#gift-options'),
      giftCountRow: $('#gift-count-row'),
      peopleHint: $('#people-hint'),
      modeHint: $('#mode-hint'),
      placeHint: $('#place-hint'),
      minibar: $('#minibar'),
      minibarLabel: $('#minibar-label'),
      minibarTotal: $('#minibar-total'),
      minibarGo: $('#minibar-go'),
      toast: $('#toast')
    };

    state = loadState();
    els.dday.textContent = ddayLabel(daysUntilSeollal(new Date()));

    buildChecklist();
    applyLinks();
    bindPicker();
    bindChecklist();
    bindResultActions();
    bindGiftCards();
    bindMinibar();
    render(false);
  }

  bindPartnerTracking();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : this);
