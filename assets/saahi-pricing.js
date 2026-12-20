/* SaahiRides pricing loader.
 * Reads data/pricing.json (the single source of truth for city rates, slabs,
 * night charges and vehicle lists) and renders / updates the pages that use it.
 * If the file cannot be loaded, the static HTML already on the page stays as-is.
 *
 * Page hooks:
 *   [data-saahi-render="fare-chart"]   -> fare accordions (homepage)
 *   [data-saahi-render="sawari-grid"]  -> Sawari vehicle list (homepage)
 *   select.vehicle-category-select     -> option rates/labels (fare estimator)
 */
(function () {
  'use strict';

  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/assets\/saahi-pricing\.js.*$/, '') : '';
  var DATA_URL = base + 'data/pricing.json';

  function fmtRate(n) {
    return '₹' + (Number.isInteger(n) ? String(n) : n.toFixed(2)) + '/km';
  }
  function fmtMoney(n) {
    return '₹' + String(n);
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var P = {
    data: null,

    /* Progressive city fare, each slab priced separately, rounded to the rupee. */
    cityFare: function (km, rate) {
      var total = 0;
      this.data.slabs.forEach(function (s) {
        var inSlab = Math.max(0, Math.min(km, s.to) - s.from);
        total += rate * inSlab * s.multiplier;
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

    nightCharge: function (cls) {
      return this.data.night.flatCharge[cls] || 0;
    },

    /* Find a vehicle (and its group) by id. */
    find: function (id) {
      var found = null;
      this.data.groups.forEach(function (g) {
        g.vehicles.forEach(function (v) {
          if (v.id === id) found = { group: g, vehicle: v };
        });
      });
      return found;
    },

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

    /* Update fare-estimator dropdowns with current rates and labels. */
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
      /* Re-run the estimator for whichever option is currently selected. */
      touched.forEach(function (sel) { sel.dispatchEvent(new Event('change', { bubbles: true })); });
    },

    renderAll: function () {
      var chart = document.querySelector('[data-saahi-render="fare-chart"]');
      if (chart) this.renderFareChart(chart);
      var grid = document.querySelector('[data-saahi-render="sawari-grid"]');
      if (grid) this.renderSawariGrid(grid);
      this.applyToEstimator();
    }
  };

  P.ready = fetch(DATA_URL, { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('pricing.json ' + r.status); return r.json(); })
    .then(function (data) {
      P.data = data;
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { P.renderAll(); });
      } else {
        P.renderAll();
      }
      return P;
    })
    .catch(function (err) {
      if (window.console) console.warn('SaahiPricing: using static page content.', err);
      return null;
    });

  window.SaahiPricing = P;
})();
