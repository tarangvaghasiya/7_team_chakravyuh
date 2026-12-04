/* ==========================================================================
   EcoRoute — Shared UI Helpers (Animations, Count-Up, Validation, Toggles)
   ========================================================================== */

(function (global) {
  'use strict';

  function isReducedMotion() {
    return Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
  }

  /**
   * Smooth fade-out transition when navigating between local pages.
   */
  function initPageTransitions() {
    if (isReducedMotion()) return;

    document.addEventListener('click', function (event) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      var link = event.target.closest('a[href]');
      if (!link) return;

      var href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') || link.target === '_blank') {
        return;
      }

      event.preventDefault();
      document.body.classList.add('is-leaving');
      global.setTimeout(function () {
        global.location.href = href;
      }, 140);
    });
  }

  /**
   * Subtle scroll-triggered entrance for `[data-reveal]` and card grids.
   */
  function initRevealAnimations() {
    var gridSelectors = [
      '.features-grid > article',
      '.grid-3-cards > article',
      '.compact-modes-grid > article',
      '.detailed-modes-grid > article',
      '#alerts-list > article',
    ].join(', ');

    document.querySelectorAll(gridSelectors).forEach(function (card, idx) {
      if (!card.hasAttribute('data-reveal')) {
        card.setAttribute('data-reveal', '');
        card.setAttribute('data-reveal-delay', String((idx % 6) * 55));
      }
    });

    var targets = document.querySelectorAll('[data-reveal]');
    if (!targets.length) return;

    if (isReducedMotion() || !('IntersectionObserver' in global)) {
      targets.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    targets.forEach(function (el) {
      el.classList.add('js-reveal');
    });

    var observer = new global.IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var delay = Number(entry.target.getAttribute('data-reveal-delay')) || 0;
          if (delay > 0) {
            entry.target.style.transitionDelay = delay + 'ms';
          }
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -12px 0px' }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /**
   * Animate numeric stat values (e.g., `$184.60`, `42.6 kg`, `38 trips`, `22 min`)
   * once when they enter the viewport.
   */
  function animateStatValue(el) {
    var raw = (el.textContent || '').trim();
    var match = raw.match(/^([^\d.-]*)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!match) return;

    var prefix = match[1];
    var numStr = match[2].replace(/,/g, '');
    var suffix = match[3];
    var target = parseFloat(numStr);
    if (!isFinite(target) || target === 0) return;

    var decimals = numStr.indexOf('.') !== -1 ? numStr.split('.')[1].length : 0;
    var hasComma = match[2].indexOf(',') !== -1;
    var duration = 620;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min(1, (timestamp - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = target * eased;
      var formatted = decimals > 0 ? current.toFixed(decimals) : String(Math.round(current));
      if (hasComma) {
        formatted = Number(formatted).toLocaleString('en-US', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        });
      }
      el.textContent = prefix + formatted + suffix;
      if (progress < 1) {
        global.requestAnimationFrame(step);
      } else {
        el.textContent = raw;
      }
    }

    global.requestAnimationFrame(step);
  }

  function initStatCounters() {
    if (isReducedMotion() || !('IntersectionObserver' in global) || !global.requestAnimationFrame) {
      return;
    }

    var stats = document.querySelectorAll('.text-stat-lg, #deal-metric-time, #deal-metric-cost, #deal-metric-co2');
    if (!stats.length) return;

    var observer = new global.IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          animateStatValue(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.2 }
    );

    stats.forEach(function (el) {
      observer.observe(el);
    });
  }

  /**
   * Bind show/hide password toggles using `[data-toggle-target]`.
   */
  function initPasswordToggles() {
    var icons = global.EcoRoute && global.EcoRoute.icons;
    var buttons = document.querySelectorAll('[data-toggle-target]');

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-toggle-target');
        var input = document.getElementById(targetId);
        if (!input) return;

        var showingPlain = input.type === 'password';
        input.type = showingPlain ? 'text' : 'password';
        btn.setAttribute('aria-label', showingPlain ? 'Hide password' : 'Show password');
        btn.setAttribute('aria-pressed', showingPlain ? 'true' : 'false');

        if (icons) {
          var svg = icons.createSvg(showingPlain ? 'eye-off' : 'eye', 'icon-20', 20);
          if (svg) {
            btn.innerHTML = '';
            btn.appendChild(svg);
          }
        }
      });
    });
  }

  function findErrorContainer(input) {
    if (!input) return null;
    var field = input.closest('.field') || input.closest('label');
    return field || input.parentNode;
  }

  function showFieldError(input, message) {
    if (!input) return;
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');

    var container = findErrorContainer(input);
    if (!container) return;

    var err = container.querySelector('.field-error');
    if (!err) {
      err = document.createElement('span');
      err.className = 'field-error';
      err.setAttribute('role', 'alert');
      container.appendChild(err);
    }
    err.textContent = message;
  }

  function clearFieldError(input) {
    if (!input) return;
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');

    var container = findErrorContainer(input);
    if (!container) return;
    var err = container.querySelector('.field-error');
    if (err) {
      err.remove();
    }
  }

  function clearFormErrors(form) {
    if (!form) return;
    form.querySelectorAll('.is-invalid').forEach(function (el) {
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
    });
    form.querySelectorAll('.field-error').forEach(function (el) {
      el.remove();
    });
  }

  function setButtonLoading(button, isLoading, loadingText) {
    if (!button) return;
    if (isLoading) {
      if (!button.dataset.originalHtml) {
        button.dataset.originalHtml = button.innerHTML;
      }
      button.classList.add('is-loading');
      button.disabled = true;
      button.innerHTML = '';

      var spinner = document.createElement('span');
      spinner.className = 'spinner';
      spinner.setAttribute('aria-hidden', 'true');
      button.appendChild(spinner);

      if (loadingText) {
        var label = document.createElement('span');
        label.textContent = loadingText;
        button.appendChild(label);
      }
      return;
    }

    button.classList.remove('is-loading');
    button.disabled = false;
    if (button.dataset.originalHtml) {
      button.innerHTML = button.dataset.originalHtml;
    }
  }

  /**
   * Hydrate shared app-shell elements (avatar, display name, usual mode, unread badge).
   */
  function hydrateShell() {
    var store = global.EcoRoute && global.EcoRoute.store;
    var data = global.EcoRoute && global.EcoRoute.data;
    if (!store || !data) return;

    var state = store.getState();
    var unreadCount = store.getUnreadAlertCount();

    document.querySelectorAll('[data-user-name]').forEach(function (el) {
      el.textContent = state.user.fullName;
    });

    document.querySelectorAll('[data-user-usual-mode]').forEach(function (el) {
      var modeLabel = data.MODE_LABELS[state.commute.usualMode] || 'Personal Bike';
      el.textContent = modeLabel + ' · Usual';
    });

    if (state.user.avatarDataUrl) {
      document.querySelectorAll('[data-user-avatar]').forEach(function (img) {
        img.src = state.user.avatarDataUrl;
      });
    }

    document.querySelectorAll('[data-alert-badge]').forEach(function (badge) {
      badge.textContent = String(unreadCount);
      badge.classList.toggle('is-hidden', unreadCount === 0);
    });
  }

  global.EcoRoute = global.EcoRoute || {};
  global.EcoRoute.ui = {
    isValidEmail: isValidEmail,
    initPageTransitions: initPageTransitions,
    initRevealAnimations: initRevealAnimations,
    initStatCounters: initStatCounters,
    initPasswordToggles: initPasswordToggles,
    showFieldError: showFieldError,
    clearFieldError: clearFieldError,
    clearFormErrors: clearFormErrors,
    setButtonLoading: setButtonLoading,
    hydrateShell: hydrateShell,
  };

  document.addEventListener('DOMContentLoaded', function () {
    hydrateShell();
    initPasswordToggles();
    initPageTransitions();
    initRevealAnimations();
    initStatCounters();
  });
})(window);
