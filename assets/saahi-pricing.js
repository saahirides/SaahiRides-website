/* SaahiRides pricing loader.
 *
 * Prices live in ONE place. Load order:
 *   1. Supabase table site_content (key = 'pricing')  <- edited from admin-pricing.html
 *   2. data/pricing.json                              <- fallback if Supabase is unreachable
 *   3. the static HTML already on the page            <- last-resort fallback
 *
 * Page hooks:
 *   [data-saahi-render="fare-chart"]          fare accordions (homepage)
 *   [data-saahi-render="sawari-grid"]         Sawari vehicle list (homepage)
 *   [data-saahi-render="subscription-chart"]  30-day subscription accordions (homepage)
 *   select#tgVehicle                          vehicle options (tariff guide)
 *   select.vehicle-category-select            option rates/labels (fare estimator)
 *   [data-saahi="subDiscountPct|routeLockOne|routeLockBoth"]  inline numbers in text
 *   SaahiPricing.appVehicles()                vehicle list for app/home.html
 */
(function () {
  'use strict';

  var CFG = window.SAAHI_SUPABASE || {
    url: 'https://uzwubbzlytqqewqibobr.supabase.co',
    key: 'sb_publishable_AKz39xiMSvpcrkowSFJ1EQ_6yo5cCOq'   // public (publishable) key
  };

  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/assets\/saahi-pricing\.js.*$/, '') : '';
  var FILE_URL = base + 'data/pricing.json';

  function fmtRate(n) { return '₹' + (Number.isInteger(n) ? String(n) : n.toFixed(2)) + '/km'; }
  function fmtMoney(n) { return '₹' + String(n); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* A published price file must be well-formed before the site will use it. */
  function isValid(d) {
    try {
      return !!(d && Array.isArray(d.slabs) && d.slabs.length &&
        d.slabs.every(function (s) { return s.multiplier > 0 && s.to > s.from; }) &&
        Array.isArray(d.groups) && d.groups.length &&
        d.groups.every(function (g) {
          return Array.isArray(g.vehicles) && g.vehicles.every(function (v) { return typeof v.rate === 'number' && v.rate > 0 && v.id; });
        }) &&
        d.night && d.night.flatCharge && d.subscription && d.subscription.routeLockFee &&
        d.extendedCab && Array.isArray(d.chartDistances));
    } catch (e) { return false; }
  }

  var P = {
    data: null,
    source: null,          // 'supabase' | 'file'
    version: null,
    isValid: isValid,

    /* ---------- loading ---------- */
    fetchRemote: function () {
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 4000);
      return fetch(CFG.url + '/rest/v1/site_content?key=eq.pricing&select=value,version,updated_at', {
        headers: { apikey: CFG.key, Accept: 'application/json' },
        cache: 'no-store',
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        clearTimeout(timer);
        if (!r.ok) throw new Error('supabase ' + r.status);
        return r.json();
      }).then(function (rows) {
        if (!rows.length || !isValid(rows[0].value)) throw new Error('no valid remote pricing');
        return { value: rows[0].value, version: rows[0].version, updatedAt: rows[0].updated_at };
      });
    },
    fetchFile: function () {
      return fetch(FILE_URL, { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error('pricing.json ' + r.status);
        return r.json();
      }).then(function (d) { if (!isValid(d)) throw new Error('pricing.json invalid'); return d; });
    },

    /* ---------- calculations ---------- */
    /* Progressive city fare, each slab priced separately, rounded to the rupee. */
    cityFare: function (km, rate) {
      var total = 0;
      this.data.slabs.forEach(function (s) {
        total += rate * Math.max(0, Math.min(km, s.to) - s.from) * s.multiplier;
      });
      return Math.round(total);
    },
    /* Rate-equivalent km for city cabs between 30 and 100 km. */
    extendedEquivalent: function (km) {
      if (km <= 30) return null;
      var e = this.data.extendedCab;
      return km <= 50 ? e.upTo50Equivalent : e.upTo50Equivalent + (km - 50) * e.perKmAfter50;
    },
    isNightHour: function (hour) {
      var n = this.data.night;
      return hour >= n.startHour || hour < n.endHour;
    },
    nightCharge: function (cls) { return this.data.night.flatCharge[cls] || 0; },
    /* 30-day subscription total from the on-demand fare per trip. */
    subTotal: function (onDemand, bothWay) {
      var s = this.data.subscription;
      var trips = bothWay ? s.days * 2 : s.days;
      return Math.round(onDemand * trips * (1 - s.tripDiscount) + (bothWay ? s.routeLockFee.bothWay : s.routeLockFee.oneWay));
    },
    find: function (id) {
      var found = null;
      this.data.groups.forEach(function (g) {
        g.vehicles.forEach(function (v) { if (v.id === id) found = { group: g, vehicle: v }; });
      });
      return found;
    },

    /* ---------- renderers ---------- */
    renderFareChart: function (el) {
      var self = this, d = this.data;
      el.innerHTML = d.groups.map(function (g) {
        var rates = g.vehicles.map(function (v) { return esc(v.label) + ': ' + fmtRate(v.rate); }).join(' • ');
        var head = g.vehicles.map(function (v) { return '<th>' + esc(v.label) + '</th>'; }).join('');
        var rows = d.chartDistances.map(function (km, i) {
          var cells = g.vehicles.map(function (v) { return '<td>' + fmtMoney(self.cityFare(km, v.rate)) + '</td>'; }).join('');
          return '<tr><th>' + km + ' km' + (i === 0 ? ' base' : '') + '</th>' + cells + '</tr>';
        }).join('');
        return '<details class="fare-chart-table-wrap fare-category-accordion" style="margin-bottom:18px">' +
          '<summary class="fare-category-summary"><span class="fare-category-name">' + esc(g.name) + '</span>' +
          '<span class="fare-category-rates">' + rates + '</span>' +
          '<span class="fare-expand-hint">Tap to view full fare table</span></summary>' +
          '<div class="fare-category-details"><table class="fare-chart-table"><thead><tr><th>Trip distance</th>' + head +
          '</tr></thead><tbody>' + rows + '</tbody></table></div></details>';
      }).join('');
    },

    renderSawariGrid: function (el) {
      var out = [];
      this.data.groups.forEach(function (g) {
        g.vehicles.forEach(function (v) {
          out.push('<a href="#fare-chart">' + (v.icon || g.icon) + ' <strong>' + esc(v.sawariLabel || v.label) +
            '</strong><span>' + esc(v.tier) + '</span></a>');
        });
      });
      el.innerHTML = out.join('');
    },

    renderSubscriptionChart: function (el) {
      var self = this, d = this.data;
      el.innerHTML = d.groups.map(function (g) {
        var first = g.vehicles[0], od0 = self.cityFare(d.subscription.eligibleKm[0], first.rate);
        var rows = '';
        d.subscription.eligibleKm.forEach(function (km) {
          g.vehicles.forEach(function (v) {
            var od = self.cityFare(km, v.rate);
            rows += '<tr><th>' + km + ' km</th><td>' + esc(v.label) + '</td><td>' + fmtMoney(self.subTotal(od, false)) +
              '</td><td>' + fmtMoney(self.subTotal(od, true)) + '</td></tr>';
          });
        });
        return '<details class="subscription-pricing-table-wrap fare-category-accordion" style="margin-bottom:18px">' +
          '<summary class="fare-category-summary"><span class="fare-category-name">' + esc(g.name) + '</span>' +
          '<span class="fare-category-rates">' + d.subscription.eligibleKm[0] + ' km example: ' + esc(first.label) + ' — ' +
          fmtMoney(self.subTotal(od0, false)) + ' one-way / ' + fmtMoney(self.subTotal(od0, true)) + ' both-way</span>' +
          '<span class="fare-expand-hint">Tap to view all subscription options</span></summary>' +
          '<div class="subscription-pricing-scroll"><table class="subscription-pricing-table"><thead><tr><th>Distance</th>' +
          '<th>Booking service</th><th>30-day one-way total</th><th>30-day both-way total</th></tr></thead><tbody>' +
          rows + '</tbody></table></div></details>';
      }).join('');
    },

    /* Tariff guide: option list "rate|label". */
    renderTariffSelect: function (sel) {
      var keep = 'ac-standard';
      sel.innerHTML = '';
      this.data.groups.forEach(function (g) {
        g.vehicles.forEach(function (v) {
          var o = document.createElement('option');
          o.value = v.rate + '|' + (v.estimatorLabel || v.label);
          o.textContent = (v.estimatorLabel || v.label) + ' (' + fmtRate(v.rate) + ')';
          if (v.id === keep) o.selected = true;
          sel.appendChild(o);
        });
      });
    },

    /* Fare estimator: update dropdown rates/labels, then re-run for the current choice. */
    applyToEstimator: function () {
      var self = this, touched = [];
      document.querySelectorAll('select.vehicle-category-select option[value]').forEach(function (opt) {
        var hit = opt.value && self.find(opt.value);
        if (!hit) return;
        var v = hit.vehicle;
        opt.setAttribute('data-rate', String(v.rate));
        opt.setAttribute('data-label', v.estimatorLabel || v.label);
        opt.textContent = (v.estimatorLabel || v.label) + ' · ' + fmtRate(v.rate);
        if (opt.selected && !opt.disabled) touched.push(opt.parentNode);
      });
      touched.forEach(function (sel) { sel.dispatchEvent(new Event('change', { bubbles: true })); });
    },

    /* app/home.html vehicle list: tiered vehicles share one row; single-rate ones stand alone. */
    appVehicles: function () {
      var out = [];
      var tierOf = function (id) {
        return /-standard$/.test(id) ? 'standard' : /-express$/.test(id) ? 'priority' : /-super-fast$/.test(id) ? 'premium' : null;
      };
      this.data.groups.forEach(function (g) {
        var tiered = { id: g.id, name: g.appName || g.name, rates: {} }, singles = [];
        g.vehicles.forEach(function (v) {
          var t = tierOf(v.id);
          if (t) tiered.rates[t] = v.rate;
          else singles.push({ id: v.id, name: v.appName || v.label, rates: { standard: v.rate }, singleRate: true });
        });
        if (Object.keys(tiered.rates).length) out.push(tiered);
        singles.forEach(function (s) { out.push(s); });
      });
      return out;
    },

    bindText: function () {
      var s = this.data.subscription;
      var map = { subDiscountPct: Math.round(s.tripDiscount * 100), routeLockOne: s.routeLockFee.oneWay, routeLockBoth: s.routeLockFee.bothWay };
      document.querySelectorAll('[data-saahi]').forEach(function (el) {
        var k = el.getAttribute('data-saahi');
        if (k in map) el.textContent = map[k];
      });
    },

    renderAll: function () {
      var q = function (n) { return document.querySelector('[data-saahi-render="' + n + '"]'); };
      if (q('fare-chart')) this.renderFareChart(q('fare-chart'));
      if (q('sawari-grid')) this.renderSawariGrid(q('sawari-grid'));
      if (q('subscription-chart')) this.renderSubscriptionChart(q('subscription-chart'));
      var tg = document.getElementById('tgVehicle');
      if (tg) this.renderTariffSelect(tg);
      this.bindText();
      this.applyToEstimator();
    }
  };

  P.ready = P.fetchRemote()
    .then(function (r) { P.data = r.value; P.source = 'supabase'; P.version = r.version; })
    .catch(function () {
      return P.fetchFile().then(function (d) { P.data = d; P.source = 'file'; });
    })
    .then(function () {
      var go = function () { P.renderAll(); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
      return P;
    })
    .catch(function (err) {
      if (window.console) console.warn('SaahiPricing: using static page content.', err);
      return null;
    });

  window.SaahiPricing = P;
})();
