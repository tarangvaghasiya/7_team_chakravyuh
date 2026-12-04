/* ==========================================================================
   EcoRoute — Commute Setup Page Behavior
   Hydrates and saves route locations, departure time, usual mode, & priority
   ========================================================================== */

(function (global) {
  'use strict';

  function initCommuteSetup() {
    var form = document.getElementById('commute-setup-form');
    if (!form) return;

    var ui = global.EcoRoute.ui;
    var store = global.EcoRoute.store;
    var state = store.getState();

    var originInput = document.getElementById('commute-origin');
    var destInput = document.getElementById('commute-destination');
    var timeInput = document.getElementById('commute-departure');
    var submitBtn = form.querySelector('button[type="submit"]');

    // Hydrate saved commute values from localStorage state
    if (originInput) originInput.value = state.commute.origin;
    if (destInput) destInput.value = state.commute.destination;
    if (timeInput) timeInput.value = state.commute.departureTime;

    var savedMode = form.querySelector(
      'input[name="usual_mode"][value="' + state.commute.usualMode + '"]'
    );
    if (savedMode) savedMode.checked = true;

    var savedPriority = form.querySelector(
      'input[name="priority"][value="' + state.commute.priority + '"]'
    );
    if (savedPriority) savedPriority.checked = true;

    [originInput, destInput, timeInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', function () {
        ui.clearFieldError(input);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      ui.clearFormErrors(form);

      var origin = originInput ? originInput.value.trim() : '';
      var destination = destInput ? destInput.value.trim() : '';
      var departureTime = timeInput ? timeInput.value.trim() : '';
      var valid = true;

      if (origin.length < 2) {
        ui.showFieldError(originInput, 'Please enter a starting location.');
        valid = false;
      }

      if (destination.length < 2) {
        ui.showFieldError(destInput, 'Please enter a work destination.');
        valid = false;
      }

      if (!departureTime) {
        ui.showFieldError(timeInput, 'Please enter a preferred departure time.');
        valid = false;
      }

      if (!valid) {
        var firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var checkedMode = form.querySelector('input[name="usual_mode"]:checked');
      var checkedPriority = form.querySelector('input[name="priority"]:checked');

      store.updateCommute({
        origin: origin,
        destination: destination,
        departureTime: departureTime,
        usualMode: checkedMode ? checkedMode.value : state.commute.usualMode,
        priority: checkedPriority ? checkedPriority.value : state.commute.priority,
      });

      ui.setButtonLoading(submitBtn, true, 'Saving commute...');

      global.setTimeout(function () {
        global.location.href = form.getAttribute('action') || 'dashboard.html';
      }, 220);
    });
  }

  document.addEventListener('DOMContentLoaded', initCommuteSetup);
})(window);
