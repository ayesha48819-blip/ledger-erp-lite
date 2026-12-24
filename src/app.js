/* ============================================================
   LEDGER ERP LITE — app.js
   router · data · filters · charts · counters · segmented
   controls · dual range · liquid interaction layer · UI kit
   (dropdowns, modals, drawers, toasts)
   ============================================================ */
(function () {
  'use strict';

  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = function () { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; };

  /* =========================================================
     DATA  (stands in for the Express / Mongo API)
     ========================================================= */
  function money(n) { return 'Rs ' + Math.round(n).toLocaleString('en-US'); }
  function short(n) {
    if (n >= 1e6) return 'Rs ' + (n / 1e6).toFixed(2).replace(/\.00$/, '') + 'm';
    return 'Rs ' + Math.round(n / 1000) + 'k';
  }

  var WEEK = [
    { d: 'Wed 12', p: 604 }, { d: 'Thu 13', p: 553 }, { d: 'Fri 14', p: 673 },
    { d: 'Sat 15', p: 599 }, { d: 'Sun 16', p: 691 }, { d: 'Mon 17', p: 674 },
    { d: 'Tue 18', p: 566 }
  ];

  var SALES = [
    { code: 'SO-1042', party: 'Sunrise Traders', time: '17:40', day: 3, meta1: 'Sales order', meta2: '15 Dec · 3 items', meta3: 'LHE → KHI', dest: 'KHI', destSub: 'WH-02 · 05:10', amt: 764000, status: 'paid', icon: 'i-truck' },
    { code: 'SO-1043', party: 'Northvale Mills', time: '11:40', day: 3, meta1: 'Sales order', meta2: '15 Dec · 4 items', meta3: 'LHE → KHI', dest: 'KHI', destSub: 'WH-02 · 00:26', amt: 747200, status: 'partial', icon: 'i-truck' },
    { code: 'SO-1038', party: 'Zephra Textiles', time: '06:20', day: 3, meta1: 'Sales order', meta2: '15 Dec · 5 items', meta3: 'LHE → FSD', dest: 'FSD', destSub: 'WH-03 · 23:26', amt: 599400, status: 'paid', icon: 'i-box', flag: 'Best seller' },
    { code: 'SO-1036', party: 'Gulf Paper Co.', time: '13:10', day: 3, meta1: 'Sales order', meta2: '15 Dec · 2 items', meta3: 'LHE → KHI', dest: 'KHI', destSub: 'WH-02 · 22:28', amt: 512000, status: 'paid', icon: 'i-truck' },
    { code: 'SO-1029', party: 'Umbra Traders', time: '15:32', day: 2, meta1: 'Credit note', meta2: '14 Dec · 1 item', meta3: 'LHE → MUX', dest: 'MUX', destSub: 'WH-01 · 03:53', amt: 932000, status: 'overdue', icon: 'i-doc' },
    { code: 'SO-1022', party: 'Harborline Co.', time: '09:05', day: 1, meta1: 'Sales order', meta2: '13 Dec · 6 items', meta3: 'LHE → ISB', dest: 'ISB', destSub: 'WH-04 · 19:03', amt: 1316000, status: 'partial', icon: 'i-cart' },
    { code: 'SO-1019', party: 'Corvia Distributors', time: '12:48', day: 0, meta1: 'Sales order', meta2: '12 Dec · 4 items', meta3: 'LHE → KHI', dest: 'KHI', destSub: 'WH-02 · 17:40', amt: 1051000, status: 'paid', icon: 'i-truck' },
    { code: 'SO-1046', party: 'Mehran Packaging', time: '10:12', day: 4, meta1: 'Sales order', meta2: '16 Dec · 2 items', meta3: 'LHE → KHI', dest: 'KHI', destSub: 'WH-02 · 08:19', amt: 118400, status: 'overdue', icon: 'i-doc' },
    { code: 'SO-1049', party: 'Chenab Fabrics', time: '16:55', day: 6, meta1: 'Sales order', meta2: '18 Dec · 3 items', meta3: 'LHE → PEW', dest: 'PEW', destSub: 'WH-01 · 11:05', amt: 344800, status: 'partial', icon: 'i-cart' }
  ];

  var PURCHASE_STATS = [
    { k: 'Committed', v: 'Rs 3.14m', n: '14 purchase orders', i: 'i-purchase' },
    { k: 'Received', v: 'Rs 2.28m', n: '9 goods receipts', i: 'i-truck' },
    { k: 'Pending', v: 'Rs 860k', n: '3 awaiting approval', i: 'i-alert' },
    { k: 'Avg. lead time', v: '6.4 days', n: 'Across 12 suppliers', i: 'i-history' }
  ];

  var PURCHASE = [
    { code: 'PO-2207', party: 'Gulf Paper Co.', time: '09:20', meta1: 'Approved', meta2: '11 Dec · 4 items', meta3: 'LON → WH-01', dest: 'WH-01', destSub: 'Receive · 14 Dec', amt: 512000, status: 'paid', icon: 'i-box' },
    { code: 'PO-2204', party: 'Indus Chemicals', time: '12:05', meta1: 'Received', meta2: '10 Dec · 6 items', meta3: 'LON → WH-02', dest: 'WH-02', destSub: 'Posted · 10 Dec', amt: 289500, status: 'partial', icon: 'i-truck' },
    { code: 'PO-2199', party: 'Mehran Packaging', time: '16:48', meta1: 'Pending', meta2: '09 Dec · 2 items', meta3: 'LON → WH-01', dest: 'WH-01', destSub: 'ETA · 16 Dec', amt: 118400, status: 'overdue', icon: 'i-doc' },
    { code: 'PO-2196', party: 'Ravi Steel Works', time: '08:12', meta1: 'Approved', meta2: '08 Dec · 3 items', meta3: 'LON → WH-03', dest: 'WH-03', destSub: 'Receive · 15 Dec', amt: 902000, status: 'paid', icon: 'i-layers' },
    { code: 'PO-2190', party: 'Chenab Fabrics', time: '14:33', meta1: 'Received', meta2: '06 Dec · 5 items', meta3: 'LON → WH-02', dest: 'WH-02', destSub: 'Posted · 07 Dec', amt: 344800, status: 'partial', icon: 'i-cart' }
  ];

  var INV_STATS = [
    { k: 'Total SKUs', v: '1,284', n: 'Across 4 warehouses', i: 'i-box' },
    { k: 'Stock value', v: 'Rs 7.6m', n: 'Weighted average cost', i: 'i-coins' },
    { k: 'Below reorder', v: '7 items', n: 'Purchase orders advised', i: 'i-alert' },
    { k: 'Turns this year', v: '6.2×', n: 'Rolling 12 months', i: 'i-history' }
  ];

  var INV = [
    { item: 'Art Paper 130gsm', sku: 'SKU-ARP-130', wh: 'WH-01', on: 1240, re: 800, val: 'Rs 1.24m', status: 'paid', st: 'Healthy' },
    { item: 'Kraft Board 300gsm', sku: 'SKU-KRB-300', wh: 'WH-02', on: 210, re: 500, val: 'Rs 486k', status: 'overdue', st: 'Low' },
    { item: 'Solvent Ink — Cyan', sku: 'SKU-INK-CYN', wh: 'WH-01', on: 96, re: 120, val: 'Rs 212k', status: 'partial', st: 'Watch' },
    { item: 'Corrugated Sheet 5ply', sku: 'SKU-COR-005', wh: 'WH-03', on: 3120, re: 1500, val: 'Rs 938k', status: 'paid', st: 'Healthy' },
    { item: 'Lamination Film 18µ', sku: 'SKU-LAM-018', wh: 'WH-02', on: 74, re: 400, val: 'Rs 154k', status: 'overdue', st: 'Low' },
    { item: 'Adhesive PVA 25kg', sku: 'SKU-ADH-PVA', wh: 'WH-04', on: 168, re: 150, val: 'Rs 88k', status: 'partial', st: 'Watch' },
    { item: 'Offset Plate 745mm', sku: 'SKU-PLT-745', wh: 'WH-01', on: 640, re: 300, val: 'Rs 402k', status: 'paid', st: 'Healthy' },
    { item: 'Toner Cartridge — Black', sku: 'SKU-TON-BLK', wh: 'WH-04', on: 32, re: 90, val: 'Rs 61k', status: 'overdue', st: 'Low' },
    { item: 'Stretch Wrap 500mm', sku: 'SKU-STR-500', wh: 'WH-03', on: 1180, re: 700, val: 'Rs 176k', status: 'paid', st: 'Healthy' }
  ];

  var JE = [
    { code: 'JV-4821', acc: 'Trade receivables — Sunrise Traders', dr: 'Rs 764,000', cr: '—' },
    { code: 'JV-4821', acc: 'Sales revenue — Wholesale', dr: '—', cr: 'Rs 764,000' },
    { code: 'JV-4819', acc: 'Purchases — Raw material', dr: 'Rs 512,000', cr: '—' },
    { code: 'JV-4819', acc: 'Trade payables — Gulf Paper Co.', dr: '—', cr: 'Rs 512,000' },
    { code: 'JV-4814', acc: 'Inventory — Finished goods', dr: 'Rs 268,400', cr: '—' },
    { code: 'JV-4814', acc: 'Cost of goods sold', dr: '—', cr: 'Rs 268,400' },
    { code: 'JV-4808', acc: 'Cash & bank — Meezan 0021', dr: 'Rs 486,000', cr: '—' },
    { code: 'JV-4808', acc: 'Trade receivables — Northvale Mills', dr: '—', cr: 'Rs 486,000' },
    { code: 'JV-4802', acc: 'Salaries & wages — Admin', dr: 'Rs 1,120,000', cr: '—' },
    { code: 'JV-4802', acc: 'Cash & bank — Meezan 0021', dr: '—', cr: 'Rs 1,120,000' },
    { code: 'JV-4796', acc: 'Sales tax payable — FBR', dr: 'Rs 214,600', cr: '—' },
    { code: 'JV-4796', acc: 'Trade receivables — Zephra Textiles', dr: '—', cr: 'Rs 214,600' }
  ];

  var REPORT_STATS = [
    { k: 'Revenue', v: 'Rs 32.2m', n: 'Sales module · FY 2026', i: 'i-coins' },
    { k: 'Cost of sales', v: 'Rs 21.4m', n: 'Purchase + inventory', i: 'i-cart' },
    { k: 'Gross margin', v: '33.5%', n: '+2.4 pts vs FY 2025', i: 'i-trend' },
    { k: 'Open receivables', v: 'Rs 4.8m', n: '18 documents', i: 'i-doc' }
  ];

  var MODULES = [
    { m: 'Sales', docs: '1,284 invoices', val: 'Rs 32,222,000', share: 100 },
    { m: 'Purchase', docs: '412 bills', val: 'Rs 21,400,000', share: 66 },
    { m: 'Inventory', docs: '1,284 SKUs', val: 'Rs 7,600,000', share: 24 },
    { m: 'Accounting', docs: '3,806 postings', val: 'Rs 4,820,000', share: 15 }
  ];

  var PARTIES = ['All parties', 'Sunrise Traders', 'Northvale Mills', 'Zephra Textiles', 'Gulf Paper Co.', 'Umbra Traders', 'Harborline Co.', 'Corvia Distributors'];
  var WAREHOUSES = ['Lahore · WH-01', 'Karachi · WH-02', 'Faisalabad · WH-03', 'Islamabad · WH-04'];
  var DATES = ['12 Dec 2026', '13 Dec 2026', '14 Dec 2026', '15 Dec 2026', '16 Dec 2026', '17 Dec 2026', '18 Dec 2026'];
  var SCOPES = ['1 warehouse', '2 warehouses', '3 warehouses', 'All 4 warehouses'];
  var BASES = ['Accrual', 'Cash'];

  var NOTIFS = [
    { t: 'Kraft Board 300gsm is below reorder', s: '210 on hand · reorder level 500', i: 'i-alert', when: '4m', unread: true },
    { t: 'Rs 486,000 received from Northvale Mills', s: 'Meezan 0021 · matched to SO-1043', i: 'i-coins', when: '22m', unread: true },
    { t: 'PO-2207 shipped by Gulf Paper Co.', s: 'Expected at WH-01 on 14 Dec', i: 'i-truck', when: '1h' },
    { t: 'Voucher JV-4821 posted', s: 'Debits = Credits · Rs 764,000', i: 'i-accounting', when: '2h' },
    { t: 'Sales tax return due in 6 days', s: 'Period Nov 2026 · Rs 214,600', i: 'i-doc', when: '1d' }
  ];

  var ACTIVITY = [
    { t: 'Invoice INV-8821 approved', s: 'Sunrise Traders · Rs 764,000', when: 'Today 09:41' },
    { t: 'Payment matched', s: 'Northvale Mills · Rs 486,000', when: 'Today 08:12' },
    { t: 'Stock transferred', s: 'WH-03 → WH-02 · Corrugated Sheet', when: 'Yesterday 17:20' },
    { t: 'New supplier created', s: 'Ravi Steel Works', when: 'Yesterday 11:05' },
    { t: 'Period Nov 2026 closed', s: 'By Muhammad Haroon', when: '2 days ago' }
  ];

  var STATUS_TEXT = { paid: 'Paid', partial: 'Partial', overdue: 'Overdue', pine: 'Posted' };
  var STATUS_CLASS = { paid: 'Paid', partial: 'Partial', overdue: 'Overdue' };

  /* =========================================================
     STATE
     ========================================================= */
  var state = {
    view: 'dashboard',
    q: '',
    customer: 'All parties',
    warehouse: 'Lahore · WH-01',
    date: '18 Dec 2026',
    scope: '2 warehouses',
    basis: 'Accrual',
    swapped: false,
    tab: 'orders',
    sort: 'newest',
    day: 3,
    statuses: [],
    lo: 0,
    hi: 100,
    setTab: 'profile'
  };

  var AMT_MIN = 90000, AMT_MAX = 1350000;

  function amountAt(p) { return AMT_MIN + (AMT_MAX - AMT_MIN) * (p / 100); }

  function filtered() {
    return SALES.filter(function (r) {
      if (state.day !== null && r.day !== state.day) return false;
      if (state.statuses.length && state.statuses.indexOf(r.status) < 0) return false;
      if (r.amt < amountAt(state.lo) || r.amt > amountAt(state.hi)) return false;
      if (state.tab === 'alerts' && r.status === 'paid') return false;
      if (state.q) {
        var hay = (r.code + ' ' + r.party + ' ' + r.status).toLowerCase();
        if (hay.indexOf(state.q.toLowerCase()) < 0) return false;
      }
      return true;
    }).sort(function (a, b) {
      if (state.sort === 'value-high') return b.amt - a.amt;
      if (state.sort === 'value-low') return a.amt - b.amt;
      if (state.sort === 'party') return a.party.localeCompare(b.party);
      if (state.sort === 'code') return a.code.localeCompare(b.code);
      return (b.day - a.day) || b.code.localeCompare(a.code);
    });
  }

  /* =========================================================
     RENDERERS
     ========================================================= */
  function icon(id, cls) { return '<svg class="ico ' + (cls || '') + '"><use href="#' + id + '"/></svg>'; }

  function renderDateStrip() {
    var host = $('#dateStrip');
    if (!host) return;
    host.innerHTML = WEEK.map(function (w, i) {
      return '<button class="dchip' + (i === state.day ? ' active' : '') + '" data-day="' + i + '">' +
        '<div class="d">' + w.d + '</div>' +
        '<div class="p">Rs ' + w.p + 'k</div></button>';
    }).join('');
  }

  function rowHTML(r) {
    var badge = '<span class="badge ' + r.status + '">' + STATUS_TEXT[r.status] + '</span>';
    var meta1 = state.tab === 'invoices' ? 'Invoice · ' + r.code.replace('SO', 'INV') : r.meta1;
    return '<div class="row anim" data-act="open-' + r.code + '">' +
      '<div class="cell-party">' +
        '<span class="party-ico">' + icon(r.icon || 'i-doc') + '</span>' +
        '<div><div class="row-code">' + r.code + '</div>' +
          '<div class="row-sub">' + r.party + '</div>' +
          '<div class="row-sub2">' + r.time + '</div></div>' +
      '</div>' +
      '<div class="cell-meta">' +
        '<div class="m1">' + meta1 + '</div>' +
        '<div class="m2">' + r.meta2 + '</div>' +
        '<div class="m3">' + r.meta3 + '</div>' +
      '</div>' +
      '<div class="cell-amt">' +
        '<div class="row-code">' + r.dest + '</div>' +
        '<div class="row-sub2">' + r.destSub + '</div>' +
      '</div>' +
      '<div class="cell-cta">' +
        '<div class="amt-line">' + badge + '<span class="amt">' + money(r.amt) + '</span></div>' +
        '<button class="pill-btn gold sm" data-act="open-' + r.code + '">View</button>' +
      '</div>' +
    '</div>';
  }

  function renderSales(skeleton) {
    var host = $('#salesRows');
    if (!host) return;
    if (skeleton) {
      host.innerHTML = new Array(4).fill(0).map(function () {
        return '<div class="row skeleton-row">' +
          '<div class="cell-party"><span class="sk sk-circle"></span><div style="flex:1"><span class="sk sk-line w60"></span><span class="sk sk-line w40"></span></div></div>' +
          '<div class="cell-meta"><span class="sk sk-line w70"></span><span class="sk sk-line w50"></span><span class="sk sk-line w40"></span></div>' +
          '<div class="cell-amt"><span class="sk sk-line w50"></span><span class="sk sk-line w70"></span></div>' +
          '<div class="cell-cta"><span class="sk sk-line w80"></span><span class="sk sk-pill"></span></div>' +
        '</div>';
      }).join('');
      return;
    }
    var rows = filtered();
    if (!rows.length) {
      host.innerHTML = '<div class="empty">' +
        icon('i-search') +
        '<b>No documents match these filters</b>' +
        '<span>Try another day, widen the amount range, or clear the filters.</span>' +
        '<button class="pill-btn ghost sm" data-act="clear">Clear filters</button>' +
      '</div>';
    } else {
      host.innerHTML = rows.map(rowHTML).join('');
    }
    var cnt = $('#salesCount');
    if (cnt) cnt.textContent = '(' + rows.length + (rows.length !== SALES.length ? ' of ' + SALES.length : '') + ')';
    var sub = $('#salesSub');
    if (sub) {
      sub.textContent = state.customer === 'All parties'
        ? 'Lahore → Karachi · FY 2026 · ' + (state.day !== null ? WEEK[state.day].d : 'all days') + ' · ' + state.scope
        : state.customer + ' · ' + (state.day !== null ? WEEK[state.day].d : 'all days') + ' · ' + state.scope;
    }
    var sortLabel = $('#sortBtn span');
    if (sortLabel) {
      var names = { newest: 'newest', 'value-high': 'value ↓', 'value-low': 'value ↑', party: 'party A–Z', code: 'code A–Z' };
      sortLabel.textContent = 'Sort: ' + names[state.sort];
    }
  }

  function renderPurchase() {
    var h = $('#purchaseRows');
    if (h) h.innerHTML = PURCHASE.map(function (r) {
      return '<div class="row po anim" data-act="open-' + r.code + '">' +
        '<div class="cell-party"><span class="party-ico">' + icon(r.icon) + '</span>' +
          '<div><div class="row-code">' + r.code + '</div><div class="row-sub">' + r.party + '</div><div class="row-sub2">' + r.time + '</div></div></div>' +
        '<div class="cell-meta"><div class="m1">' + r.meta1 + '</div><div class="m2">' + r.meta2 + '</div><div class="m3">' + r.meta3 + '</div></div>' +
        '<div class="cell-amt"><div class="row-code">' + r.dest + '</div><div class="row-sub2">' + r.destSub + '</div></div>' +
        '<div class="cell-cta"><div class="amt-line"><span class="badge ' + r.status + '">' + STATUS_TEXT[r.status] + '</span>' +
          '<span class="amt">' + money(r.amt) + '</span></div>' +
          '<button class="pill-btn gold sm" data-act="open-' + r.code + '">View</button></div>' +
      '</div>';
    }).join('');
    var s = $('#purchaseStats');
    if (s) s.innerHTML = PURCHASE_STATS.map(miniHTML).join('');
  }

  function miniHTML(x) {
    return '<article class="mini anim" data-act="' + (x.act || '') + '">' +
      '<div class="k">' + icon(x.i) + '<span>' + x.k + '</span></div>' +
      '<div class="v">' + x.v + '</div>' +
      '<div class="n">' + x.n + '</div></article>';
  }

  function renderInventory() {
    var s = $('#invStats');
    if (s) s.innerHTML = INV_STATS.map(miniHTML).join('');
    var h = $('#invRows');
    if (h) h.innerHTML = INV.map(function (r) {
      return '<div class="row inv anim" data-act="item-' + r.sku + '">' +
        '<div class="cell-party"><span class="party-ico">' + icon('i-box') + '</span>' +
          '<div><div class="row-sub" style="font-weight:700;font-size:11px">' + r.item + '</div>' +
          '<div class="row-sub2">' + r.sku + '</div></div></div>' +
        '<div class="cell-kv"><em class="mlbl">Warehouse</em><span class="mut">' + r.wh + '</span></div>' +
        '<div class="cell-kv"><em class="mlbl">On hand</em><span class="tnum">' + r.on.toLocaleString('en-US') + '</span></div>' +
        '<div class="cell-kv"><em class="mlbl">Reorder</em><span class="mut">' + r.re.toLocaleString('en-US') + '</span></div>' +
        '<div class="cell-kv"><em class="mlbl">Value</em><span class="tnum">' + r.val + '</span></div>' +
        '<div class="cell-kv right"><em class="mlbl">Status</em><span class="badge ' + r.status + '">' + r.st + '</span></div>' +
      '</div>';
    }).join('');
  }

  function renderAccounting() {
    var h = $('#jeRows');
    if (h) h.innerHTML = JE.map(function (r) {
      return '<div class="row je anim" data-act="voucher-' + r.code + '">' +
        '<div class="tnum">' + r.code + '</div>' +
        '<div class="row-sub" style="font-size:10.5px">' + r.acc + '</div>' +
        '<div class="cell-kv right"><em class="mlbl">Debit</em><span class="tnum right">' + r.dr + '</span></div>' +
        '<div class="cell-kv right"><em class="mlbl">Credit</em><span class="tnum right">' + r.cr + '</span></div>' +
      '</div>';
    }).join('');
  }

  function renderReports() {
    var s = $('#reportStats');
    if (s) s.innerHTML = REPORT_STATS.map(miniHTML).join('');
    var h = $('#modRows');
    if (h) h.innerHTML = MODULES.map(function (m) {
      return '<div class="row mod anim" data-act="module-' + m.m + '">' +
        '<div class="row-sub" style="font-size:11px;font-weight:700">' + m.m + '</div>' +
        '<div class="mut">' + m.docs + '</div>' +
        '<div class="tnum">' + m.val + '</div>' +
        '<div class="sharebar"><i data-share="' + m.share + '"></i></div>' +
      '</div>';
    }).join('');
  }

  /* =========================================================
     CHARTS / COUNTERS
     ========================================================= */
  function sparkSVG(data, gold) {
    var w = 100, h = 40, n = data.length;
    var max = Math.max.apply(null, data), min = Math.min.apply(null, data);
    var span = (h - 8) * 0.52;
    var pts = data.map(function (v, i) {
      var x = (i / (n - 1)) * w;
      var y = h - 3 - ((v - min) / (max - min || 1)) * span;
      return [x, y];
    });
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 0; i < n - 1; i++) {
      var p0 = pts[i], p1 = pts[i + 1], cx = (p0[0] + p1[0]) / 2;
      d += ' C' + cx + ' ' + p0[1] + ' ' + cx + ' ' + p1[1] + ' ' + p1[0] + ' ' + p1[1];
    }
    var area = d + ' L' + w + ' ' + h + ' L0 ' + h + ' Z';
    var id = 'g' + Math.random().toString(36).slice(2, 8);
    return '<svg viewBox="0 0 100 40" preserveAspectRatio="none">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="var(--gold)" stop-opacity=".30"/>' +
        '<stop offset="100%" stop-color="var(--gold)" stop-opacity="0"/>' +
      '</linearGradient></defs>' +
      '<path class="area" d="' + area + '" fill="url(#' + id + ')" opacity="0"/>' +
      '<path class="line" d="' + d + '" fill="none" stroke="var(--gold)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' +
    '</svg>';
  }

  function mountCharts(scope) {
    $$('[data-spark]', scope).forEach(function (el) {
      if (el.dataset.done === '1') return;
      el.dataset.done = '1';
      el.innerHTML = sparkSVG(JSON.parse(el.getAttribute('data-spark')), el.hasAttribute('data-gold'));
      var line = $('.line', el), area = $('.area', el);
      if (line) {
        var len = line.getTotalLength ? line.getTotalLength() : 200;
        line.style.strokeDasharray = len;
        line.style.strokeDashoffset = len;
        line.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(.4,0,.2,1) .25s';
        requestAnimationFrame(function () { line.style.strokeDashoffset = 0; });
      }
      if (area) {
        area.style.transition = 'opacity .9s ease .55s';
        requestAnimationFrame(function () { area.style.opacity = 1; });
      }
    });

    $$('[data-bars]', scope).forEach(function (el) {
      var data = JSON.parse(el.getAttribute('data-bars'));
      el.dataset.done = '1';
      el.innerHTML = data.map(function (v) { return '<i data-h="' + v + '"></i>'; }).join('');
      $$('i', el).forEach(function (bar, i) {
        bar.style.height = '0%';
        setTimeout(function () { bar.style.height = bar.getAttribute('data-h') + '%'; }, 80 * i + 150);
      });
    });

    $$('[data-share]', scope).forEach(function (bar) {
      var v = bar.getAttribute('data-share');
      bar.style.width = '0%';
      setTimeout(function () { bar.style.width = v + '%'; }, 220);
    });

    $$('.pv-bars i', scope).forEach(function (bar, i) {
      var h = bar.style.height; bar.style.height = '0%';
      setTimeout(function () { bar.style.height = h; }, 90 * i + 120);
    });
  }

  function formatNum(v, fmt) {
    if (fmt === 'k') return Math.round(v).toLocaleString('en-US');
    if (fmt === 'm') return v.toFixed(1) + 'M';
    return Math.round(v).toLocaleString('en-US');
  }

  function mountCounters(scope) {
    $$('[data-count]', scope).forEach(function (el) {
      el.dataset.done = '1';
      var target = parseFloat(el.getAttribute('data-count'));
      var fmt = el.getAttribute('data-format');
      var start = performance.now(), dur = 1150;
      function tick(now) {
        var t = Math.min(1, (now - start) / dur);
        el.textContent = formatNum(target * (1 - Math.pow(1 - t, 3)), fmt);
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    $$('[data-money]', scope).forEach(function (el) {
      el.dataset.done = '1';
      var target = parseFloat(el.getAttribute('data-money'));
      var start = performance.now(), dur = 1250;
      function tick(now) {
        var t = Math.min(1, (now - start) / dur);
        el.textContent = money(target * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  /* =========================================================
     SEGMENTED CONTROLS
     ========================================================= */
  function initSeg(seg) {
    var items = $$('.seg-item', seg);
    var pill = $('.seg-pill', seg);
    var pillX = 0;

    function place(it, animate) {
      if (!pill || !it) return;
      var x = it.offsetLeft - 4, w = it.offsetWidth;
      pill.style.width = w + 'px';
      pill.style.transform = 'translateX(' + x + 'px)';
      if (animate && pill.animate && !reduceMotion()) {
        pill.animate([
          { transform: 'translateX(' + pillX + 'px) scaleX(1)' },
          { transform: 'translateX(' + ((pillX + x) / 2) + 'px) scaleX(1.16)', offset: 0.55 },
          { transform: 'translateX(' + x + 'px) scaleX(1)' }
        ], { duration: 520, easing: 'cubic-bezier(.34,1.3,.5,1)' });
      }
      pillX = x;
    }

    items.forEach(function (it) {
      it.addEventListener('click', function () {
        items.forEach(function (o) { o.classList.remove('active'); });
        it.classList.add('active');
        place(it, true);
        var group = seg.getAttribute('data-seg');

        if (group === 'doc') show(it.getAttribute('data-doc') || 'sales');

        if (group === 'salesviews') {
          state.tab = it.getAttribute('data-tab') || 'orders';
          if (state.tab === 'alerts') state.statuses = ['overdue', 'partial'];
          else state.statuses = [];
          syncChips();
          renderSales();
          toast(state.tab === 'alerts' ? 'Showing documents needing attention' : state.tab === 'invoices' ? 'Showing invoices' : 'Showing sales orders');
        }

        if (group === 'settings') showSettingsTab(it.getAttribute('data-tab'));

        if (group === 'textsize') {
          var sizes = { 0: 0.9, 1: 1, 2: 1.08, 3: 1.16 };
          document.documentElement.style.setProperty('--fs', sizes[items.indexOf(it)]);
          save();
        }
      });
    });

    var active = $('.seg-item.active', seg) || items[0];
    place(active);
    setTimeout(function () { place(active); }, 60);
    setTimeout(function () { place(active); }, 420);
  }

  function refreshPills() {
    $$('.seg').forEach(function (s) {
      var a = $('.seg-item.active', s), p = $('.seg-pill', s);
      if (!a || !p) return;
      p.style.width = a.offsetWidth + 'px';
      p.style.transform = 'translateX(' + (a.offsetLeft - 4) + 'px)';
    });
  }

  /* =========================================================
     UI KIT — dropdown / modal / drawer / toast
     ========================================================= */
  var openLayer = null;

  function closeLayer() {
    if (!openLayer) return;
    var el = openLayer;
    openLayer = null;
    el.classList.remove('in');
    document.body.classList.remove('has-layer');
    setTimeout(function () { el.remove(); }, 220);
  }

  var UI = {
    dropdown: function (anchor, items, onPick) {
      closeLayer();
      var r = anchor.getBoundingClientRect();
      var wrap = document.createElement('div');
      wrap.className = 'layer-pop';
      var top = r.bottom + 8;
      var left = Math.min(r.left, window.innerWidth - 260);
      wrap.innerHTML = '<div class="menu" style="top:' + top + 'px;left:' + left + 'px">' +
        items.map(function (it, i) {
          return '<button class="menu-item' + (it.active ? ' on' : '') + '" data-i="' + i + '">' +
            '<span>' + it.label + '</span>' + (it.note ? '<b>' + it.note + '</b>' : '') +
            (it.active ? icon('i-check') : '') + '</button>';
        }).join('') + '</div>';
      document.body.appendChild(wrap);
      openLayer = wrap;
      requestAnimationFrame(function () { wrap.classList.add('in'); });
      wrap.addEventListener('click', function (e) {
        var b = e.target.closest('.menu-item');
        if (b) { closeLayer(); onPick(items[+b.getAttribute('data-i')], +b.getAttribute('data-i')); }
        else if (e.target === wrap) closeLayer();
      });
      return wrap;
    },

    modal: function (opts) {
      closeLayer();
      var wrap = document.createElement('div');
      wrap.className = 'layer-modal';
      wrap.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-head">' +
          '<div><h3>' + (opts.title || '') + '</h3>' + (opts.sub ? '<p>' + opts.sub + '</p>' : '') + '</div>' +
          '<button class="sheet-x" data-x>' + icon('i-close') + '</button>' +
        '</div>' +
        '<div class="sheet-body">' + (opts.body || '') + '</div>' +
        '<div class="sheet-foot">' +
          (opts.actions || []).map(function (a, i) {
            return '<button class="pill-btn ' + (a.kind || 'ghost') + ' sm" data-a="' + i + '">' + a.label + '</button>';
          }).join('') +
        '</div>' +
      '</div>';
      document.body.appendChild(wrap);
      openLayer = wrap;
      document.body.classList.add('has-layer');
      requestAnimationFrame(function () { wrap.classList.add('in'); });
      if (opts.focus) setTimeout(function () { var f = $('input,select,textarea', wrap); if (f) f.focus(); }, 260);

      wrap.addEventListener('click', function (e) {
        if (e.target === wrap || e.target.closest('[data-x]')) { closeLayer(); return; }
        var b = e.target.closest('[data-a]');
        if (b) {
          var action = (opts.actions || [])[+b.getAttribute('data-a')];
          if (action.close !== false) closeLayer();
          if (action.run) action.run(wrap);
        }
      });
      wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLayer(); });
      return wrap;
    },

    drawer: function (opts) {
      closeLayer();
      var wrap = document.createElement('div');
      wrap.className = 'layer-drawer';
      wrap.innerHTML = '<aside class="drawer">' +
        '<div class="drawer-head">' +
          '<div><div class="kicker">' + (opts.kicker || 'Details') + '</div><h3>' + (opts.title || '') + '</h3>' +
          (opts.sub ? '<p>' + opts.sub + '</p>' : '') + '</div>' +
          '<button class="sheet-x" data-x>' + icon('i-close') + '</button>' +
        '</div>' +
        '<div class="drawer-body">' + (opts.body || '') + '</div>' +
        (opts.foot ? '<div class="drawer-foot">' + opts.foot + '</div>' : '') +
      '</aside>';
      document.body.appendChild(wrap);
      openLayer = wrap;
      document.body.classList.add('has-layer');
      requestAnimationFrame(function () { wrap.classList.add('in'); });
      wrap.addEventListener('click', function (e) {
        if (e.target === wrap || e.target.closest('[data-x]')) closeLayer();
      });
      return wrap;
    }
  };

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLayer(); });

  /* toast */
  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2100);
  }

  /* =========================================================
     LIQUID INTERACTION LAYER
     ========================================================= */
  var LIQ = (function () {
    var layer, cursor, reduce = false;
    var bx = 0, by = 0, tx = 0, ty = 0, sc = 1, tsc = 1, live = false;
    var lastX = 0, lastY = 0, hasPoint = false;
    var HOSTS = '.pill-btn,.btn,.nav-item,.seg-item,.field,.chip,.dchip,.swatch,.mini,.card,' +
                '.panel,.row,.rail-btn,.pv-search,.ta,.token,.tool-link,.handle,.menu-item,' +
                '.toggle,.faq-item,.fo-input,.drawer,.sheet';

    function colorFor(el) {
      if (!el || !el.closest) return 'var(--gold)';
      if (el.closest('.pill-btn.gold')) return '#f2dda1';
      if (el.closest('.card.dark,.hero,.filter-card,.sidebar,.pv-route,.pill-btn.dark,.drawer-head')) return 'var(--gold-2)';
      return 'var(--gold)';
    }

    function burst(x, y, c) {
      var b = document.createElement('span');
      b.className = 'lq-burst';
      b.style.left = x + 'px'; b.style.top = y + 'px';
      b.style.setProperty('--lq-c', c);
      layer.appendChild(b);
      setTimeout(function () { if (b.parentNode) b.remove(); }, 900);
      for (var i = 0; i < 5; i++) {
        var a = (Math.PI * 2 / 5) * i + Math.random() * 0.7;
        var r = 26 + Math.random() * 34;
        var d = document.createElement('span');
        d.className = 'lq-drop';
        d.style.left = x + 'px'; d.style.top = y + 'px';
        d.style.setProperty('--lq-c', c);
        d.style.setProperty('--dx', (Math.cos(a) * r).toFixed(1) + 'px');
        d.style.setProperty('--dy', (Math.sin(a) * r).toFixed(1) + 'px');
        layer.appendChild(d);
        (function (el) { setTimeout(function () { if (el.parentNode) el.remove(); }, 780); })(d);
      }
    }

    function fill(host, x, y, c) {
      var r = host.getBoundingClientRect();
      if (!host.classList.contains('lq-host')) host.classList.add('lq-host');
      var f = document.createElement('span');
      f.className = 'lq-fill';
      f.style.left = (x - r.left) + 'px';
      f.style.top = (y - r.top) + 'px';
      f.style.setProperty('--lq-fill', 'color-mix(in srgb, ' + c + ' 46%, transparent)');
      host.appendChild(f);
      setTimeout(function () { if (f.parentNode) f.remove(); }, 740);
    }

    function jelly(host) {
      host.classList.remove('lq-press');
      void host.offsetWidth;
      host.classList.add('lq-press');
      setTimeout(function () { host.classList.remove('lq-press'); }, 520);
    }

    function onDown(e) {
      if (reduce) return;
      lastX = e.clientX; lastY = e.clientY; hasPoint = true;
      var c = colorFor(e.target);
      burst(e.clientX, e.clientY, c);
      var host = e.target.closest ? e.target.closest(HOSTS) : null;
      if (host && !host.closest('.lq-no-press')) { fill(host, e.clientX, e.clientY, c); jelly(host); }
      tsc = 1.8;
      setTimeout(function () { tsc = 1; }, 60);
    }

    function wave(x, y) {
      var views = $('#views');
      if (!views || reduce) return;
      var vr = views.getBoundingClientRect();
      if (typeof x !== 'number') { x = vr.left + vr.width * 0.5; y = vr.top + vr.height * 0.32; }
      var size = Math.max(vr.width, vr.height) * 1.25;
      var w = document.createElement('span');
      w.className = 'lq-wave';
      w.style.width = w.style.height = size + 'px';
      w.style.left = (x - vr.left) + 'px';
      w.style.top = (y - vr.top) + 'px';
      views.appendChild(w);
      setTimeout(function () { if (w.parentNode) w.remove(); }, 1000);
    }

    function loop() {
      bx += (tx - bx) * 0.15;
      by += (ty - by) * 0.15;
      sc += (tsc - sc) * 0.17;
      if (cursor) cursor.style.transform = 'translate3d(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
      requestAnimationFrame(loop);
    }

    function spotlight() {
      $$('.card,.mini,.panel,.preview-card').forEach(function (el) {
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect();
          el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
          el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
        });
      });
    }

    function init() {
      reduce = reduceMotion();
      layer = $('#liquidLayer');
      if (!layer) { layer = document.createElement('div'); layer.className = 'liquid-layer'; layer.id = 'liquidLayer'; document.body.appendChild(layer); }
      if (!reduce && window.matchMedia('(hover:hover)').matches) {
        cursor = document.createElement('div');
        cursor.className = 'lq-cursor';
        document.body.appendChild(cursor);
        document.addEventListener('pointermove', function (e) {
          tx = e.clientX; ty = e.clientY;
          if (!live) { live = true; bx = tx; by = ty; cursor.classList.add('on'); }
        }, { passive: true });
        document.addEventListener('pointerleave', function () { live = false; cursor.classList.remove('on'); });
        requestAnimationFrame(loop);
      }
      document.addEventListener('pointerdown', onDown, true);
      spotlight();
    }

    return { init: init, wave: wave, burst: burst, at: function () { return hasPoint ? [lastX, lastY] : null; } };
  })();

  /* =========================================================
     ROUTER
     ========================================================= */
  var current = 'dashboard';

  function mount(scope) {
    mountCounters(scope);
    mountCharts(scope);
    refreshPills();
  }

  function show(name, first) {
    var next = $('.view[data-view="' + name + '"]');
    if (!next) return;
    if (!first && VIEW_MOD[name] && !can(VIEW_MOD[name])) {
      toast((state.role || 'Your role') + ' · ' + VIEW_MOD[name] + ' not permitted');
      return;
    }
    if (name === current && !first) return;
    var prev = $('.view.active');
    current = name;

    $$('.nav-item').forEach(function (n) {
      n.classList.toggle('active', n.getAttribute('data-view') === name);
    });
    $$('.seg[data-seg="doc"] .seg-item').forEach(function (b) {
      var map = { sales: 'sales', purchase: 'purchase', inventory: 'inventory' };
      var on = b.getAttribute('data-doc') === (map[name] || '');
      b.classList.toggle('active', on);
    });
    refreshPills();

    var swap = function () {
      if (prev) prev.classList.remove('active', 'enter', 'leaving');
      next.classList.add('active');
      next.classList.remove('enter');
      void next.offsetWidth;
      next.classList.add('enter');
      mount(next);
      var act = $('.nav-item.active');
      if (act && act.animate && !reduceMotion()) {
        act.animate([
          { transform: 'scale(.95,.9)' },
          { transform: 'scale(1.035,1.045)', offset: 0.55 },
          { transform: 'none' }
        ], { duration: 520, easing: 'cubic-bezier(.34,1.4,.5,1)' });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (prev && !first) {
      var pt = LIQ.at();
      LIQ.wave(pt ? pt[0] : undefined, pt ? pt[1] : undefined);
      prev.classList.add('leaving');
      setTimeout(swap, 190);
    } else {
      swap();
    }
  }

  /* =========================================================
     FILTERS
     ========================================================= */
  function syncChips() {
    $$('#statusChips .chip').forEach(function (c) {
      c.classList.toggle('on', state.statuses.indexOf(c.getAttribute('data-status')) > -1);
    });
  }

  function syncRange() {
    var track = $('#rangeTrack');
    if (!track) return;
    var lo = $('[data-h="lo"]', track), hi = $('[data-h="hi"]', track);
    var fill = $('.range-fill', track), out = $('#rangeVal');
    var dsp = function (p) { return Math.min(97, Math.max(3, p)); };
    fill.style.left = dsp(state.lo) + '%';
    fill.style.right = (100 - dsp(state.hi)) + '%';
    lo.style.left = dsp(state.lo) + '%';
    hi.style.left = dsp(state.hi) + '%';
    if (out) out.textContent = short(amountAt(state.lo)) + ' — ' + short(amountAt(state.hi));
  }

  function initRange() {
    var track = $('#rangeTrack');
    if (!track) return;
    var lo = $('[data-h="lo"]', track), hi = $('[data-h="hi"]', track);

    function drag(handle, which) {
      handle.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        handle.setPointerCapture(e.pointerId);
        var rect = track.getBoundingClientRect();
        function move(ev) {
          var p = Math.max(0, Math.min(100, ((ev.clientX - rect.left) / rect.width) * 100));
          if (which === 'lo') state.lo = Math.min(p, state.hi - 4);
          else state.hi = Math.max(p, state.lo + 4);
          syncRange();
        }
        function up() {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          renderSales();
        }
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
      });
    }
    drag(lo, 'lo'); drag(hi, 'hi');
    syncRange();
  }

  /* =========================================================
     DOCUMENT DETAIL
     ========================================================= */
  function findDoc(code) {
    var all = SALES.concat(PURCHASE);
    for (var i = 0; i < all.length; i++) if (all[i].code === code) return all[i];
    if (code === 'PB-2207') return PURCHASE[0];
    return null;
  }

  function openDoc(code) {
    var d = findDoc(code);
    if (!d) { toast('No document ' + code); return; }
    var steps = ['Raised', 'Approved', 'Dispatched', 'Paid'];
    var done = d.status === 'paid' ? 4 : d.status === 'partial' ? 3 : 2;
    UI.drawer({
      kicker: d.meta1 || 'Document',
      title: d.code,
      sub: d.party + ' · ' + d.meta2,
      body:
        '<div class="dv-total"><span>Value</span><b>' + money(d.amt) + '</b></div>' +
        '<div class="dv-grid">' +
          '<div><span>Route</span><b>' + d.meta3 + '</b></div>' +
          '<div><span>Status</span><b><span class="badge ' + d.status + '">' + STATUS_TEXT[d.status] + '</span></b></div>' +
          '<div><span>Warehouse</span><b>' + d.dest + '</b></div>' +
          '<div><span>Reference</span><b>' + d.destSub + '</b></div>' +
        '</div>' +
        '<div class="dv-steps">' + steps.map(function (s, i) {
          return '<div class="dv-step' + (i < done ? ' done' : '') + '"><i></i><span>' + s + '</span></div>';
        }).join('') + '</div>' +
        '<div class="dv-note">' + icon('i-layers') + 'Postings are generated automatically and cached in Redis for 60 seconds.</div>',
      foot: '<button class="pill-btn ghost sm" data-x>Close</button><button class="pill-btn gold sm" data-act="print">Print</button>'
    });
  }

  function voucherLayer(code) {
    var legs = JE.filter(function (x) { return x.code === code; });
    if (!legs.length) return toast('Voucher ' + code + ' not found');
    var body = legs.map(function (l, i) {
      return '<div class="dv-leg">' +
        '<i>' + (i + 1) + '</i>' +
        '<div><b>' + l.acc + '</b><span>' + (l.dr !== '—' ? 'Debit' : 'Credit') + ' · ' + (l.dr !== '—' ? l.dr : l.cr) + '</span></div>' +
        '<em class="' + (l.dr !== '—' ? 'dr' : 'cr') + '">' + (l.dr !== '—' ? 'DR' : 'CR') + '</em>' +
        '</div>';
    }).join('');
    var bal = legs[0].dr !== '—' ? legs[0].dr : legs[0].cr;
    UI.drawer({
      kicker: 'Journal voucher',
      title: code,
      sub: legs.length + ' lines · balanced',
      body: '<div class="dv-total"><span>Voucher value</span><b>' + bal + '</b></div>' +
        '<div class="dv-legs">' + body + '</div>' +
        '<div class="dv-steps">' +
          '<div class="dv-step done"><i></i>Posted to the general ledger</div>' +
          '<div class="dv-step done"><i></i>Included in the trial balance</div>' +
          '<div class="dv-step"><i></i>Cache holds it for 60 seconds</div>' +
        '</div>' +
        '<div class="dv-note">' + icon('i-check') + '<span>Dr = Cr, so the entry balances. Ledger reads stay cached until the next posting.</span></div>',
      foot: '<button class="pill-btn ghost sm" data-x>Close</button><button class="pill-btn gold sm" data-act="trial">Open trial balance</button>'
    });
  }

  /* ---------- RBAC + master data (from the brief) ---------- */
  var MOD_PERM = ['Sales', 'Purchase', 'Inventory', 'Accounting', 'Consolidated reports', 'Master data', 'Roles & permissions'];
  var PERMS = load('perms') || {
    'Admin':          [1, 1, 1, 1, 1, 1, 1],
    'Purchase User':  [0, 1, 1, 0, 1, 1, 0],
    'Sales User':     [1, 0, 1, 0, 1, 1, 0],
    'Accountant':     [0, 0, 0, 1, 1, 1, 0]
  };
  var ROLES = ['Admin', 'Purchase User', 'Sales User', 'Accountant'];

  /* ---------- session + RBAC gate ---------- */
  var VIEW_MOD = {
    sales: 'Sales', purchase: 'Purchase', inventory: 'Inventory',
    accounting: 'Accounting', reports: 'Consolidated reports', settings: 'Master data'
  };

  function can(mod) {
    if (!mod) return true;
    var role = state.role || 'Admin';
    var i = MOD_PERM.indexOf(mod);
    if (i < 0) return true;
    var row = PERMS[role];
    if (!row) return true;
    return !!row[i];
  }

  function lockNav() {
    $$('.nav-item[data-view]').forEach(function (it) {
      var mod = VIEW_MOD[it.getAttribute('data-view')];
      var ok = can(mod);
      it.classList.toggle('locked', !ok);
      it.setAttribute('aria-disabled', ok ? 'false' : 'true');
      if (!ok) it.setAttribute('title', (state.role || '') + ' · ' + mod + ' not permitted');
      else it.removeAttribute('title');
    });
  }

  function prettyName(email) {
    var local = (email || '').split('@')[0].replace(/[._-]+/g, ' ').trim();
    if (!local) return 'Muhammad Haroon';
    return local.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function applySession(s) {
    state.role = s.role || 'Admin';
    var n = $('.p-name'), m = $('.p-mail'), b = $('.p-badge');
    if (n) n.textContent = s.name || prettyName(s.email);
    if (m) m.textContent = s.email || '';
    if (b) b.innerHTML = icon('i-star') + (state.role === 'Admin' ? 'Admin 97%' : state.role);
    lockNav();
    if (VIEW_MOD[current] && !can(VIEW_MOD[current])) show('dashboard', true);
  }

  function leaveAuth() {
    var a = $('#auth');
    if (!a) return;
    document.body.classList.remove('auth-lock');
    a.classList.add('gone');
    setTimeout(function () { a.hidden = true; a.classList.remove('gone'); }, 560);
  }

  function initAuth() {
    var auth = $('#auth');
    if (!auth) return;
    var form = $('#loginForm');
    var roles = $('#lgRoles');
    var err = $('#lgErr');
    var btn = $('#lgSubmit');

    function setRole(role) {
      state.role = role;
      $$('.auth-role', roles).forEach(function (r) {
        r.classList.toggle('active', r.getAttribute('data-role') === role);
      });
      var n = (PERMS[role] || []).filter(Boolean).length;
      var note = $('#lgPerms');
      if (note) note.textContent = (role === 'Admin' ? 'Full access' : 'Limited access') +
        ' · ' + n + ' of ' + MOD_PERM.length + ' modules';
    }

    function activeRole() {
      var on = $('.auth-role.active', roles);
      return on ? on.getAttribute('data-role') : 'Admin';
    }

    if (roles) roles.addEventListener('click', function (e) {
      var b = e.target.closest('.auth-role');
      if (!b) return;
      setRole(b.getAttribute('data-role'));
    });

    function fail(msg) {
      if (!err) return;
      err.textContent = msg;
      err.hidden = false;
      err.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' },
                   { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }],
                  { duration: 260, easing: 'ease-in-out' });
    }

    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = ($('#lgEmail').value || '').trim();
      var pass = $('#lgPass').value || '';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Enter a valid work email.');
      if (pass.length < 4) return fail('Password must be at least 4 characters.');
      if (err) err.hidden = true;

      var role = activeRole();
      btn.classList.add('loading');
      btn.querySelector('span').textContent = 'Checking access';

      setTimeout(function () {
        btn.classList.remove('loading');
        btn.querySelector('span').textContent = 'Sign in';
        var session = {
          name: email.toLowerCase() === 'haroon@ledgererp.app' ? 'Muhammad Haroon' : prettyName(email),
          email: email, role: role
        };
        store('session', $('#lgRemember').checked ? session : null);
        applySession(session);
        leaveAuth();
        show('dashboard', true);
        var pt = LIQ.at();
        LIQ.wave(pt ? pt[0] : window.innerWidth * 0.5, pt ? pt[1] : window.innerHeight * 0.5);
        toast('Signed in as ' + role + ' · RBAC applied');
      }, 780);
    });

    /* already signed in? */
    var saved = load('session');
    if (auth.hidden === false) document.body.classList.add('auth-lock');
    if (/[?&]skip=1/.test(location.search)) {
      applySession({ name: 'Muhammad Haroon', email: 'haroon@ledgererp.app', role: 'Admin' });
      document.body.classList.remove('auth-lock');
      auth.hidden = true;
      return;
    }
    if (saved && saved.email) {
      setRole(saved.role || 'Admin');
      applySession(saved);
      document.body.classList.remove('auth-lock');
      auth.hidden = true;
      return;
    }
    auth.hidden = false;
    setRole(state.role || 'Admin');
    setTimeout(function () {
      auth.scrollTop = 0;
      var f = $('#lgEmail');
      if (f && !auth.hidden && window.innerWidth > 760) f.focus({ preventScroll: true });
    }, 700);
  }

  function rolesLayer(role) {
    role = role || state.role || 'Admin';
    state.role = role;
    var matrix = MOD_PERM.map(function (m, i) {
      return '<div class="perm-row"><span>' + m + '</span>' +
        '<button class="toggle' + (PERMS[role][i] ? ' on' : '') + '" data-act="perm" data-r="' + role + '" data-m="' + i + '" aria-label="' + role + ' · ' + m + '"><i></i></button></div>';
    }).join('');
    UI.drawer({
      kicker: 'Role-based access',
      title: 'Roles & permissions',
      sub: ROLES.length + ' roles · tap a role, then flip a switch',
      body: '<div class="seg tiny role-seg">' + ROLES.map(function (r) {
          return '<button class="seg-item' + (r === role ? ' active' : '') + '" data-role="' + r + '">' + r + '</button>';
        }).join('') + '</div>' +
        '<div class="perm-list">' + matrix + '</div>' +
        '<div class="dv-note">' + icon('i-user') + '<span>Permissions are checked on login and on every write, so a Sales User never sees postings or the ledger.</span></div>',
      foot: '<button class="pill-btn ghost sm" data-act="logout">Sign out</button><button class="pill-btn gold sm" data-act="invite">Invite teammate</button>'
    });
    var seg = openLayer.querySelector('.role-seg');
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('[data-role]');
      if (!b) return;
      showRole(b.getAttribute('data-role'));
    });
    function showRole(r) {
      state.role = r;
      $$('#__roleItems [data-role], .role-seg [data-role]', openLayer).forEach(function (x) {
        x.classList.toggle('active', x.getAttribute('data-role') === r);
      });
      var list = openLayer.querySelector('.perm-list');
      list.innerHTML = MOD_PERM.map(function (m, i) {
        return '<div class="perm-row"><span>' + m + '</span>' +
          '<button class="toggle' + (PERMS[r][i] ? ' on' : '') + '" data-act="perm" data-r="' + r + '" data-m="' + i + '"><i></i></button></div>';
      }).join('');
      var head = openLayer.querySelector('.drawer-head p');
      if (head) head.textContent = r + ' · ' + PERMS[r].filter(Boolean).length + ' of ' + MOD_PERM.length + ' modules';
    }
    showRole(role);
  }

  function addMaster(kind) {
    var isParty = kind === 'party';
    formModal({
      title: isParty ? 'New party' : 'New warehouse',
      sub: 'Master data — used by every module.',
      fields: isParty ? [
        { label: 'Party name', name: 'name', type: 'text', ph: 'e.g. Indus Weavers' },
        { label: 'City', name: 'city', type: 'text', value: 'Lahore' },
        { label: 'NTN', name: 'ntn', type: 'text', value: '4210-0000-0' },
        { label: 'Credit limit (Rs)', name: 'limit', type: 'number', value: 250000 }
      ] : [
        { label: 'Warehouse name', name: 'name', type: 'text', ph: 'e.g. Multan · WH-05' },
        { label: 'City', name: 'city', type: 'text', value: 'Multan' },
        { label: 'Code', name: 'code', type: 'text', value: 'WH-05' }
      ],
      submit: isParty ? 'Add party' : 'Add warehouse',
      onSubmit: function (v) {
        if (!v.name) return toast('Name is required');
        if (isParty) {
          PARTIES.push(v.name);
          state.customer = v.name;
          state.q = v.name;
          var f = $('#fCustomer .f-value'); if (f) f.textContent = v.name;
        } else {
          var label = v.name.indexOf(' · ') > -1 ? v.name : v.city + ' · ' + v.code;
          WAREHOUSES.push(label);
          state.warehouse = label;
          var g = $('#fWarehouse .f-value'); if (g) g.textContent = label;
        }
        renderSales(); renderPurchase(); mount($('.view.active'));
        toast((isParty ? 'Party ' : 'Warehouse ') + v.name + ' added to master data');
      }
    });
  }

  function itemDrawer(sku) {
    var it = INV.filter(function (x) { return x.sku === sku; })[0];
    if (!it) return;
    UI.drawer({
      kicker: 'Inventory',
      title: it.item,
      sub: it.sku + ' · ' + it.wh,
      body:
        '<div class="dv-total"><span>On hand</span><b>' + it.on.toLocaleString('en-US') + '</b></div>' +
        '<div class="dv-grid">' +
          '<div><span>Reorder level</span><b>' + it.re.toLocaleString('en-US') + '</b></div>' +
          '<div><span>Status</span><b><span class="badge ' + it.status + '">' + it.st + '</span></b></div>' +
          '<div><span>Stock value</span><b>' + it.val + '</b></div>' +
          '<div><span>Warehouse</span><b>' + it.wh + '</b></div>' +
        '</div>' +
        '<div class="dv-note">' + icon('i-truck') + 'Below reorder — raise a purchase order or transfer stock from another warehouse.</div>',
      foot: '<button class="pill-btn ghost sm" data-act="transfer">Transfer</button><button class="pill-btn gold sm" data-act="new-po">Raise PO</button>'
    });
  }

  function notificationsLayer() {
    UI.drawer({
      kicker: 'Notifications',
      title: 'Inbox',
      sub: NOTIFS.filter(function (n) { return n.unread; }).length + ' unread',
      body: NOTIFS.map(function (n) {
        return '<div class="ntf' + (n.unread ? ' unread' : '') + '">' +
          '<span class="ntf-ico">' + icon(n.i) + '</span>' +
          '<div><b>' + n.t + '</b><span>' + n.s + '</span></div>' +
          '<time>' + n.when + '</time></div>';
      }).join(''),
      foot: '<button class="pill-btn ghost sm" data-act="clear-notifs">Mark all read</button><button class="pill-btn gold sm" data-act="go-settings-notifs">Preferences</button>'
    });
  }

  function activityLayer() {
    UI.drawer({
      kicker: 'Audit trail',
      title: 'Recent activity',
      sub: 'Everything is timestamped and attributed.',
      body: ACTIVITY.map(function (a) {
        return '<div class="act"><i></i><div><b>' + a.t + '</b><span>' + a.s + '</span></div><time>' + a.when + '</time></div>';
      }).join('')
    });
  }

  function trialLayer() {
    var rows = [
      ['Trade receivables', 'Rs 4,820,000', '—'],
      ['Cash &amp; bank', 'Rs 2,485,790', '—'],
      ['Inventory', 'Rs 7,600,000', '—'],
      ['Trade payables', '—', 'Rs 3,140,000'],
      ['Sales revenue', '—', 'Rs 32,222,000'],
      ['Cost of goods sold', 'Rs 21,400,000', '—'],
      ['Sales tax payable', '—', 'Rs 214,600']
    ];
    UI.drawer({
      kicker: 'Accounting',
      title: 'Trial balance',
      sub: 'Period Dec 2026 · balanced',
      body: '<div class="tb"><div class="tb-head"><span>Account</span><span>Debit</span><span>Credit</span></div>' +
        rows.map(function (r) {
          return '<div class="tb-row"><span>' + r[0] + '</span><span>' + r[1] + '</span><span>' + r[2] + '</span></div>';
        }).join('') +
        '<div class="tb-row tb-foot"><span>Total</span><span>Rs 36,305,790</span><span>Rs 35,576,600</span></div></div>' +
        '<div class="dv-note">' + icon('i-check') + 'Difference of Rs 729,190 is held in the current period suspense account.</div>',
      foot: '<button class="pill-btn gold sm" data-act="export">Export</button>'
    });
  }

  function paletteLayer() {
    var items = [
      { label: 'Dashboard', act: 'dash' }, { label: 'Sales orders', act: 'sales' },
      { label: 'Purchase orders', act: 'purchase' }, { label: 'Inventory', act: 'inventory' },
      { label: 'Accounting', act: 'accounting' }, { label: 'Consolidated reports', act: 'reports' },
      { label: 'Settings', act: 'settings' }, { label: 'New invoice', act: 'new-invoice' }
    ];
    var wrap = UI.modal({
      title: 'Search Ledger',
      sub: 'Jump to a module or run an action',
      body: '<div class="cmdk-search">' + icon('i-search') + '<input id="cmdkInput" placeholder="Type to filter…" autocomplete="off"></div><div class="cmdk-list" id="cmdkList">' +
        items.map(function (it, i) { return '<button class="menu-item" data-i="' + i + '"><span>' + it.label + '</span>' + icon('i-arrow') + '</button>'; }).join('') +
        '</div>',
      actions: [{ label: 'Close', kind: 'ghost' }],
      focus: true
    });
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('.menu-item');
      if (!b) return;
      var act = items[+b.getAttribute('data-i')].act;
      closeLayer();
      if (['dash', 'sales', 'purchase', 'inventory', 'accounting', 'reports', 'settings'].indexOf(act) > -1) show(act === 'dash' ? 'dashboard' : act);
      else runAction(act);
    });
    setTimeout(function () {
      var input = $('#cmdkInput');
      if (!input) return;
      input.addEventListener('input', function () {
        var q = input.value.toLowerCase();
        $$('#cmdkList .menu-item').forEach(function (el, i) {
          el.style.display = items[i].label.toLowerCase().indexOf(q) > -1 ? '' : 'none';
        });
      });
    }, 60);
  }

  /* =========================================================
     FORMS / MODALS
     ========================================================= */
  function fieldHTML(f) {
    if (f.type === 'select') {
      return '<label class="fo-field' + (f.span2 ? ' span2' : '') + '"><span>' + f.label + '</span>' +
        '<select class="fo-input fo-select" name="' + f.name + '">' +
        f.options.map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select></label>';
    }
    if (f.type === 'textarea') {
      return '<label class="fo-field span2"><span>' + f.label + '</span><textarea class="fo-input" name="' + f.name + '" rows="2" placeholder="' + (f.ph || '') + '"></textarea></label>';
    }
    return '<label class="fo-field' + (f.span2 ? ' span2' : '') + '"><span>' + f.label + '</span>' +
      '<input class="fo-input" name="' + f.name + '" type="' + (f.type || 'text') + '" value="' + (f.value || '') + '" placeholder="' + (f.ph || '') + '" autocomplete="off"></label>';
  }

  function formModal(opts) {
    var wrap = UI.modal({
      title: opts.title,
      sub: opts.sub,
      body: '<div class="fo-grid">' + opts.fields.map(fieldHTML).join('') + '</div>',
      actions: [
        { label: 'Cancel', kind: 'ghost' },
        { label: opts.submit || 'Save', kind: 'gold', run: function (el) {
          var vals = {};
          $$('[name]', el).forEach(function (i) { vals[i.name] = i.value; });
          if (opts.onSubmit) opts.onSubmit(vals);
        } }
      ],
      focus: true
    });
    return wrap;
  }

  /* =========================================================
     ACTIONS
     ========================================================= */
  var modalSeq = 0;

  function runAction(act, el) {
    /* documents & rows */
    if (act.indexOf('open-') === 0) return openDoc(act.slice(5));
    if (act.indexOf('view-') === 0) return openDoc(act.slice(5));
    if (act.indexOf('item-') === 0) return itemDrawer(act.slice(5));
    if (act.indexOf('voucher-') === 0) return voucherLayer(act.slice(8));
    if (act.indexOf('module-') === 0) { show(act.slice(7).toLowerCase()); return; }

    switch (act) {
      /* ---------- quick bar ---------- */
      case 'pick-customer':
        UI.dropdown(el, PARTIES.map(function (p) { return { label: p, active: p === state.customer }; })
          .concat([{ label: '+ Add new party…', note: 'MASTER', add: 'party' }]), function (it) {
          if (it.add) return addMaster(it.add);
          state.customer = it.label;
          $('#fCustomer .f-value').textContent = state.customer;
          state.q = state.customer === 'All parties' ? '' : state.customer;
          toast('Customer set to ' + state.customer);
        });
        break;

      case 'pick-warehouse':
        UI.dropdown(el, WAREHOUSES.map(function (w) { return { label: w, active: w === state.warehouse }; })
          .concat([{ label: '+ Add new warehouse…', note: 'MASTER', add: 'warehouse' }]), function (it) {
          if (it.add) return addMaster(it.add);
          state.warehouse = it.label;
          $('#fWarehouse .f-value').textContent = state.warehouse;
          toast('Warehouse set to ' + state.warehouse);
        });
        break;

      case 'pick-date':
        UI.dropdown(el, DATES.map(function (d) { return { label: d, active: d === state.date }; }), function (it) {
          state.date = it.label;
          $('#fDate .f-value').textContent = state.date;
          state.day = DATES.indexOf(state.date);
          renderDateStrip();
          renderSales();
          show('sales');
          toast('Showing ' + state.date);
        });
        break;

      case 'pick-scope':
        UI.dropdown(el, SCOPES.map(function (d) { return { label: d, active: d === state.scope }; }), function (it) {
          state.scope = it.label;
          $('#fScope .f-value').textContent = state.scope;
          renderSales();
          toast('Scope: ' + state.scope);
        });
        break;

      case 'pick-basis':
        UI.dropdown(el, BASES.map(function (b) { return { label: b, active: b === state.basis }; }), function (it) {
          state.basis = it.label;
          $('#fBasis .f-value').textContent = state.basis;
          toast('Accounting basis: ' + state.basis);
        });
        break;

      case 'swap':
        state.swapped = !state.swapped;
        var c = $('#fCustomer .f-value').textContent;
        var w = $('#fWarehouse .f-value').textContent;
        $('#fCustomer .f-value').textContent = state.swapped ? 'Karachi · WH-02' : state.customer;
        $('#fWarehouse .f-value').textContent = state.swapped ? 'All parties' : state.warehouse;
        toast(state.swapped ? 'Direction swapped · KHI → LHE' : 'Direction restored · LHE → KHI');
        break;

      case 'search': {
        var q = state.customer === 'All parties' ? '' : state.customer;
        state.q = q;
        state.day = null;
        state.statuses = [];
        state.lo = 0; state.hi = 100;
        syncChips(); syncRange(); renderDateStrip();
        show('sales');
        renderSales(true);
        setTimeout(function () {
          renderSales();
          toast((q ? q + ' · ' : '') + filtered().length + ' documents found');
        }, 620);
        break;
      }

      /* ---------- sales tools ---------- */
      case 'clear':
        state.q = '';
        state.day = null;
        state.statuses = [];
        state.lo = 0; state.hi = 100;
        state.sort = 'newest';
        state.customer = 'All parties';
        var cv = $('#fCustomer .f-value'); if (cv) cv.textContent = 'All parties';
        syncChips(); syncRange(); renderDateStrip(); renderSales();
        toast('Filters cleared · ' + SALES.length + ' documents');
        break;

      case 'filter':
        formModal({
          title: 'Filter documents',
          sub: 'Status, date and value — applied instantly',
          fields: [
            { label: 'Status', name: 'status', type: 'select', options: ['All', 'Paid', 'Partial', 'Overdue'] },
            { label: 'Day', name: 'day', type: 'select', options: ['All days'].concat(WEEK.map(function (w) { return w.d; })) },
            { label: 'Min amount (Rs)', name: 'min', type: 'number', value: 90000 },
            { label: 'Max amount (Rs)', name: 'max', type: 'number', value: 1350000 }
          ],
          submit: 'Apply filters',
          onSubmit: function (v) {
            state.statuses = v.status === 'All' ? [] : [v.status.toLowerCase()];
            var di = ['All days'].concat(WEEK.map(function (w) { return w.d; })).indexOf(v.day);
            state.day = di <= 0 ? null : di - 1;
            state.lo = Math.max(0, Math.min(100, (parseFloat(v.min) - AMT_MIN) / (AMT_MAX - AMT_MIN) * 100));
            state.hi = Math.max(0, Math.min(100, (parseFloat(v.max) - AMT_MIN) / (AMT_MAX - AMT_MIN) * 100));
            syncChips(); syncRange(); renderDateStrip(); renderSales();
            toast('Filters applied · ' + filtered().length + ' documents');
          }
        });
        break;

      case 'sort':
        UI.dropdown(el, [
          { label: 'Newest first', active: state.sort === 'newest', note: 'date' },
          { label: 'Value high → low', active: state.sort === 'value-high', note: 'amount' },
          { label: 'Value low → high', active: state.sort === 'value-low', note: 'amount' },
          { label: 'Party A → Z', active: state.sort === 'party', note: 'name' },
          { label: 'Code A → Z', active: state.sort === 'code', note: 'ref' }
        ], function (it, i) {
          state.sort = ['newest', 'value-high', 'value-low', 'party', 'code'][i];
          renderSales();
          toast('Sorted by ' + it.label.toLowerCase());
        });
        break;

      /* ---------- create flows ---------- */
      case 'quick-entry':
      case 'new-invoice':
        formModal({
          title: act === 'quick-entry' ? 'Quick entry' : 'New sales invoice',
          sub: 'Creates the order, reserves stock and posts the entry.',
          fields: [
            { label: 'Customer', name: 'party', type: 'select', options: PARTIES.slice(1) },
            { label: 'Warehouse', name: 'wh', type: 'select', options: WAREHOUSES },
            { label: 'Date', name: 'date', type: 'text', value: '18 Dec 2026' },
            { label: 'Items', name: 'items', type: 'number', value: 3 },
            { label: 'Amount (Rs)', name: 'amt', type: 'number', value: 480000 },
            { label: 'Notes', name: 'notes', type: 'textarea', ph: 'Optional reference for the customer' }
          ],
          submit: 'Create invoice',
          onSubmit: function (v) {
            modalSeq++;
            var code = 'SO-' + (1050 + modalSeq);
            SALES.unshift({
              code: code, party: v.party, time: 'now', day: 6,
              meta1: 'Sales order', meta2: '18 Dec · ' + v.items + ' items',
              meta3: 'LHE → KHI', dest: 'KHI', destSub: 'WH-02 · new',
              amt: parseFloat(v.amt) || 0, status: 'partial', icon: 'i-doc'
            });
            state.day = 6; state.statuses = []; state.lo = 0; state.hi = 100; state.q = '';
            renderDateStrip(); syncChips(); syncRange(); renderSales();
            show('sales');
            toast(code + ' created for ' + v.party);
          }
        });
        break;

      case 'new-po':
        formModal({
          title: 'Raise purchase order',
          sub: 'Sent to the supplier for confirmation.',
          fields: [
            { label: 'Supplier', name: 'party', type: 'select', options: ['Gulf Paper Co.', 'Indus Chemicals', 'Mehran Packaging', 'Ravi Steel Works', 'Chenab Fabrics'] },
            { label: 'Ship to', name: 'wh', type: 'select', options: WAREHOUSES },
            { label: 'Expected', name: 'eta', type: 'text', value: '24 Dec 2026' },
            { label: 'Items', name: 'items', type: 'number', value: 4 },
            { label: 'Value (Rs)', name: 'amt', type: 'number', value: 350000 }
          ],
          submit: 'Raise PO',
          onSubmit: function (v) {
            modalSeq++;
            PURCHASE.unshift({
              code: 'PO-' + (2210 + modalSeq), party: v.party, time: 'now',
              meta1: 'Pending', meta2: '18 Dec · ' + v.items + ' items', meta3: 'LON → ' + v.wh.split('·')[1].trim(),
              dest: v.wh.split('·')[1].trim(), destSub: 'ETA · ' + v.eta,
              amt: parseFloat(v.amt) || 0, status: 'partial', icon: 'i-doc'
            });
            renderPurchase();
            show('purchase');
            toast('PO raised · ' + v.party);
          }
        });
        break;

      case 'add-item':
        formModal({
          title: 'Add inventory item',
          sub: 'Creates the SKU and its opening balance.',
          fields: [
            { label: 'Item name', name: 'item', type: 'text', ph: 'e.g. Ivory Board 250gsm' },
            { label: 'Warehouse', name: 'wh', type: 'select', options: ['WH-01', 'WH-02', 'WH-03', 'WH-04'] },
            { label: 'Opening qty', name: 'on', type: 'number', value: 500 },
            { label: 'Reorder level', name: 're', type: 'number', value: 200 },
            { label: 'Value per unit', name: 'val', type: 'number', value: 480 }
          ],
          submit: 'Add item',
          onSubmit: function (v) {
            INV.unshift({
              item: v.item || 'New item', sku: 'SKU-NEW-' + (++modalSeq), wh: v.wh,
              on: parseFloat(v.on) || 0, re: parseFloat(v.re) || 0,
              val: short((parseFloat(v.on) || 0) * (parseFloat(v.val) || 0)),
              status: 'paid', st: 'Healthy'
            });
            renderInventory();
            show('inventory');
            toast('Item added · ' + (v.item || 'New item'));
          }
        });
        break;

      case 'transfer':
        formModal({
          title: 'Stock transfer',
          sub: 'Moves quantity between warehouses.',
          fields: [
            { label: 'Item', name: 'item', type: 'select', options: INV.map(function (i) { return i.item; }) },
            { label: 'From', name: 'from', type: 'select', options: ['WH-01', 'WH-02', 'WH-03', 'WH-04'] },
            { label: 'To', name: 'to', type: 'select', options: ['WH-01', 'WH-02', 'WH-03', 'WH-04'] },
            { label: 'Quantity', name: 'qty', type: 'number', value: 100 }
          ],
          submit: 'Transfer',
          onSubmit: function (v) {
            toast(v.qty + ' × ' + v.item + ' moved ' + v.from + ' → ' + v.to);
          }
        });
        break;

      case 'new-je':
      case 'post-entry':
        formModal({
          title: 'Journal entry',
          sub: 'Debits must equal credits before posting.',
          fields: [
            { label: 'Debit account', name: 'dr', type: 'select', options: ['Trade receivables', 'Cash & bank', 'Inventory', 'Cost of goods sold', 'Salaries & wages'] },
            { label: 'Credit account', name: 'cr', type: 'select', options: ['Sales revenue', 'Trade payables', 'Cash & bank', 'Sales tax payable'] },
            { label: 'Amount (Rs)', name: 'amt', type: 'number', value: 250000 },
            { label: 'Narration', name: 'note', type: 'text', value: 'Adjustment · Dec 2026' }
          ],
          submit: 'Post entry',
          onSubmit: function (v) {
            JE.unshift({ code: 'JV-' + (4830 + (++modalSeq)), acc: v.dr + ' — ' + v.note, dr: money(parseFloat(v.amt) || 0), cr: '—' });
            JE.unshift({ code: 'JV-' + (4830 + modalSeq), acc: v.cr + ' — ' + v.note, dr: '—', cr: money(parseFloat(v.amt) || 0) });
            renderAccounting();
            show('accounting');
            toast('Posted ' + money(parseFloat(v.amt) || 0) + ' · debits = credits');
          }
        });
        break;

      case 'add-entry':
        toast('Opening top-up entry');
        runAction('new-je', el);
        break;

      case 'invite':
        formModal({
          title: 'Invite teammate',
          sub: 'They get an email with the role you pick.',
          fields: [
            { label: 'Email', name: 'email', type: 'text', ph: 'name@company.com' },
            { label: 'Role', name: 'role', type: 'select', options: ['Sales user', 'Purchase user', 'Accountant', 'Admin'] },
            { label: 'Warehouse access', name: 'wh', type: 'select', options: SCOPES }
          ],
          submit: 'Send invite',
          onSubmit: function (v) {
            toast('Invite sent to ' + (v.email || 'teammate') + ' as ' + v.role);
          }
        });
        break;

      /* ---------- rail ---------- */
      case 'toggle-panel':
        document.body.classList.toggle('nav-collapsed');
        setTimeout(refreshPills, 260);
        toast(document.body.classList.contains('nav-collapsed') ? 'Sidebar collapsed' : 'Sidebar expanded');
        break;
      case 'palette': paletteLayer(); break;
      case 'activity': activityLayer(); break;
      case 'bell': notificationsLayer(); break;
      case 'clear-notifs': NOTIFS.forEach(function (n) { n.unread = false; }); closeLayer(); toast('All notifications marked read'); break;
      case 'go-settings-notifs': closeLayer(); show('settings'); showSettingsTab('notifications'); break;

      /* ---------- others ---------- */
      case 'roles': rolesLayer(); break;
      case 'logout':
        closeLayer();
        store('session', null);
        var authEl = $('#auth');
        if (authEl) {
          authEl.hidden = false;
          document.body.classList.add('auth-lock');
          requestAnimationFrame(function () { authEl.classList.remove('gone'); });
        }
        state.role = 'Admin';
        show('dashboard', true);
        toast('Signed out');
        break;
      case 'perm':
        var rl = el.getAttribute('data-r'), mi = +el.getAttribute('data-m');
        PERMS[rl][mi] = PERMS[rl][mi] ? 0 : 1;
        el.classList.toggle('on', !!PERMS[rl][mi]);
        store('perms', PERMS);
        lockNav();
        toast(rl + ' · ' + MOD_PERM[mi] + (PERMS[rl][mi] ? ' allowed' : ' blocked'));
        break;
      case 'trial': trialLayer(); break;
      case 'ledger': trialLayer(); break;
      case 'refresh':
        $$('[data-done]').forEach(function (e) { e.dataset.done = '0'; });
        mount($('.view.active'));
        toast('Synced · cache refreshed from Redis');
        break;
      case 'export': case 'export-csv':
        toast('CSV exported · 1,284 rows');
        break;
      case 'export-pdf':
        toast('PDF generated · consolidated report');
        break;
      case 'print':
        toast('Print dialog ready');
        setTimeout(function () { try { window.print(); } catch (e) {} }, 400);
        break;
      case 'backup':
        toast('Backup started · encrypted snapshot');
        break;
      case 'reset-data':
        toast('Demo data restored to 18 Dec 2026');
        setTimeout(function () { location.reload(); }, 900);
        break;
      case 'help-docs':
        toast('Opening documentation · docs.ledgererp.app');
        break;
      case 'help-ticket':
        formModal({
          title: 'Contact support',
          sub: 'Average reply time 14 minutes.',
          fields: [
            { label: 'Subject', name: 'subj', type: 'text', value: 'Question about inventory valuation' },
            { label: 'Message', name: 'msg', type: 'textarea', ph: 'Tell us what happened…' }
          ],
          submit: 'Send ticket',
          onSubmit: function (v) { toast('Ticket created · we reply within 14 minutes'); }
        });
        break;
      case 'save-profile': {
        var name = $('#profileForm [name="name"]').value;
        var mail = $('#profileForm [name="email"]').value;
        $('#pvName').textContent = name;
        $('#pvMail').textContent = mail;
        var pn = $('.p-name'); if (pn) pn.textContent = name;
        var pm = $('.p-mail'); if (pm) pm.textContent = mail;
        toast('Profile saved');
        break;
      }
      case 'undo-profile':
        $('#profileForm [name="name"]').value = 'Muhammad Haroon';
        $('#profileForm [name="email"]').value = 'haroon@ledgererp.app';
        toast('Changes undone');
        break;
      case 'save-company': toast('Company details saved'); break;
      case 'undo-company':
        $('#companyForm [name="legal"]').value = 'Ledger Trading (Pvt) Ltd';
        toast('Company changes undone');
        break;
      default:
        if (act) toast(act.replace(/-/g, ' '));
    }
  }

  /* =========================================================
     SETTINGS TABS
     ========================================================= */
  var SET_META = {
    profile: ['Settings', 'Your details and membership.'],
    company: ['Settings', 'Company profile used on every document.'],
    appearance: ['Settings', 'Make Ledger yours: theme, colours, shape and motion.'],
    notifications: ['Settings', 'Choose what reaches you.'],
    help: ['Help & support', 'Short answers, and a human when you need one.'],
    data: ['Settings', 'Your data, backups and exports.']
  };

  function showSettingsTab(tab) {
    state.setTab = tab;
    $$('[data-panel]').forEach(function (p) {
      var on = p.getAttribute('data-panel') === tab;
      p.hidden = !on;
      if (on) {
        p.classList.remove('enter');
        void p.offsetWidth;
        p.classList.add('enter');
      }
    });
    var meta = SET_META[tab] || SET_META.profile;
    var t = $('#setTitle'), s = $('#setSub');
    if (t) t.textContent = meta[0];
    if (s) s.textContent = meta[1];
    $$('.seg[data-seg="settings"] .seg-item').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });
    refreshPills();
    mount($('.view[data-view="settings"]'));
  }

  /* =========================================================
     APPEARANCE
     ========================================================= */
  function paletteTokens(p) {
    var map = {
      brass: ['#d5a42c', '#405b53', '#e1ebe5'],
      harbour: ['#3d7fa8', '#20415c', '#e2ecf2'],
      terracotta: ['#c2683f', '#5a3a2e', '#f1e7e1'],
      runway: ['#d1495b', '#2f2b3a', '#e9e6ee'],
      lagoon: ['#2fa79b', '#1f4b4a', '#e0eeeb']
    };
    return map[p] || map.brass;
  }

  function paintTokens(p) {
    var t = paletteTokens(p);
    $('#cPrimary').textContent = t[0];
    $('#cSecondary').textContent = t[1];
    $('#cTint').textContent = t[2];
    $('#cPrimary').nextElementSibling.style.background = t[0];
    $('#cSecondary').nextElementSibling.style.background = t[1];
    $('#cTint').nextElementSibling.style.background = t[2];
  }

  function store(key, val) { try { localStorage.setItem('ledger.' + key, JSON.stringify(val)); } catch (e) {} }
  function load(key) { try { return JSON.parse(localStorage.getItem('ledger.' + key)); } catch (e) { return null; } }

  function save() {
    try {
      localStorage.setItem('ledger.prefs', JSON.stringify({
        pal: document.documentElement.getAttribute('data-pal') || 'brass',
        theme: document.documentElement.getAttribute('data-theme') || 'light',
        style: document.documentElement.getAttribute('data-style') || 'solid',
        fs: document.documentElement.style.getPropertyValue('--fs') || 1,
        radius: document.documentElement.style.getPropertyValue('--radius') || '20px'
      }));
    } catch (e) {}
  }

  function initAppearance() {
    var root = document.documentElement;

    $$('#palettes .swatch').forEach(function (sw) {
      sw.addEventListener('click', function () {
        $$('#palettes .swatch').forEach(function (o) { o.classList.remove('active'); });
        sw.classList.add('active');
        var p = sw.getAttribute('data-pal');
        if (p === 'brass') root.removeAttribute('data-pal'); else root.setAttribute('data-pal', p);
        paintTokens(p);
        mount($('.view.active'));
        save();
        toast('Palette · ' + sw.textContent.trim());
      });
    });

    var themeSeg = $('#themeSeg');
    if (themeSeg) $$('.seg-item', themeSeg).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.textContent.trim().toLowerCase();
        if (v === 'system') root.setAttribute('data-theme', window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        else root.setAttribute('data-theme', v === 'dark' ? 'dark' : 'light');
        save();
      });
    });

    var fseg = $('#fontSeg');
    if (fseg) $$('.seg-item', fseg).forEach(function (b, i) {
      b.addEventListener('click', function () {
        root.style.setProperty('--font-display', i === 1 ? "'Oswald'" : "'Urbanist'");
        root.style.setProperty('--display-weight', i === 1 ? '400' : '500');
        mount($('.view.active'));
        save();
      });
    });

    var sseg = $('#styleSeg');
    if (sseg) $$('.seg-item', sseg).forEach(function (b, i) {
      b.addEventListener('click', function () {
        root.setAttribute('data-style', i === 1 ? 'glass' : 'solid');
        save();
      });
    });

    var glow = $('#glowRange');
    if (glow) glow.addEventListener('input', function () {
      root.style.setProperty('--glow', (glow.value / 100).toFixed(2));
      $('#glowVal').textContent = glow.value + '%';
    });

    var rnd = $('#roundRange');
    if (rnd) rnd.addEventListener('input', function () {
      root.style.setProperty('--radius', rnd.value + 'px');
      root.style.setProperty('--radius-lg', (parseInt(rnd.value, 10) + 4) + 'px');
      root.style.setProperty('--radius-sm', Math.max(6, parseInt(rnd.value, 10) - 6) + 'px');
      $('#roundVal').textContent = rnd.value + 'px';
      save();
    });
  }

  /* =========================================================
     GLOBAL DELEGATION
     ========================================================= */
  function bindGlobal() {
    $$('.nav-item').forEach(function (n) {
      n.addEventListener('click', function () { show(n.getAttribute('data-view')); });
    });

    document.addEventListener('click', function (e) {
      var actEl = e.target.closest('[data-act]');
      if (actEl) {
        e.preventDefault();
        var a = actEl.getAttribute('data-act');
        if (a) runAction(a, actEl);
        return;
      }
      var day = e.target.closest('.dchip');
      if (day) {
        state.day = +day.getAttribute('data-day');
        renderDateStrip(); renderSales();
        toast('Showing ' + WEEK[state.day].d);
        return;
      }
      var chip = e.target.closest('#statusChips .chip');
      if (chip) {
        var s = chip.getAttribute('data-status');
        var i = state.statuses.indexOf(s);
        if (i > -1) state.statuses.splice(i, 1); else state.statuses.push(s);
        syncChips(); renderSales();
        toast(state.statuses.length ? 'Status: ' + state.statuses.join(', ') : 'All statuses');
        return;
      }
      var tg = e.target.closest('.toggle');
      if (tg) {
        tg.classList.toggle('on');
        toast((tg.getAttribute('data-toggle') || 'Setting') + ' ' + (tg.classList.contains('on') ? 'on' : 'off'));
        return;
      }
      if (e.target.closest('#faqList summary')) return;
    });

    $$('#statusChips .chip').forEach(function (c) {
      c.setAttribute('data-status', c.textContent.trim().split(' ')[0].toLowerCase());
    });

    var help = $('#helpSearch');
    if (help) help.addEventListener('input', function () {
      var q = help.value.toLowerCase();
      var shown = 0;
      $$('#faqList .faq-item').forEach(function (it) {
        var hit = it.textContent.toLowerCase().indexOf(q) > -1;
        it.style.display = hit ? '' : 'none';
        if (hit && q) it.open = true;
        if (hit) shown++;
      });
      var none = $('#faqEmpty');
      if (!none) {
        none = document.createElement('div');
        none.id = 'faqEmpty';
        none.className = 'empty';
        none.style.padding = '28px 10px';
        none.innerHTML = icon('i-search') + '<b>No answer matched “' + q + '”</b><span>Try “invoice”, “stock”, “roles” or contact support.</span>';
        $('#faqList').appendChild(none);
      }
      none.querySelector('b').textContent = 'No answer matched “' + help.value + '”';
      none.style.display = shown ? 'none' : '';
    });

    window.addEventListener('resize', refreshPills);
  }

  /* =========================================================
     BOOT
     ========================================================= */
  function boot() {
    renderDateStrip();
    renderSales();
    renderPurchase();
    renderInventory();
    renderAccounting();
    renderReports();
    syncChips();
    syncRange();

    LIQ.init();
    $$('.seg').forEach(initSeg);
    initRange();
    initAppearance();
    if ($('[data-panel]')) showSettingsTab('profile');
    initAuth();
    paintTokens('brass');
    bindGlobal();

    show('dashboard', true);

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshPills);
    setTimeout(refreshPills, 500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
