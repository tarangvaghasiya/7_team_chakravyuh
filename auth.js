/* ==========================================================================
   EcoRoute — Authentication Screens Behavior (Demo Persistence Only)
   Powers login.html, create-account.html, and forgot-password.html.
   NOTE: Stores demonstration profile fields in localStorage only;
   no real authentication server or password backend is connected.
   ========================================================================== */

(function (global) {
  'use strict';

  function bindClearOnInput(form, ui) {
    if (!form) return;
    form.querySelectorAll('input').forEach(function (input) {
      input.addEventListener('input', function () {
        ui.clearFieldError(input);
      });
      input.addEventListener('change', function () {
        ui.clearFieldError(input);
      });
    });
  }

  function initLoginForm() {
    var form = document.getElementById('login-form');
    if (!form) return;

    var ui = global.EcoRoute.ui;
    var store = global.EcoRoute.store;
    var state = store.getState();

    var emailInput = document.getElementById('login-email');
    var passwordInput = document.getElementById('login-password');
    var rememberCheckbox = document.getElementById('login-remember');
    var submitBtn = form.querySelector('button[type="submit"]');

    if (emailInput && state.auth.rememberMe && state.user.email) {
      emailInput.value = state.user.email;
    }
    if (rememberCheckbox) {
      rememberCheckbox.checked = Boolean(state.auth.rememberMe);
    }

    bindClearOnInput(form, ui);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      ui.clearFormErrors(form);

      var email = emailInput ? emailInput.value.trim() : '';
      var password = passwordInput ? passwordInput.value : '';
      var valid = true;

      if (!ui.isValidEmail(email)) {
        ui.showFieldError(emailInput, 'Please enter a valid email address.');
        valid = false;
      }

      if (!password || password.length < 4) {
        ui.showFieldError(passwordInput, 'Please enter your password (at least 4 characters).');
        valid = false;
      }

      if (!valid) {
        var firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      store.loginDemo(email, rememberCheckbox ? rememberCheckbox.checked : false);
      ui.setButtonLoading(submitBtn, true, 'Logging in...');

      global.setTimeout(function () {
        global.location.href = form.getAttribute('action') || 'dashboard.html';
      }, 220);
    });
  }

  function initCreateAccountForm() {
    var form = document.getElementById('signup-form');
    if (!form) return;

    var ui = global.EcoRoute.ui;
    var store = global.EcoRoute.store;

    var nameInput = document.getElementById('signup-name');
    var emailInput = document.getElementById('signup-email');
    var passwordInput = document.getElementById('signup-password');
    var confirmInput = document.getElementById('signup-confirm-password');
    var termsInput = document.getElementById('signup-terms');
    var submitBtn = form.querySelector('button[type="submit"]');

    bindClearOnInput(form, ui);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      ui.clearFormErrors(form);

      var fullName = nameInput ? nameInput.value.trim() : '';
      var email = emailInput ? emailInput.value.trim() : '';
      var password = passwordInput ? passwordInput.value : '';
      var confirmPassword = confirmInput ? confirmInput.value : '';
      var acceptedTerms = termsInput ? termsInput.checked : false;
      var valid = true;

      if (fullName.length < 2) {
        ui.showFieldError(nameInput, 'Please enter your full name.');
        valid = false;
      }

      if (!ui.isValidEmail(email)) {
        ui.showFieldError(emailInput, 'Please enter a valid email address.');
        valid = false;
      }

      if (password.length < 6) {
        ui.showFieldError(passwordInput, 'Password must be at least 6 characters.');
        valid = false;
      }

      if (confirmPassword !== password || !confirmPassword) {
        ui.showFieldError(confirmInput, 'Passwords do not match.');
        valid = false;
      }

      if (!acceptedTerms) {
        ui.showFieldError(termsInput, 'Please agree to the Terms and Conditions to continue.');
        valid = false;
      }

      if (!valid) {
        var firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      store.registerDemo(fullName, email);
      ui.setButtonLoading(submitBtn, true, 'Creating account...');

      global.setTimeout(function () {
        global.location.href = form.getAttribute('action') || 'commute-setup.html';
      }, 220);
    });
  }

  function initForgotPasswordForm() {
    var form = document.getElementById('reset-form');
    var requestState = document.getElementById('request-state');
    var successState = document.getElementById('success-state');
    if (!form || !requestState || !successState) return;

    var ui = global.EcoRoute.ui;
    var emailInput = document.getElementById('reset-email');
    var submitBtn = form.querySelector('button[type="submit"]');

    bindClearOnInput(form, ui);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      ui.clearFormErrors(form);

      var email = emailInput ? emailInput.value.trim() : '';
      if (!ui.isValidEmail(email)) {
        ui.showFieldError(emailInput, 'Please enter a valid email address.');
        if (emailInput) emailInput.focus();
        return;
      }

      ui.setButtonLoading(submitBtn, true, 'Sending...');

      global.setTimeout(function () {
        ui.setButtonLoading(submitBtn, false);
        requestState.classList.add('is-hidden');
        successState.classList.remove('is-hidden');
        successState.classList.add('animate-enter');
      }, 220);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initLoginForm();
    initCreateAccountForm();
    initForgotPasswordForm();
  });
})(window);
