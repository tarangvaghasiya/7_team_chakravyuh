/* ==========================================================================
   EcoRoute — My Impact & Profile Page Behavior
   Hydrates profile summary and triggers smooth chart progress reveals
   ========================================================================== */

(function (global) {
  'use strict';

  function initImpactProfile() {
    var pageEl = document.getElementById('impact-page');
    if (!pageEl) return;

    var store = global.EcoRoute.store;
    var data = global.EcoRoute.data;
    var state = store.getState();

    var nameEl = document.getElementById('profile-name');
    var roleEl = document.getElementById('profile-role-line');
    var originEl = document.getElementById('profile-origin');
    var destEl = document.getElementById('profile-destination');
    var depEl = document.getElementById('profile-departure');
    var usualEl = document.getElementById('profile-usual-summary');

    if (nameEl) nameEl.textContent = state.user.fullName;
    if (roleEl) {
      var role = state.user.role || 'Commuter';
      roleEl.textContent = role + ' · Member since ' + (state.user.memberSince || 'March 2025');
    }
    if (originEl) originEl.textContent = state.commute.origin;
    if (destEl) destEl.textContent = state.commute.destination;
    if (depEl) depEl.textContent = state.commute.departureTime;
    if (usualEl) {
      var modeLabel = data.MODE_LABELS[state.commute.usualMode] || 'Personal Bike';
      var priorityLabel = data.PRIORITY_LABELS[state.commute.priority] || 'Reduce pollution';
      usualEl.textContent = modeLabel + ' (Priority: ' + priorityLabel + ')';
    }
  }

  document.addEventListener('DOMContentLoaded', initImpactProfile);
})(window);
