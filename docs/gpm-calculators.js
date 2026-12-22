/* GPM owner calculators: three tools for rental property owners on goodpropertymanager.com.
   A Carrot page holds <div id="gpm-calc" data-calc="investment | vacancy | rent-vs-sell"></div> and loads this script.
   The words that explain each calculator live in the Carrot page itself, so Google and AI assistants can read them
   without running the script. Nothing typed here is sent anywhere: all the math runs in the visitor's browser.

   GPM's own fees are the defaults (see the Pricing page). If pricing changes, change FEES below. */
(function () {
  var FEES = { rate: 8, minimum: 89, placement: 750 };
  var PHONE = '(601) 300-2050', TEL = 'tel:+16013002050', EVAL = '/free-rental-evaluation/';

  var root = document.getElementById('gpm-calc');
  if (!root) return;
  var kind = root.getAttribute('data-calc') || 'investment';

  if (!document.getElementById('gpm-calc-css')) {
    var css = document.createElement('style'); css.id = 'gpm-calc-css';
    css.textContent = [
      '#gpm-calc { --navy: #1e2a44; --gold: #c49a45; --gold-deep: #85621f; --ink: #1f2430; --muted: #5c6475; --line: #e1e4ea; --mist: #f4f5f8; --ok: #1d7a46; --ok-bg: #edf7f1; --no: #b3261e; --no-bg: #fbeeed; color: var(--ink); font-family: Figtree, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 16px; line-height: 1.5; margin: 28px 0; }',
      '#gpm-calc, #gpm-calc * { box-sizing: border-box; }',
      '#gpm-calc .gk-card { border: 1px solid var(--line); border-radius: 16px; overflow: hidden; background: #fff; box-shadow: 0 1px 2px rgba(30,42,68,.06), 0 14px 34px -14px rgba(30,42,68,.28); display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); }',
      '#gpm-calc .gk-in { padding: 26px 28px 30px; display: grid; gap: 22px; align-content: start; background: #fff; color: var(--ink); max-width: none; width: auto; margin: 0; border: 0; border-radius: 0; box-shadow: none; }',
      '#gpm-calc .gk-out { padding: 26px 28px 30px; background: var(--navy); color: #f2f3f6; display: grid; gap: 18px; align-content: start; }',
      '#gpm-calc fieldset { border: 0; padding: 0; margin: 0; display: grid; gap: 12px; min-width: 0; }',
      '#gpm-calc legend { font-family: "Source Serif 4", Georgia, serif; font-weight: 700; font-size: 19px; color: var(--navy); padding: 0; margin: 0 0 4px; border: 0; width: auto; }',
      '#gpm-calc .gk-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 16px; }',
      '#gpm-calc label { display: grid; gap: 5px; font-size: 14px; font-weight: 600; color: var(--ink); margin: 0; }',
      '#gpm-calc label small { font-weight: 400; color: var(--muted); font-size: 12.5px; }',
      '#gpm-calc .gk-field { display: flex; align-items: center; border: 1px solid #c9ceda; border-radius: 8px; background: #fff; overflow: hidden; }',
      '#gpm-calc .gk-field:focus-within { border-color: var(--navy); box-shadow: 0 0 0 3px rgba(196,154,69,.35); }',
      '#gpm-calc .gk-field span { padding: 0 10px; color: var(--muted); font-weight: 500; font-size: 15px; flex: none; }',
      '#gpm-calc .gk-field input { flex: 1 1 auto; min-width: 0; width: 100%; height: auto; margin: 0; border: 0; outline: 0; box-shadow: none; background: transparent; font: inherit; font-size: 16px; font-variant-numeric: tabular-nums; color: var(--ink); padding: 10px 10px 10px 0; }',
      '#gpm-calc .gk-field span + input { padding-left: 0; } #gpm-calc .gk-field input:first-child { padding-left: 12px; }',
      '#gpm-calc details { border-top: 1px solid var(--line); padding-top: 14px; }',
      '#gpm-calc summary { cursor: pointer; font-weight: 600; color: var(--gold-deep); font-size: 15px; }',
      '#gpm-calc details .gk-grid { margin-top: 14px; }',
      '#gpm-calc .gk-big { display: grid; gap: 2px; }',
      '#gpm-calc .gk-big span { font-size: 13px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #b9c0cf; }',
      '#gpm-calc .gk-big b { font-family: "Source Serif 4", Georgia, serif; font-size: clamp(34px, 4.4vw, 46px); line-height: 1.05; color: #fff; font-variant-numeric: tabular-nums; }',
      '#gpm-calc .gk-big b.neg { color: #ffb4ab; } #gpm-calc .gk-big b.pos { color: #a8e0bf; }',
      '#gpm-calc .gk-big em { font-style: normal; font-size: 14.5px; color: #c9d0de; }',
      '#gpm-calc .gk-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 18px; padding: 16px 0; border-top: 1px solid rgba(255,255,255,.16); border-bottom: 1px solid rgba(255,255,255,.16); }',
      '#gpm-calc .gk-stats div { display: grid; gap: 1px; } #gpm-calc .gk-stats span { font-size: 13.5px; color: #b9c0cf; } #gpm-calc .gk-stats b { font-size: 20px; color: #fff; font-variant-numeric: tabular-nums; }',
      '#gpm-calc .gk-rows { display: grid; gap: 7px; font-size: 14.5px; margin: 0; padding: 0; list-style: none; }',
      '#gpm-calc .gk-rows li { display: flex; justify-content: space-between; gap: 16px; color: #c9d0de; margin: 0; } #gpm-calc .gk-rows li b { color: #fff; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }',
      '#gpm-calc .gk-rows li.tot { border-top: 1px solid rgba(255,255,255,.16); padding-top: 8px; margin-top: 2px; color: #fff; font-weight: 600; }',
      '#gpm-calc .gk-verdict { border-radius: 10px; padding: 12px 14px; font-size: 15px; background: rgba(255,255,255,.08); color: #f2f3f6; }',
      '#gpm-calc .gk-cta { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 4px; }',
      '#gpm-calc .gk-btn { display: inline-flex; align-items: center; justify-content: center; font: inherit; font-weight: 600; font-size: 15.5px; padding: 12px 18px; border-radius: 8px; text-decoration: none !important; border: 1px solid transparent; }',
      '#gpm-calc .gk-btn-gold { background: var(--gold); color: #1a1a1a !important; } #gpm-calc .gk-btn-gold:hover { background: #d1a955; }',
      '#gpm-calc .gk-btn-line { border-color: rgba(255,255,255,.4); color: #fff !important; } #gpm-calc .gk-btn-line:hover { background: rgba(255,255,255,.08); }',
      '#gpm-calc .gk-note { font-size: 13px; color: #b9c0cf; margin: 0; }',
      '#gpm-calc .gk-wide { grid-column: 1 / -1; padding: 22px 28px 28px; border-top: 1px solid var(--line); overflow-x: auto; }',
      '#gpm-calc .gk-wide h3 { font-family: "Source Serif 4", Georgia, serif; font-size: 19px; color: var(--navy); margin: 0 0 12px; }',
      '#gpm-calc table { width: 100%; border-collapse: collapse; font-size: 14.5px; font-variant-numeric: tabular-nums; margin: 0; }',
      '#gpm-calc th, #gpm-calc td { padding: 8px 10px; text-align: right; border: 0; border-bottom: 1px solid var(--line); white-space: nowrap; background: transparent; }',
      '#gpm-calc th { font-size: 12.5px; letter-spacing: .04em; text-transform: uppercase; color: var(--muted); font-weight: 700; } #gpm-calc th:first-child, #gpm-calc td:first-child { text-align: left; }',
      '#gpm-calc td.neg { color: var(--no); } #gpm-calc td.win { font-weight: 700; color: var(--ok); }',
      '@media (max-width: 820px) { #gpm-calc .gk-card { grid-template-columns: minmax(0, 1fr); } #gpm-calc .gk-in, #gpm-calc .gk-out { padding: 22px 18px 24px; } #gpm-calc .gk-wide { padding: 20px 18px 22px; } }',
      '@media (max-width: 460px) { #gpm-calc .gk-grid { grid-template-columns: minmax(0, 1fr); } }'
    ].join('\n');
    document.head.appendChild(css);
  }

  /* ---------- helpers ---------- */
  function money(n, cents) {
    if (!isFinite(n)) n = 0;
    var s = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
    return (n < 0 ? '−$' : '$') + s;
  }
  function pct(n) { return isFinite(n) ? (Math.round(n * 10) / 10).toFixed(1) + '%' : '—'; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // Standard fixed-rate payment. rate is the yearly percent, years the loan term.
  function payment(principal, rate, years) {
    var n = Math.round(years * 12), r = rate / 100 / 12;
    if (principal <= 0 || n <= 0) return 0;
    return r === 0 ? principal / n : principal * r / (1 - Math.pow(1 + r, -n));
  }
  // GPM's monthly fee on one month of collected rent: a percent with a dollar minimum, and nothing when no rent comes in.
  function mgmtFee(collected, rate, minimum) { return collected <= 0 ? 0 : Math.max(collected * rate / 100, minimum); }

  // field(id, label, value, { pre: '$', post: '%', hint: '...', step: 1 })
  function field(id, label, value, o) {
    o = o || {};
    return '<label for="gk-' + id + '">' + esc(label) + (o.hint ? ' <small>' + esc(o.hint) + '</small>' : '') +
      '<span class="gk-field">' + (o.pre ? '<span>' + o.pre + '</span>' : '') +
      '<input id="gk-' + id + '" data-k="' + id + '" type="number" inputmode="decimal" min="0" step="' + (o.step || 'any') + '" value="' + value + '">' +
      (o.post ? '<span>' + esc(o.post) + '</span>' : '') + '</span></label>';
  }
  function read() {
    var v = {};
    Array.prototype.forEach.call(root.querySelectorAll('input[data-k]'), function (el) {
      var n = parseFloat(el.value); v[el.getAttribute('data-k')] = isFinite(n) && n >= 0 ? n : 0;
    });
    return v;
  }
  function set(id, html) { var el = root.querySelector('[data-o="' + id + '"]'); if (el) el.innerHTML = html; }
  function tone(id, n) { var el = root.querySelector('[data-o="' + id + '"]'); if (el) el.className = n < 0 ? 'neg' : n > 0 ? 'pos' : ''; }
  function cta(line) {
    return '<div class="gk-cta"><a class="gk-btn gk-btn-gold" href="' + EVAL + '">Get a free rental evaluation</a>' +
      '<a class="gk-btn gk-btn-line" href="' + TEL + '">Call ' + PHONE + '</a></div>' +
      '<p class="gk-note">' + line + ' These are estimates, not advice. Nothing you type here is saved or sent to us.</p>';
  }
  var feeHint = FEES.rate + '% of collected rent, $' + FEES.minimum + ' minimum';

  /* ---------- 1. Rental investment calculator ---------- */
  var investment = {
    html: function () {
      return '<div class="gk-card"><div class="gk-in">' +
        '<fieldset><legend>Purchase and loan</legend><div class="gk-grid">' +
        field('price', 'Purchase price', 120000, { pre: '$', step: 1000 }) +
        field('down', 'Down payment', 20, { post: '%' }) +
        field('rate', 'Interest rate', 7, { post: '%', step: 0.125 }) +
        field('term', 'Loan term', 30, { post: 'years', step: 1 }) +
        field('closing', 'Closing costs', 3500, { pre: '$', step: 100 }) +
        field('repairs', 'Repairs at purchase', 5000, { pre: '$', step: 100 }) +
        '</div></fieldset>' +
        '<fieldset><legend>Income and expenses</legend><div class="gk-grid">' +
        field('rent', 'Monthly rent', 1295, { pre: '$', step: 5 }) +
        field('taxes', 'Property taxes', 1500, { pre: '$', post: '/yr', step: 50 }) +
        field('ins', 'Insurance', 1400, { pre: '$', post: '/yr', step: 50 }) +
        field('hoa', 'HOA', 0, { pre: '$', post: '/mo', step: 5 }) +
        '</div></fieldset>' +
        '<details><summary>Adjust vacancy, management and upkeep</summary><div class="gk-grid">' +
        field('vac', 'Vacancy allowance', 6, { post: '%', hint: 'of the year empty' }) +
        field('fee', 'Management fee', FEES.rate, { post: '%', hint: 'of collected rent' }) +
        field('min', 'Monthly fee minimum', FEES.minimum, { pre: '$' }) +
        field('place', 'Tenant placement fee', FEES.placement, { pre: '$' }) +
        field('turn', 'Years between tenants', 3, { post: 'years', step: 0.5 }) +
        field('maint', 'Maintenance', 8, { post: '%', hint: 'of rent' }) +
        field('res', 'Reserve for roof, HVAC', 5, { post: '%', hint: 'of rent' }) +
        '</div></details></div>' +
        '<div class="gk-out" aria-live="polite">' +
        '<div class="gk-big"><span>Monthly cash flow</span><b data-o="cf"></b><em data-o="cfline"></em></div>' +
        '<div class="gk-stats"><div><span>Cash-on-cash return</span><b data-o="coc"></b></div><div><span>Cap rate</span><b data-o="cap"></b></div>' +
        '<div><span>Cash needed to buy</span><b data-o="cash"></b></div><div><span>Net operating income</span><b data-o="noi"></b></div></div>' +
        '<ul class="gk-rows" data-o="rows"></ul>' +
        cta('The management fee uses GPM’s published pricing (' + feeHint + ', no fee in a month with no rent).') +
        '</div></div>';
    },
    calc: function (v) {
      var loan = v.price * (1 - Math.min(v.down, 100) / 100), pi = payment(loan, v.rate, v.term);
      var occ = 1 - Math.min(v.vac, 100) / 100;
      var collected = v.rent * occ;                                   // average month
      var fee = mgmtFee(v.rent, v.fee, v.min) * occ;                   // charged only in months rent comes in
      var placement = v.turn > 0 ? v.place / v.turn / 12 : 0;
      var maint = v.rent * v.maint / 100, res = v.rent * v.res / 100;
      var opex = fee + placement + v.taxes / 12 + v.ins / 12 + v.hoa + maint + res;
      var noi = (collected - opex) * 12, cf = collected - opex - pi;
      var cash = v.price * Math.min(v.down, 100) / 100 + v.closing + v.repairs;
      set('cf', money(cf)); tone('cf', cf);
      set('cfline', money(cf * 12) + ' a year, after the mortgage and every cost below');
      set('coc', cash > 0 ? pct(cf * 12 / cash * 100) : '—');
      set('cap', v.price > 0 ? pct(noi / v.price * 100) : '—');
      set('cash', money(cash)); set('noi', money(noi) + '/yr');
      var rows = [['Rent after ' + pct(v.vac) + ' vacancy', collected], ['Management fee', -fee], ['Tenant placement, averaged', -placement],
        ['Taxes and insurance', -(v.taxes + v.ins) / 12], ['HOA', -v.hoa], ['Maintenance', -maint], ['Reserves', -res], ['Mortgage (principal and interest)', -pi]];
      set('rows', rows.filter(function (r) { return r[1] !== 0 || r[0].indexOf('Rent') === 0; }).map(function (r) {
        return '<li>' + r[0] + '<b>' + money(r[1]) + '</b></li>';
      }).join('') + '<li class="tot">Monthly cash flow<b>' + money(cf) + '</b></li>');
    }
  };

  /* ---------- 2. Vacancy loss calculator ---------- */
  var vacancy = {
    html: function () {
      return '<div class="gk-card"><div class="gk-in">' +
        '<fieldset><legend>The vacancy</legend><div class="gk-grid">' +
        field('rent', 'Monthly rent', 1295, { pre: '$', step: 5 }) +
        field('days', 'Days vacant', 45, { post: 'days', step: 1 }) +
        '</div></fieldset>' +
        '<fieldset><legend>What you still pay while it is empty</legend><div class="gk-grid">' +
        field('mort', 'Mortgage payment', 650, { pre: '$', post: '/mo', step: 10 }) +
        field('tih', 'Taxes, insurance, HOA', 240, { pre: '$', post: '/mo', step: 10 }) +
        field('util', 'Utilities and lawn care', 150, { pre: '$', post: '/mo', step: 10 }) +
        field('turn', 'Turnover costs', 1200, { pre: '$', hint: 'cleaning, paint, repairs', step: 50 }) +
        '</div></fieldset></div>' +
        '<div class="gk-out" aria-live="polite">' +
        '<div class="gk-big"><span>Total cost of this vacancy</span><b data-o="total"></b><em data-o="line"></em></div>' +
        '<div class="gk-stats"><div><span>Each extra day</span><b data-o="day"></b></div><div><span>Each extra week</span><b data-o="week"></b></div></div>' +
        '<ul class="gk-rows" data-o="rows"></ul>' +
        '<ul class="gk-rows" data-o="cmp"></ul>' +
        cta('GPM charges no monthly management fee while a home is vacant, so our fee is not one of these costs.') +
        '</div></div>';
    },
    calc: function (v) {
      var dRent = v.rent * 12 / 365, dHold = (v.mort + v.tih + v.util) * 12 / 365;
      function total(days) { return (dRent + dHold) * days + v.turn; }
      var t = total(v.days);
      set('total', money(t)); tone('total', -t);
      set('line', v.days + ' days empty, about ' + (v.rent > 0 ? (Math.round(t / v.rent * 10) / 10) : 0) + ' months of rent');
      set('day', money(dRent + dHold)); set('week', money((dRent + dHold) * 7));
      set('rows', '<li>Rent you do not collect<b>' + money(dRent * v.days) + '</b></li><li>Holding costs you still pay<b>' + money(dHold * v.days) +
        '</b></li><li>Turnover costs<b>' + money(v.turn) + '</b></li><li class="tot">Total<b>' + money(t) + '</b></li>');
      set('cmp', [30, 60, 90].map(function (d) { return '<li>If it sits ' + d + ' days<b>' + money(total(d)) + '</b></li>'; }).join(''));
    }
  };

  /* ---------- 3. Rent vs. sell calculator ---------- */
  var rentVsSell = {
    html: function () {
      return '<div class="gk-card"><div class="gk-in">' +
        '<fieldset><legend>Your home and mortgage</legend><div class="gk-grid">' +
        field('value', 'Home value today', 165000, { pre: '$', step: 1000 }) +
        field('bal', 'Mortgage balance', 98000, { pre: '$', hint: '0 if paid off', step: 1000 }) +
        field('rate', 'Interest rate', 4.5, { post: '%', step: 0.125 }) +
        field('pi', 'Principal and interest', 720, { pre: '$', post: '/mo', step: 10 }) +
        '</div></fieldset>' +
        '<fieldset><legend>Renting it out</legend><div class="gk-grid">' +
        field('rent', 'Expected monthly rent', 1450, { pre: '$', step: 5 }) +
        field('tih', 'Taxes, insurance, HOA', 290, { pre: '$', post: '/mo', step: 10 }) +
        field('years', 'Years you would keep it', 5, { post: 'years', step: 1 }) +
        field('appr', 'Home appreciation', 3, { post: '%/yr', step: 0.5 }) +
        '</div></fieldset>' +
        '<details><summary>Adjust fees, vacancy, upkeep and selling costs</summary><div class="gk-grid">' +
        field('fee', 'Management fee', FEES.rate, { post: '%', hint: 'of collected rent' }) +
        field('min', 'Monthly fee minimum', FEES.minimum, { pre: '$' }) +
        field('vac', 'Vacancy allowance', 6, { post: '%' }) +
        field('maint', 'Maintenance', 1, { post: '%', hint: 'of home value a year' }) +
        field('bump', 'Rent increase', 2, { post: '%/yr', step: 0.5 }) +
        field('sell', 'Selling costs', 7, { post: '%', hint: 'commissions and closing' }) +
        field('inv', 'Return if you invest the cash', 5, { post: '%/yr', step: 0.5 }) +
        '</div></details></div>' +
        '<div class="gk-out" aria-live="polite">' +
        '<div class="gk-big"><span>If you rent it, then sell</span><b data-o="keep"></b><em data-o="keepline"></em></div>' +
        '<div class="gk-big"><span>If you sell today</span><b data-o="now"></b><em data-o="nowline"></em></div>' +
        '<div class="gk-verdict" data-o="verdict"></div>' +
        '<ul class="gk-rows" data-o="rows"></ul>' +
        cta('Before income and capital gains taxes. If this has been your primary residence, ask your CPA about the capital gains exclusion before you decide.') +
        '</div><div class="gk-wide"><h3>Year by year</h3><div data-o="table"></div></div></div>';
    },
    calc: function (v) {
      var years = Math.max(1, Math.min(40, Math.round(v.years || 1)));
      var sellPct = Math.min(v.sell, 100) / 100, r = v.rate / 100 / 12, occ = 1 - Math.min(v.vac, 100) / 100;
      var cashNow = v.value * (1 - sellPct) - v.bal;                  // walk-away money if sold today
      var bal = v.bal, value = v.value, rent = v.rent, cum = 0, body = '', last = null, firstYearCash = 0;
      for (var y = 1; y <= years; y++) {
        var paid = 0;
        for (var m = 0; m < 12 && bal > 0.005; m++) {                 // the mortgage is paid down month by month until it is gone
          var interest = bal * r, pay = Math.min(v.pi, bal + interest);
          bal = bal + interest - pay; paid += pay;
        }
        var yearCash = rent * occ * 12 - mgmtFee(rent, v.fee, v.min) * occ * 12 - v.tih * 12 - value * v.maint / 100 - paid;
        cum += yearCash; if (y === 1) firstYearCash = yearCash;
        value = value * (1 + v.appr / 100);
        var equity = value - bal;
        var keep = value * (1 - sellPct) - bal + cum;
        var now = cashNow * Math.pow(1 + v.inv / 100, y);
        last = { keep: keep, now: now, value: value, bal: bal, cum: cum };
        body += '<tr><td>Year ' + y + '</td><td class="' + (yearCash < 0 ? 'neg' : '') + '">' + money(yearCash) + '</td><td>' + money(value) + '</td><td>' + money(equity) +
          '</td><td class="' + (keep >= now ? 'win' : '') + '">' + money(keep) + '</td><td class="' + (now > keep ? 'win' : '') + '">' + money(now) + '</td></tr>';
        rent = rent * (1 + v.bump / 100);
      }
      var diff = last.keep - last.now, yrs = years + (years === 1 ? ' year' : ' years');
      set('keep', money(last.keep)); set('keepline', 'sale money after ' + yrs + ', plus ' + money(last.cum) + ' of rental cash');
      set('now', money(last.now)); set('nowline', money(cashNow) + ' in hand today, invested for ' + yrs);
      set('verdict', Math.abs(diff) < 500 ? 'On these numbers the two come out about even.' :
        diff > 0 ? 'Renting comes out <b>' + money(diff) + '</b> ahead over ' + yrs + '.' : 'Selling today comes out <b>' + money(-diff) + '</b> ahead over ' + yrs + '.');
      set('rows', '<li>Rental cash in year 1<b>' + money(firstYearCash) + '</b></li><li>Home value after ' + yrs + '<b>' + money(last.value) +
        '</b></li><li>Mortgage left after ' + yrs + '<b>' + money(last.bal) + '</b></li>');
      set('table', '<table><thead><tr><th>Year</th><th>Rental cash</th><th>Home value</th><th>Equity</th><th>Rent, then sell</th><th>Sell today</th></tr></thead><tbody>' + body + '</tbody></table>');
    }
  };

  var tool = { investment: investment, vacancy: vacancy, 'rent-vs-sell': rentVsSell }[kind] || investment;
  root.innerHTML = tool.html();
  function run() { try { tool.calc(read()); } catch (e) { /* leave the last good numbers on screen */ } }
  root.addEventListener('input', run);
  root.addEventListener('submit', function (e) { e.preventDefault(); });
  run();
})();
