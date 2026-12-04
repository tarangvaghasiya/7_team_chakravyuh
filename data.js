/* ==========================================================================
   EcoRoute — Illustrative Sample Commute Data & Scoring Helpers
   NOTE: All weather, traffic, air quality, route, and CO2 values are
   illustrative sample data for demonstration — not live external feeds.
   ========================================================================== */

(function (global) {
  'use strict';

  var CONDITIONS = [
    {
      id: 'weather',
      title: 'Weather',
      subtitle: 'Morning',
      badge: 'Light Rain',
      badgeTone: 'warning',
      icon: 'cloud-sun',
      iconTone: 'warning',
      description: '14°C with steady rain between 8:00 and 9:30 AM. Wet bike lanes expected.',
      shortNote: 'Expected through 9:30 AM, reducing bike lane visibility and comfort.',
      shortTitle: 'Light Rain (14°C)',
    },
    {
      id: 'traffic',
      title: 'Traffic',
      subtitle: '4th Ave corridor',
      badge: 'Heavy',
      badgeTone: 'danger',
      icon: 'car',
      iconTone: 'danger',
      description: 'Arterial congestion adds +14 min to road routes near Midtown.',
      shortNote: 'Dedicated underground rail bypasses surface intersection bottlenecks.',
      shortTitle: 'Heavy Traffic on 4th Ave',
    },
    {
      id: 'air-quality',
      title: 'Air Quality',
      subtitle: 'Corridor index',
      badge: 'AQI 68',
      badgeTone: 'warning',
      icon: 'wind',
      iconTone: 'mint',
      description: 'Moderate air quality along main roads; sheltered transit is more comfortable.',
      shortNote: '6-minute headways from Oak St Station directly to Civic Center.',
      shortTitle: 'Green Line On Time',
    },
  ];

  var TRANSPORT_MODES = [
    {
      id: 'metro',
      name: 'Metro',
      dealHeadlineName: 'Metro (Green Line)',
      icon: 'train-front',
      timeMin: 22,
      costUsd: 2.5,
      co2Grams: 180,
      effortLevel: 'Low',
      effortDetail: 'Low (6 min walk)',
      effortNote: 'Low · Sheltered',
      comfortScore: 95,
      overallRank: 1,
      statusBadge: 'Recommended',
      statusTone: 'success',
      chartWidthPct: 28,
      chartColor: 'primary',
      delayText: '22 min',
      summary: 'Green Line on schedule every 6 min. Sheltered from rain.',
      dashboardReason:
        'Your usual Personal Bike route faces rain and heavy arterial traffic. Green Line Metro stays dry, predictable, and low-emission.',
      dealReason:
        'Your usual bike commute is affected by heavy traffic and rain today. Metro is a better alternative because it offers a more predictable travel time, shelter from wet roads, and low estimated emissions.',
    },
    {
      id: 'cycling',
      name: 'Cycling',
      dealHeadlineName: 'Shared City Cycling',
      icon: 'bike',
      timeMin: 31,
      costUsd: 1.5,
      co2Grams: 0,
      effortLevel: 'High',
      effortDetail: 'High',
      effortNote: 'High · Wet roads',
      comfortScore: 42,
      overallRank: 2,
      statusBadge: 'Wet Roads',
      statusTone: 'warning',
      chartWidthPct: 40,
      chartColor: 'sage',
      delayText: '31 min',
      summary: 'Shared city bike available at Oak St dock. Rain reduces comfort.',
      dashboardReason: 'Shared city bikes remain zero-emission, though wet bike lanes add caution.',
      dealReason:
        'Zero-emission and inexpensive via Oak St dock, though light rain makes protective gear helpful.',
    },
    {
      id: 'bus',
      name: 'Public Bus',
      dealHeadlineName: 'Public Bus (Route 14)',
      icon: 'bus',
      timeMin: 32,
      costUsd: 2.25,
      co2Grams: 420,
      effortLevel: 'Low',
      effortDetail: 'Low',
      effortNote: 'Low · Sheltered',
      comfortScore: 76,
      overallRank: 3,
      statusBadge: 'Minor Delay',
      statusTone: 'warning',
      chartWidthPct: 42,
      chartColor: 'sage',
      delayText: '32 min (+6 min delay)',
      summary: 'Route 14 affected by 4th Ave traffic; +6 min slower than usual.',
      dashboardReason: 'Covered transit keeps you dry, though 4th Ave traffic adds a minor delay.',
      dealReason:
        'Sheltered and affordable, avoiding direct rain exposure even with minor surface traffic.',
    },
    {
      id: 'personal-bike',
      name: 'Personal Bike',
      dealHeadlineName: 'Personal Bike',
      icon: 'bike',
      timeMin: 34,
      costUsd: 0.0,
      co2Grams: 0,
      effortLevel: 'High',
      effortDetail: 'High',
      effortNote: 'High · Exposed to rain',
      comfortScore: 38,
      overallRank: 4,
      statusBadge: 'Caution',
      statusTone: 'warning',
      chartWidthPct: 44,
      chartColor: 'warning',
      delayText: '34 min (+10 min delay)',
      summary: 'Free and zero-emission, but heavy traffic and rain make today uncomfortable.',
      dashboardReason: 'Zero cost and zero tailpipe emissions, though wet intersections slow pace.',
      dealReason:
        'Zero trip cost and zero emissions, making it strong on clear mornings when budget is top priority.',
    },
    {
      id: 'car',
      name: 'Car',
      dealHeadlineName: 'Personal Car',
      icon: 'car',
      timeMin: 38,
      costUsd: 8.4,
      co2Grams: 1620,
      effortLevel: 'Minimal',
      effortDetail: 'Minimal',
      effortNote: 'Minimal · Indoor',
      comfortScore: 68,
      overallRank: 5,
      statusBadge: 'Heavy Delay',
      statusTone: 'danger',
      chartWidthPct: 49,
      chartColor: 'danger',
      delayText: '38 min (+14 min delay)',
      summary: 'Fuel + parking costs and Midtown congestion make driving slowest today.',
      dashboardReason: 'Midtown congestion and parking fees make driving both costly and slow today.',
      dealReason: 'Sheltered from rain, though heavy 4th Ave congestion and parking cost add up.',
    },
    {
      id: 'walking',
      name: 'Walking',
      dealHeadlineName: 'Walking',
      icon: 'footprints',
      timeMin: 78,
      costUsd: 0.0,
      co2Grams: 0,
      effortLevel: 'Very High',
      effortDetail: 'Very High',
      effortNote: 'Very High · 7.4 km in rain',
      comfortScore: 20,
      overallRank: 6,
      statusBadge: 'Long Distance',
      statusTone: 'neutral',
      chartWidthPct: 100,
      chartColor: 'secondary',
      delayText: '78 min',
      summary: 'Zero cost and emissions, but 7.4 km in rain is impractical for a workday.',
      dashboardReason: 'Zero cost and zero CO2, best suited for shorter legs or clear days.',
      dealReason: 'Zero cost and zero emissions across 7.4 km.',
    },
  ];

  var SMART_ALERTS = [
    {
      id: 'alert-traffic',
      category: 'traffic',
      prefKey: 'traffic',
      badge: 'Traffic · Critical',
      tone: 'danger',
      icon: 'car',
      time: '07:50 AM',
      shortTitle: 'Heavy traffic on 4th Ave',
      shortDetail: '+14 min delay on your usual route.',
      title: 'Heavy traffic detected on your usual route.',
      description:
        '4th Ave corridor congestion adds +14 minutes to surface travel. Metro Green Line bypasses this bottleneck.',
      actionLabel: 'See Alternative',
      actionHref: 'deal-of-the-day.html',
    },
    {
      id: 'alert-weather',
      category: 'weather',
      prefKey: 'weather',
      badge: 'Weather · Advisory',
      tone: 'warning',
      icon: 'cloud-sun',
      time: '07:45 AM',
      shortTitle: 'Rain expected until 9:30 AM',
      shortDetail: 'Consider covered public transportation.',
      title: 'Rain is expected. Consider public transportation.',
      description:
        'Steady light rain forecasted between 8:00 AM and 9:30 AM. Sheltered Metro or Bus is recommended over cycling.',
      actionLabel: 'Compare Modes',
      actionHref: 'transport-comparison.html',
    },
    {
      id: 'alert-transit',
      category: 'transit',
      prefKey: 'traffic',
      badge: 'Public Transportation · Alert',
      tone: 'danger',
      icon: 'train-front',
      time: '07:30 AM',
      shortTitle: 'Blue Line minor delay',
      shortDetail: 'Green Line Metro running on schedule.',
      title: 'Metro service disruption reported.',
      description:
        'Blue Line northbound has 10-minute signal delays. Your recommended Green Line route is unaffected and running on schedule.',
      actionLabel: null,
      actionHref: null,
    },
    {
      id: 'alert-pollution',
      category: 'pollution',
      prefKey: null,
      badge: 'Pollution · Moderate',
      tone: 'warning',
      icon: 'wind',
      time: '07:15 AM',
      shortTitle: 'Elevated AQI near Midtown',
      shortDetail: 'Lower-effort transit reduces exposure.',
      title: 'Elevated AQI (68) near Midtown arterials.',
      description:
        'Fine particulate levels are slightly elevated during morning rush hour; lower-effort transit reduces exposure.',
      actionLabel: null,
      actionHref: null,
    },
    {
      id: 'alert-carpool',
      category: 'carpool',
      prefKey: 'carpool',
      badge: 'Carpool Suggestion',
      tone: 'mint',
      icon: 'users',
      time: '07:05 AM',
      shortTitle: 'Carpool suggestion nearby',
      shortDetail: 'Two commuters share Civic Center Studio.',
      title: 'Two commuters share your destination. Consider carpooling.',
      description:
        'Two verified EcoRoute commuters near Maple Creek travel to Civic Center around 8:15 AM, cutting per-person emissions in half.',
      actionLabel: null,
      actionHref: null,
    },
  ];

  var IMPACT_STATS = {
    moneySaved: '$184.60',
    moneySubtext: 'Compared to solo driving over 90 days',
    co2Avoided: '42.6 kg',
    co2Subtext: 'Equivalent to 2 mature trees planted',
    ecoTrips: '38 trips',
    ecoTripsSubtext: '86% of your commutes this quarter',
    weekly: [
      { day: 'Mon', kg: 1.6, heightPx: 110, tone: 'primary' },
      { day: 'Tue', kg: 1.6, heightPx: 110, tone: 'primary' },
      { day: 'Wed', kg: 1.4, heightPx: 96, tone: 'sage' },
      { day: 'Thu', kg: 1.6, heightPx: 110, tone: 'primary' },
      { day: 'Fri', kg: 1.4, heightPx: 96, tone: 'forest' },
    ],
    monthlyGoal: {
      completed: 16,
      target: 20,
      bikeTrips: 11,
      transitTrips: 5,
    },
  };

  var PRIORITY_LABELS = {
    time: 'Save time',
    money: 'Save money',
    pollution: 'Reduce pollution',
    comfort: 'Physical comfort',
  };

  var MODE_LABELS = {
    walking: 'Walking',
    cycling: 'Cycling',
    bus: 'Bus',
    metro: 'Metro',
    'personal-bike': 'Personal Bike',
    car: 'Car',
  };

  function formatCurrency(amount) {
    return '$' + Number(amount).toFixed(2);
  }

  function formatCo2(grams) {
    return Number(grams).toLocaleString('en-US') + 'g';
  }

  function getModeById(modeId) {
    return (
      TRANSPORT_MODES.find(function (mode) {
        return mode.id === modeId;
      }) || TRANSPORT_MODES[0]
    );
  }

  /**
   * Determine today's Deal of the Day based on user priority while preserving
   * Metro as the default Stitch pick for 'pollution', 'time', and 'comfort'.
   */
  function getRecommendedMode(priority) {
    if (priority === 'money') {
      return getModeById('personal-bike');
    }
    return getModeById('metro');
  }

  /**
   * Sort transport modes by 'overall' (Best Overall), 'fastest', or 'co2'.
   */
  function sortModes(sortBy) {
    var list = TRANSPORT_MODES.slice();
    if (sortBy === 'fastest') {
      return list.sort(function (a, b) {
        return a.timeMin - b.timeMin;
      });
    }
    if (sortBy === 'co2') {
      return list.sort(function (a, b) {
        if (a.co2Grams !== b.co2Grams) {
          return a.co2Grams - b.co2Grams;
        }
        return a.timeMin - b.timeMin;
      });
    }
    return list.sort(function (a, b) {
      return a.overallRank - b.overallRank;
    });
  }

  global.EcoRoute = global.EcoRoute || {};
  global.EcoRoute.data = {
    CONDITIONS: CONDITIONS,
    TRANSPORT_MODES: TRANSPORT_MODES,
    SMART_ALERTS: SMART_ALERTS,
    IMPACT_STATS: IMPACT_STATS,
    PRIORITY_LABELS: PRIORITY_LABELS,
    MODE_LABELS: MODE_LABELS,
    formatCurrency: formatCurrency,
    formatCo2: formatCo2,
    getModeById: getModeById,
    getRecommendedMode: getRecommendedMode,
    sortModes: sortModes,
  };
})(window);
