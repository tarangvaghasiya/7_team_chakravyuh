/* ==========================================================================
   EcoRoute — Smart Alerts Page Behavior
   Handles category filter pills, user preference filtering & read/unread toggle
   ========================================================================== */

(function (global) {
  'use strict';

  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function renderAlertsList(container, alerts, readIds, icons, onToggleRead) {
    if (!container) return;
    container.innerHTML = '';

    if (!alerts.length) {
      var emptyCard = createEl('article', 'card alert-card alert-card--empty');
      emptyCard.appendChild(
        createEl('p', 'text-body-md text-secondary', 'No alerts match this category right now.')
      );
      container.appendChild(emptyCard);
      return;
    }

    alerts.forEach(function (alert) {
      var isRead = readIds.indexOf(alert.id) !== -1;
      var isMint = alert.tone === 'mint';
      var cardClasses =
        'card card-interactive alert-card' +
        (isMint ? ' card--highlight' : '') +
        (isRead ? ' alert-card--read' : '');

      var article = createEl('article', cardClasses);
      article.setAttribute('data-alert-id', alert.id);
      article.setAttribute('tabindex', '0');
      article.setAttribute('role', 'button');
      article.setAttribute(
        'aria-label',
        alert.title + ' — ' + (isRead ? 'Marked as read' : 'Unread, activate to mark read')
      );

      var left = createEl('div', 'alert-content-row');
      var iconToneClass = isMint ? 'icon-box--primary' : 'icon-box--' + alert.tone;
      var iconBox = createEl('span', 'icon-box icon-box--md ' + iconToneClass);
      var svg = icons.createSvg(alert.icon, 'icon-20', 20);
      if (svg) iconBox.appendChild(svg);
      left.appendChild(iconBox);

      var textCol = createEl('div', 'stack-xs');
      var metaRow = createEl('div', 'row-wrap');
      var badgeTone = isMint ? 'pill--success' : 'pill--' + alert.tone;
      metaRow.appendChild(createEl('span', 'pill ' + badgeTone, alert.badge));
      metaRow.appendChild(createEl('span', 'text-body-sm text-secondary tabular-nums', alert.time));

      var statusTag = createEl(
        'span',
        'alert-read-badge' + (isRead ? '' : ' alert-read-badge--unread'),
        isRead ? '· Read' : '· Unread'
      );
      metaRow.appendChild(statusTag);

      textCol.appendChild(metaRow);
      textCol.appendChild(
        createEl('h2', 'text-title-md ' + (isMint ? 'text-forest' : 'text-primary'), alert.title)
      );
      textCol.appendChild(
        createEl('p', 'text-body-md ' + (isMint ? 'text-primary' : 'text-secondary'), alert.description)
      );
      left.appendChild(textCol);
      article.appendChild(left);

      if (alert.actionLabel && alert.actionHref) {
        var actionLink = createEl('a', 'btn btn--secondary btn--sm', alert.actionLabel);
        actionLink.setAttribute('href', alert.actionHref);
        actionLink.addEventListener('click', function (ev) {
          ev.stopPropagation();
        });
        article.appendChild(actionLink);
      }

      article.addEventListener('click', function () {
        onToggleRead(alert.id);
      });
      article.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          onToggleRead(alert.id);
        }
      });

      container.appendChild(article);
    });
  }

  function initSmartAlerts() {
    var pageEl = document.getElementById('alerts-page');
    if (!pageEl) return;

    var store = global.EcoRoute.store;
    var ui = global.EcoRoute.ui;
    var icons = global.EcoRoute.icons;

    var listEl = document.getElementById('alerts-list');
    var filterButtons = document.querySelectorAll('[data-alert-category]');
    var activeCategory = 'all';

    function render() {
      var state = store.getState();
      var visible = store.getVisibleAlerts(state);

      var allBtn = document.querySelector('[data-alert-category="all"]');
      if (allBtn) {
        allBtn.textContent = 'All (' + visible.length + ')';
      }

      var filtered =
        activeCategory === 'all'
          ? visible
          : visible.filter(function (item) {
              return item.category === activeCategory;
            });

      filterButtons.forEach(function (btn) {
        var isMatch = btn.getAttribute('data-alert-category') === activeCategory;
        btn.classList.toggle('filter-pill--active', isMatch);
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });

      renderAlertsList(listEl, filtered, state.alertsRead, icons, function (alertId) {
        store.toggleAlertRead(alertId);
        ui.hydrateShell();
        render();
      });
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCategory = btn.getAttribute('data-alert-category') || 'all';
        render();
      });
    });

    render();
  }

  document.addEventListener('DOMContentLoaded', initSmartAlerts);
})(window);
