/* ==========================================================================
   EcoRoute — Local State Store (localStorage Persistence)
   NOTE: Manages client-side demonstration state only (profile, commute setup,
   alert preferences, and demo session). No real backend authentication exists.
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'ecoroute_state_v1';

  function getDefaultState() {
    return {
      user: {
        fullName: 'Maya Lin',
        role: 'Urban Designer',
        email: 'maya.lin@example.com',
        memberSince: 'March 2025',
        avatarDataUrl: '',
      },
      auth: {
        signedIn: true,
        rememberMe: false,
        registeredEmails: ['maya.lin@example.com'],
      },
      commute: {
        origin: 'Maple Creek, Oak St',
        destination: 'Civic Center Studio, 4th Ave',
        departureTime: '08:15 AM',
        distanceKm: 7.4,
        usualMode: 'personal-bike',
        priority: 'pollution',
      },
      alertPreferences: {
        weather: true,
        traffic: true,
        carpool: true,
      },
      alertsRead: ['alert-carpool'],
      comparisonSort: 'overall',
    };
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function mergeWithDefaults(parsed) {
    var defaults = getDefaultState();
    if (!parsed || typeof parsed !== 'object') {
      return defaults;
    }

    return {
      user: Object.assign({}, defaults.user, parsed.user || {}),
      auth: Object.assign({}, defaults.auth, parsed.auth || {}),
      commute: Object.assign({}, defaults.commute, parsed.commute || {}),
      alertPreferences: Object.assign({}, defaults.alertPreferences, parsed.alertPreferences || {}),
      alertsRead: Array.isArray(parsed.alertsRead) ? parsed.alertsRead : defaults.alertsRead,
      comparisonSort: parsed.comparisonSort || defaults.comparisonSort,
    };
  }

  function readStorage() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return getDefaultState();
      }
      return mergeWithDefaults(JSON.parse(raw));
    } catch (err) {
      return getDefaultState();
    }
  }

  function writeStorage(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota / private mode failures gracefully
    }
  }

  function getState() {
    return clone(readStorage());
  }

  function updateState(mutator) {
    var current = readStorage();
    var next = mutator(clone(current)) || current;
    writeStorage(next);
    return clone(next);
  }

  function updateUser(patch) {
    return updateState(function (state) {
      state.user = Object.assign({}, state.user, patch);
      return state;
    });
  }

  function updateCommute(patch) {
    return updateState(function (state) {
      state.commute = Object.assign({}, state.commute, patch);
      return state;
    });
  }

  function updateAlertPreferences(patch) {
    return updateState(function (state) {
      state.alertPreferences = Object.assign({}, state.alertPreferences, patch);
      return state;
    });
  }

  function loginDemo(email, rememberMe) {
    return updateState(function (state) {
      state.auth.signedIn = true;
      state.auth.rememberMe = Boolean(rememberMe);
      if (email) {
        state.user.email = email.trim();
      }
      return state;
    });
  }

  function registerDemo(fullName, email) {
    return updateState(function (state) {
      var cleanEmail = (email || '').trim();
      var cleanName = (fullName || '').trim();
      state.auth.signedIn = true;
      if (cleanName) {
        state.user.fullName = cleanName;
      }
      if (cleanEmail) {
        state.user.email = cleanEmail;
        if (state.auth.registeredEmails.indexOf(cleanEmail) === -1) {
          state.auth.registeredEmails.push(cleanEmail);
        }
      }
      return state;
    });
  }

  function getVisibleAlerts(state) {
    var data = global.EcoRoute && global.EcoRoute.data;
    if (!data) return [];
    var prefs = state.alertPreferences || {};
    return data.SMART_ALERTS.filter(function (alert) {
      if (!alert.prefKey) return true;
      return prefs[alert.prefKey] !== false;
    });
  }

  function getUnreadAlertCount() {
    var state = readStorage();
    var visible = getVisibleAlerts(state);
    return visible.filter(function (alert) {
      return state.alertsRead.indexOf(alert.id) === -1;
    }).length;
  }

  function toggleAlertRead(alertId) {
    return updateState(function (state) {
      var idx = state.alertsRead.indexOf(alertId);
      if (idx === -1) {
        state.alertsRead.push(alertId);
      } else {
        state.alertsRead.splice(idx, 1);
      }
      return state;
    });
  }

  function markAllAlertsRead() {
    return updateState(function (state) {
      var visible = getVisibleAlerts(state);
      state.alertsRead = visible.map(function (alert) {
        return alert.id;
      });
      return state;
    });
  }

  function setComparisonSort(sortBy) {
    return updateState(function (state) {
      state.comparisonSort = sortBy;
      return state;
    });
  }

  function resetState() {
    var fresh = getDefaultState();
    writeStorage(fresh);
    return clone(fresh);
  }

  global.EcoRoute = global.EcoRoute || {};
  global.EcoRoute.store = {
    STORAGE_KEY: STORAGE_KEY,
    getDefaultState: getDefaultState,
    getState: getState,
    updateUser: updateUser,
    updateCommute: updateCommute,
    updateAlertPreferences: updateAlertPreferences,
    loginDemo: loginDemo,
    registerDemo: registerDemo,
    getVisibleAlerts: getVisibleAlerts,
    getUnreadAlertCount: getUnreadAlertCount,
    toggleAlertRead: toggleAlertRead,
    markAllAlertsRead: markAllAlertsRead,
    setComparisonSort: setComparisonSort,
    resetState: resetState,
  };
})(window);
