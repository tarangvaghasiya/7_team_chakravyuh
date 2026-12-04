/* ==========================================================================
   EcoRoute — Main Dashboard Page Behavior
   Hydrates saved commute bar, Deal of the Day hero, 6 mode cards & alert preview
   ========================================================================== */

(function (global) {
  'use strict';

  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function renderCompactModeCards(container, modes, recommendedId, icons, data) {
    if (!container) return;
    container.innerHTML = '';

    modes.forEach(function (mode) {
      var isRec = mode.id === recommendedId;
      var card = createEl(
        'article',
        'card card-interactive stack-sm h-full' + (isRec ? ' card--recommended' : '')
      );

      var header = createEl('header', 'row-between');
      var title = createEl(
        'span',
        'text-title-md ' + (isRec ? 'text-forest' : 'text-primary'),
        mode.name
      );
      header.appendChild(title);

      var iconColor = 'text-action';
      if (isRec) {
        iconColor = 'text-forest';
      } else if (mode.id === 'personal-bike') {
        iconColor = 'text-warning';
      } else if (mode.id === 'car') {
        iconColor = 'text-danger';
      }
      var iconSvg = icons.createSvg(mode.icon, 'icon-20 ' + iconColor, 20);
      if (iconSvg) header.appendChild(iconSvg);

      var timeEl = createEl(
        'p',
        'text-headline-md tabular-nums ' + (isRec ? 'text-forest' : 'text-primary'),
        mode.timeMin + ' min'
      );

      var subEl = createEl(
        'p',
        'text-body-sm tabular-nums ' + (isRec ? 'text-forest' : 'text-secondary'),
        data.formatCurrency(mode.costUsd) + ' · ' + data.formatCo2(mode.co2Grams) + ' CO2'
      );

      card.appendChild(header);
      card.appendChild(timeEl);
      card.appendChild(subEl);
      container.appendChild(card);
    });
  }

  function renderAlertsPreview(container, alerts, icons) {
    if (!container) return;
    container.innerHTML = '';

    var preview = alerts.slice(0, 4);
    if (!preview.length) {
      var empty = createEl(
        'p',
        'text-body-md text-secondary',
        'All smart alert categories are currently paused in your profile settings.'
      );
      container.appendChild(empty);
      return;
    }

    preview.forEach(function (alert) {
      var row = createEl('div', 'alert-preview-row');
      var toneClass =
        alert.tone === 'danger'
          ? 'icon-box--danger'
          : alert.tone === 'warning'
            ? 'icon-box--warning'
            : 'icon-box--success';

      var iconBox = createEl('span', 'icon-box icon-box--sm ' + toneClass);
      var svg = icons.createSvg(alert.icon, 'icon-16', 16);
      if (svg) iconBox.appendChild(svg);

      var textWrap = createEl('div', 'stack-xs');
      textWrap.appendChild(createEl('span', 'text-label-md text-primary', alert.shortTitle));
      textWrap.appendChild(createEl('span', 'text-body-sm text-secondary', alert.shortDetail));

      row.appendChild(iconBox);
      row.appendChild(textWrap);
      container.appendChild(row);
    });
  }

  function initDashboard() {
    var rootEl = document.getElementById('dashboard-page');
    if (!rootEl) return;

    var store = global.EcoRoute.store;
    var data = global.EcoRoute.data;
    var icons = global.EcoRoute.icons;
    var state = store.getState();

    var recommended = data.getRecommendedMode(state.commute.priority);
    var usualLabel = data.MODE_LABELS[state.commute.usualMode] || 'Personal Bike';

    var routeEl = document.getElementById('dashboard-route');
    var timeEl = document.getElementById('dashboard-time');
    if (routeEl) {
      routeEl.textContent = state.commute.origin + ' → ' + state.commute.destination;
    }
    if (timeEl) {
      timeEl.textContent = state.commute.departureTime;
    }

    var badgeEl = document.getElementById('deal-vs-badge');
    var titleEl = document.getElementById('deal-title');
    var reasonEl = document.getElementById('deal-reason');
    var dealIconWrap = document.getElementById('deal-icon-wrap');

    if (badgeEl) {
      if (recommended.id === state.commute.usualMode) {
        badgeEl.textContent = 'Your usual ' + usualLabel + ' remains optimal today';
      } else {
        badgeEl.textContent = 'Recommended over ' + usualLabel + ' today';
      }
    }
    if (titleEl) {
      titleEl.textContent = recommended.name + ' is your best choice today!';
    }
    if (reasonEl) {
      reasonEl.textContent = recommended.dashboardReason;
    }
    if (dealIconWrap) {
      var dealSvg = icons.createSvg(recommended.icon, 'icon-28', 28);
      if (dealSvg) {
        dealIconWrap.innerHTML = '';
        dealIconWrap.appendChild(dealSvg);
      }
    }

    var metricTime = document.getElementById('deal-metric-time');
    var metricCost = document.getElementById('deal-metric-cost');
    var metricEffort = document.getElementById('deal-metric-effort');
    var metricCo2 = document.getElementById('deal-metric-co2');

    if (metricTime) metricTime.textContent = recommended.timeMin + ' min';
    if (metricCost) metricCost.textContent = data.formatCurrency(recommended.costUsd);
    if (metricEffort) metricEffort.textContent = recommended.effortLevel;
    if (metricCo2) metricCo2.textContent = data.formatCo2(recommended.co2Grams) + ' CO2';

    // Stitch compact grid keeps the 6 modes in canonical display order
    var compactOrder = ['walking', 'cycling', 'bus', 'metro', 'personal-bike', 'car'];
    var compactModes = compactOrder.map(function (id) {
      return data.getModeById(id);
    });

    renderCompactModeCards(
      document.getElementById('dashboard-modes-grid'),
      compactModes,
      recommended.id,
      icons,
      data
    );

    renderAlertsPreview(
      document.getElementById('dashboard-alerts-preview'),
      store.getVisibleAlerts(state),
      icons
    );
  }

  document.addEventListener('DOMContentLoaded', initDashboard);
})(window);
