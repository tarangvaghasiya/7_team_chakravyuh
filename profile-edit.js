/* ==========================================================================
   EcoRoute — Edit Profile Page Behavior
   Handles form hydration, Change Photo preview, validation & save confirmation
   ========================================================================== */

(function (global) {
  'use strict';

  function resizeImageToDataUrl(file, maxSize, callback) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        var width = Math.max(1, Math.round(img.width * scale));
        var height = Math.max(1, Math.round(img.height * scale));
        var canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        var ctx = canvas.getContext('2d');
        if (!ctx) {
          callback(ev.target.result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        callback(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () {
        callback(null);
      };
      img.src = ev.target.result;
    };
    reader.onerror = function () {
      callback(null);
    };
    reader.readAsDataURL(file);
  }

  function initProfileEdit() {
    var form = document.getElementById('profile-edit-form');
    if (!form) return;

    var store = global.EcoRoute.store;
    var ui = global.EcoRoute.ui;
    var state = store.getState();

    var banner = document.getElementById('save-banner');
    var avatarPreview = document.getElementById('edit-avatar-preview');
    var changePhotoBtn = document.getElementById('change-photo-btn');
    var photoInput = document.getElementById('photo-file-input');

    var nameInput = document.getElementById('edit-name');
    var roleInput = document.getElementById('edit-role');
    var emailInput = document.getElementById('edit-email');
    var originInput = document.getElementById('edit-origin');
    var destInput = document.getElementById('edit-destination');
    var depInput = document.getElementById('edit-departure');
    var modeSelect = document.getElementById('edit-mode');
    var prioritySelect = document.getElementById('edit-priority');
    var weatherCheck = document.getElementById('pref-weather');
    var trafficCheck = document.getElementById('pref-traffic');
    var carpoolCheck = document.getElementById('pref-carpool');
    var submitBtn = form.querySelector('button[type="submit"]');

    var pendingAvatarDataUrl = state.user.avatarDataUrl || '';

    // Hydrate fields from saved store
    if (nameInput) nameInput.value = state.user.fullName;
    if (roleInput) roleInput.value = state.user.role;
    if (emailInput) emailInput.value = state.user.email;
    if (originInput) originInput.value = state.commute.origin;
    if (destInput) destInput.value = state.commute.destination;
    if (depInput) depInput.value = state.commute.departureTime;
    if (modeSelect) modeSelect.value = state.commute.usualMode;
    if (prioritySelect) prioritySelect.value = state.commute.priority;
    if (weatherCheck) weatherCheck.checked = state.alertPreferences.weather !== false;
    if (trafficCheck) trafficCheck.checked = state.alertPreferences.traffic !== false;
    if (carpoolCheck) carpoolCheck.checked = state.alertPreferences.carpool !== false;
    if (avatarPreview && pendingAvatarDataUrl) {
      avatarPreview.src = pendingAvatarDataUrl;
    }

    if (changePhotoBtn && photoInput) {
      changePhotoBtn.addEventListener('click', function () {
        photoInput.click();
      });

      photoInput.addEventListener('change', function () {
        var file = photoInput.files && photoInput.files[0];
        if (!file || !file.type || file.type.indexOf('image/') !== 0) return;

        resizeImageToDataUrl(file, 256, function (dataUrl) {
          if (!dataUrl) return;
          pendingAvatarDataUrl = dataUrl;
          if (avatarPreview) avatarPreview.src = dataUrl;
        });
      });
    }

    form.querySelectorAll('input, select').forEach(function (control) {
      control.addEventListener('input', function () {
        ui.clearFieldError(control);
        if (banner) banner.classList.add('is-hidden');
      });
      control.addEventListener('change', function () {
        ui.clearFieldError(control);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      ui.clearFormErrors(form);

      var fullName = nameInput ? nameInput.value.trim() : '';
      var role = roleInput ? roleInput.value.trim() : '';
      var email = emailInput ? emailInput.value.trim() : '';
      var origin = originInput ? originInput.value.trim() : '';
      var destination = destInput ? destInput.value.trim() : '';
      var departureTime = depInput ? depInput.value.trim() : '';
      var valid = true;

      if (fullName.length < 2) {
        ui.showFieldError(nameInput, 'Please enter your full name.');
        valid = false;
      }
      if (!ui.isValidEmail(email)) {
        ui.showFieldError(emailInput, 'Please enter a valid email address.');
        valid = false;
      }
      if (origin.length < 2) {
        ui.showFieldError(originInput, 'Please enter your home location.');
        valid = false;
      }
      if (destination.length < 2) {
        ui.showFieldError(destInput, 'Please enter your work destination.');
        valid = false;
      }
      if (!departureTime) {
        ui.showFieldError(depInput, 'Please enter a departure time.');
        valid = false;
      }

      if (!valid) {
        var firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      ui.setButtonLoading(submitBtn, true, 'Saving...');

      store.updateUser({
        fullName: fullName,
        role: role || 'Commuter',
        email: email,
        avatarDataUrl: pendingAvatarDataUrl,
      });

      store.updateCommute({
        origin: origin,
        destination: destination,
        departureTime: departureTime,
        usualMode: modeSelect ? modeSelect.value : state.commute.usualMode,
        priority: prioritySelect ? prioritySelect.value : state.commute.priority,
      });

      store.updateAlertPreferences({
        weather: weatherCheck ? weatherCheck.checked : true,
        traffic: trafficCheck ? trafficCheck.checked : true,
        carpool: carpoolCheck ? carpoolCheck.checked : true,
      });

      global.setTimeout(function () {
        ui.setButtonLoading(submitBtn, false);
        ui.hydrateShell();
        if (banner) {
          banner.classList.remove('is-hidden');
          banner.classList.add('animate-enter');
          if (banner.scrollIntoView) {
            banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      }, 180);
    });
  }

  document.addEventListener('DOMContentLoaded', initProfileEdit);
})(window);
