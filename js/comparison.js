/* ==========================================================================
   EcoRoute — Transport Comparison Page Behavior
   Handles live sorting (Best Overall, Fastest, Lowest CO2) + bar chart sync
   ========================================================================== */

(function (global) {
  'use strict';

  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function renderChart(container, modes, recommendedId, data) {
    if (!container) return;
    container.innerHTML = '';

    modes.forEach(function (mode) {
      var isRec = mode.id === recommendedId;
      var row = createEl('div', 'chart-row');

      var labelText = isRec ? mode.name + ' (Recommended)' : mode.name;
      var labelClass = 'chart-row__label text-label-md ' + (isRec ? 'text-forest' : 'text-primary');
      row.appendChild(createEl('span', labelClass, labelText));

      var track = createEl('div', 'chart-row__bar progress-track');
      var fillColorClass = '';
      if (mode.chartColor === 'sage') fillColorClass = ' progress-fill--sage';
      else if (mode.chartColor === 'warning') fillColorClass = ' progress-fill--warning';
      else if (mode.chartColor === 'danger') fillColorClass = ' progress-fill--danger';
      else if (mode.chartColor === 'secondary') fillColorClass = ' progress-fill--secondary';

      var fill = createEl('div', 'progress-fill' + fillColorClass);
      fill.style.setProperty('--fill-width', mode.chartWidthPct + '%');
      track.appendChild(fill);
      row.appendChild(track);

      var valueColor = 'text-secondary';
      if (isRec) valueColor = 'text-forest';
      else if (mode.chartColor === 'warning') valueColor = 'text-warning';
      else if (mode.chartColor === 'danger') valueColor = 'text-danger';

      row.appendChild(
        createEl(
          'span',
          'chart-row__value text-label-sm tabular-nums ' + valueColor,
          mode.timeMin + ' min · ' + data.formatCo2(mode.co2Grams)
        )
      );

      container.appendChild(row);
    });
  }

  function renderModeCards(container, modes, recommendedId, icons, data) {
    if (!container) return;
    container.innerHTML = '';

    modes.forEach(function (mode) {
      var isRec = mode.id === recommendedId;
      var card = createEl(
        'article',
        'card card-interactive card-between h-full' + (isRec ? ' card--recommended' : '')
      );

      var top = createEl('div', 'stack-md');
      var header = createEl('header', 'row-between');

      var titleWrap = createEl('div', 'row-wrap');
      var iconTone = 'icon-box--mint';
      if (isRec) iconTone = 'icon-box--primary';
      else if (mode.statusTone === 'warning' && mode.id === 'personal-bike') {
        iconTone = 'icon-box--warning';
      } else if (mode.statusTone === 'danger') {
        iconTone = 'icon-box--danger';
      } else if (mode.statusTone === 'neutral') {
        iconTone = 'icon-box--neutral';
      }

      var iconBox = createEl('span', 'icon-box ' + iconTone);
      var svg = icons.createSvg(mode.icon, 'icon-20', 20);
      if (svg) iconBox.appendChild(svg);
      titleWrap.appendChild(iconBox);

      titleWrap.appendChild(
        createEl('h3', 'text-title-md ' + (isRec ? 'text-forest' : 'text-primary'), mode.name)
      );
      header.appendChild(titleWrap);

      var badgeTone = isRec ? 'pill--success' : 'pill--' + mode.statusTone;
      var badgeLabel = isRec ? 'Recommended' : mode.statusBadge;
      header.appendChild(createEl('span', 'pill ' + badgeTone, badgeLabel));
      top.appendChild(header);

      var metrics = createEl('div', 'mode-factors-grid');
      var valTextColor = isRec ? 'text-forest' : 'text-primary';

      function addFactor(label, val, extraValClass) {
        var box = document.createElement('div');
        box.appendChild(createEl('span', 'text-label-sm text-secondary', label));
        box.appendChild(createEl('p', extraValClass, val));
        metrics.appendChild(box);
      }

      addFactor('Time', mode.timeMin + ' min', 'text-title-md tabular-nums ' + valTextColor);
      addFactor(
        'Cost',
        data.formatCurrency(mode.costUsd),
        'text-title-md tabular-nums ' + valTextColor
      );
      addFactor('Effort', mode.effortDetail, 'text-body-md ' + valTextColor);
      addFactor(
        'CO2',
        data.formatCo2(mode.co2Grams),
        'text-body-md tabular-nums ' + (mode.id === 'car' ? 'text-danger' : valTextColor)
      );

      top.appendChild(metrics);
      top.appendChild(
        createEl('p', 'text-body-sm ' + (isRec ? 'text-forest' : 'text-secondary'), mode.summary)
      );
      card.appendChild(top);

      if (isRec) {
        var cta = createEl('a', 'btn btn--primary btn--sm', 'Why ' + mode.name + ' Today');
        cta.setAttribute('href', 'deal-of-the-day.html');
        card.appendChild(cta);
      }

      container.appendChild(card);
    });
  }

  function initComparison() {
    var pageEl = document.getElementById('comparison-page');
    if (!pageEl) return;

    var store = global.EcoRoute.store;
    var data = global.EcoRoute.data;
    var icons = global.EcoRoute.icons;
    var state = store.getState();

    var recommended = data.getRecommendedMode(state.commute.priority);
    var subtitleEl = document.getElementById('comparison-subtitle');
    if (subtitleEl) {
      subtitleEl.textContent =
        'Balanced evaluation for ' +
        state.commute.origin +
        ' → ' +
        state.commute.destination +
        ' (' +
        state.commute.distanceKm +
        ' km).';
    }

    var chartEl = document.getElementById('comparison-chart');
    var cardsEl = document.getElementById('comparison-cards');
    var sortButtons = document.querySelectorAll('[data-sort]');

    function applySort(sortBy) {
      var sorted = data.sortModes(sortBy);
      sortButtons.forEach(function (btn) {
        var active = btn.getAttribute('data-sort') === sortBy;
        btn.classList.toggle('chip-btn--active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderChart(chartEl, sorted, recommended.id, data);
      renderModeCards(cardsEl, sorted, recommended.id, icons, data);
    }

    sortButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sortBy = btn.getAttribute('data-sort') || 'overall';
        store.setComparisonSort(sortBy);
        applySort(sortBy);
      });
    });

    applySort(state.comparisonSort || 'overall');
  }

  document.addEventListener('DOMContentLoaded', initComparison);
})(window);
