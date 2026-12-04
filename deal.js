/* ==========================================================================
   EcoRoute — Deal of the Day Page Behavior
   Computes savings & head-to-head comparison against user's usual mode
   ========================================================================== */

(function (global) {
  'use strict';

  function initDealOfTheDay() {
    var pageEl = document.getElementById('deal-page');
    if (!pageEl) return;

    var store = global.EcoRoute.store;
    var data = global.EcoRoute.data;
    var icons = global.EcoRoute.icons;
    var state = store.getState();

    var recommended = data.getRecommendedMode(state.commute.priority);
    var usual = data.getModeById(state.commute.usualMode);
    var carMode = data.getModeById('car');

    // Hero block
    var heroIconWrap = document.getElementById('deal-hero-icon');
    var heroTitle = document.getElementById('deal-hero-title');
    var heroReason = document.getElementById('deal-hero-reason');

    if (heroIconWrap) {
      var svg = icons.createSvg(recommended.icon, 'icon-32', 32);
      if (svg) {
        heroIconWrap.innerHTML = '';
        heroIconWrap.appendChild(svg);
      }
    }
    if (heroTitle) heroTitle.textContent = recommended.dealHeadlineName;
    if (heroReason) heroReason.textContent = recommended.dealReason;

    // Key savings metrics
    var timeSavedEl = document.getElementById('deal-time-saved');
    var timeSubEl = document.getElementById('deal-time-sub');
    var moneySavedEl = document.getElementById('deal-money-saved');
    var moneySubEl = document.getElementById('deal-money-sub');
    var co2SavedEl = document.getElementById('deal-co2-saved');
    var co2SubEl = document.getElementById('deal-co2-sub');
    var effortEl = document.getElementById('deal-effort-val');
    var effortSubEl = document.getElementById('deal-effort-sub');

    var compareAgainst = usual.id === recommended.id ? carMode : usual;
    var timeDelta = compareAgainst.timeMin - recommended.timeMin;
    if (timeSavedEl) {
      if (timeDelta > 0) {
        timeSavedEl.textContent = timeDelta + ' min';
      } else if (timeDelta === 0) {
        timeSavedEl.textContent = '0 min';
      } else {
        timeSavedEl.textContent = Math.abs(timeDelta) + ' min';
      }
    }
    if (timeSubEl) {
      timeSubEl.textContent =
        timeDelta >= 0
          ? 'Faster than ' + compareAgainst.name + ' today'
          : 'Longer than ' + compareAgainst.name + ', lower cost/CO2';
    }

    var moneyDeltaVsCar = Math.max(0, carMode.costUsd - recommended.costUsd);
    if (moneySavedEl) moneySavedEl.textContent = data.formatCurrency(moneyDeltaVsCar);
    if (moneySubEl) {
      moneySubEl.textContent = 'Compared to driving (' + data.formatCurrency(carMode.costUsd) + ')';
    }

    var co2DeltaVsCar = Math.max(0, carMode.co2Grams - recommended.co2Grams);
    var co2Pct = Math.round((co2DeltaVsCar / carMode.co2Grams) * 100);
    if (co2SavedEl) co2SavedEl.textContent = data.formatCo2(co2DeltaVsCar) + ' CO2';
    if (co2SubEl) co2SubEl.textContent = co2Pct + '% lower than a solo car trip';

    if (effortEl) effortEl.textContent = recommended.effortLevel;
    if (effortSubEl) {
      effortSubEl.textContent =
        recommended.id === 'metro' ? '6 min walk to Oak St Station' : recommended.effortNote;
    }

    // Head-to-Head Comparison Table
    var tableTitle = document.getElementById('deal-table-title');
    var colRec = document.getElementById('deal-col-rec');
    var colUsual = document.getElementById('deal-col-usual');

    if (tableTitle) {
      tableTitle.textContent =
        recommended.name + ' vs. Your Usual Choice (' + compareAgainst.name + ')';
    }
    if (colRec) colRec.textContent = recommended.name + ' (Today)';
    if (colUsual) colUsual.textContent = compareAgainst.name;

    var recTime = document.getElementById('deal-rec-time');
    var usualTime = document.getElementById('deal-usual-time');
    var recCost = document.getElementById('deal-rec-cost');
    var usualCost = document.getElementById('deal-usual-cost');
    var recEffort = document.getElementById('deal-rec-effort');
    var usualEffort = document.getElementById('deal-usual-effort');
    var recCo2 = document.getElementById('deal-rec-co2');
    var usualCo2 = document.getElementById('deal-usual-co2');

    if (recTime) recTime.textContent = recommended.delayText;
    if (usualTime) usualTime.textContent = compareAgainst.delayText;
    if (recCost) recCost.textContent = data.formatCurrency(recommended.costUsd);
    if (usualCost) usualCost.textContent = data.formatCurrency(compareAgainst.costUsd);
    if (recEffort) recEffort.textContent = recommended.effortNote;
    if (usualEffort) usualEffort.textContent = compareAgainst.effortNote;
    if (recCo2) recCo2.textContent = data.formatCo2(recommended.co2Grams) + ' CO2';
    if (usualCo2) usualCo2.textContent = data.formatCo2(compareAgainst.co2Grams) + ' CO2';
  }

  document.addEventListener('DOMContentLoaded', initDealOfTheDay);
})(window);
