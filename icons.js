/* ==========================================================================
   EcoRoute — Self-Contained Lucide SVG Icon Renderer
   Renders all 22 Lucide icons used in the Stitch export without CDN dependency
   ========================================================================== */

(function (global) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  /**
   * Lucide SVG path definitions (24x24 viewBox, 2px stroke).
   * Keys match exact `data-lucide="..."` attributes from the Stitch HTML.
   */
  var ICON_SHAPES = {
    'arrow-left': [
      ['path', { d: 'm12 19-7-7 7-7' }],
      ['path', { d: 'M19 12H5' }],
    ],
    'arrow-left-right': [
      ['path', { d: 'M8 3 4 7l4 4' }],
      ['path', { d: 'M4 7h16' }],
      ['path', { d: 'm16 21 4-4-4-4' }],
      ['path', { d: 'M20 17H4' }],
    ],
    bell: [
      ['path', { d: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9' }],
      ['path', { d: 'M10.3 21a1.94 1.94 0 0 0 3.4 0' }],
    ],
    bike: [
      ['circle', { cx: '18.5', cy: '17.5', r: '3.5' }],
      ['circle', { cx: '5.5', cy: '17.5', r: '3.5' }],
      ['circle', { cx: '15', cy: '5', r: '1' }],
      ['path', { d: 'M12 17.5V14l-3-3 4-3 2 3h2' }],
    ],
    bus: [
      ['path', { d: 'M8 6v6' }],
      ['path', { d: 'M15 6v6' }],
      ['path', { d: 'M2 12h19.6' }],
      [
        'path',
        { d: 'M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3' },
      ],
      ['circle', { cx: '7', cy: '18', r: '2' }],
      ['path', { d: 'M9 18h5' }],
      ['circle', { cx: '16', cy: '18', r: '2' }],
    ],
    car: [
      [
        'path',
        { d: 'M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2' },
      ],
      ['circle', { cx: '7', cy: '17', r: '2' }],
      ['path', { d: 'M9 17h6' }],
      ['circle', { cx: '17', cy: '17', r: '2' }],
    ],
    check: [['path', { d: 'M20 6 9 17l-5-5' }]],
    clock: [
      ['circle', { cx: '12', cy: '12', r: '10' }],
      ['polyline', { points: '12 6 12 12 16 14' }],
    ],
    'cloud-sun': [
      ['path', { d: 'M12 2v2' }],
      ['path', { d: 'm4.93 4.93 1.41 1.41' }],
      ['path', { d: 'M20 12h2' }],
      ['path', { d: 'm19.07 4.93-1.41 1.41' }],
      ['path', { d: 'M15.947 12.65a4 4 0 0 0-5.925-4.128' }],
      ['path', { d: 'M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z' }],
    ],
    eye: [
      [
        'path',
        { d: 'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0' },
      ],
      ['circle', { cx: '12', cy: '12', r: '3' }],
    ],
    'eye-off': [
      ['path', { d: 'M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49' }],
      ['path', { d: 'M14.084 14.158a3 3 0 0 1-4.242-4.242' }],
      ['path', { d: 'M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143' }],
      ['path', { d: 'm2 2 20 20' }],
    ],
    footprints: [
      ['path', { d: 'M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z' }],
      ['path', { d: 'M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z' }],
      ['path', { d: 'M16 17h4' }],
      ['path', { d: 'M4 13h4' }],
    ],
    home: [
      ['path', { d: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8' }],
      [
        'path',
        { d: 'M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' },
      ],
    ],
    leaf: [
      ['path', { d: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z' }],
      ['path', { d: 'M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12' }],
    ],
    'mail-check': [
      ['path', { d: 'M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8' }],
      ['path', { d: 'm22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7' }],
      ['path', { d: 'm16 19 2 2 4-4' }],
    ],
    'map-pin': [
      [
        'path',
        { d: 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0' },
      ],
      ['circle', { cx: '12', cy: '10', r: '3' }],
    ],
    'train-front': [
      ['path', { d: 'M8 3.1V7a4 4 0 0 0 8 0V3.1' }],
      ['path', { d: 'm9 15-1-1' }],
      ['path', { d: 'm15 15 1-1' }],
      ['path', { d: 'M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z' }],
      ['path', { d: 'm8 19-2 3' }],
      ['path', { d: 'm16 19 2 3' }],
    ],
    trophy: [
      ['path', { d: 'M6 9H4.5a2.5 2.5 0 0 1 0-5H6' }],
      ['path', { d: 'M18 9h1.5a2.5 2.5 0 0 0 0-5H18' }],
      ['path', { d: 'M4 22h16' }],
      ['path', { d: 'M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22' }],
      ['path', { d: 'M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22' }],
      ['path', { d: 'M18 2H6v7a6 6 0 0 0 12 0V2Z' }],
    ],
    user: [
      ['path', { d: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2' }],
      ['circle', { cx: '12', cy: '7', r: '4' }],
    ],
    users: [
      ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }],
      ['circle', { cx: '9', cy: '7', r: '4' }],
      ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }],
      ['path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }],
    ],
    wallet: [
      ['path', { d: 'M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1' }],
      ['path', { d: 'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4' }],
    ],
    wind: [
      ['path', { d: 'M12.8 19.6A2 2 0 1 0 14 16H2' }],
      ['path', { d: 'M17.5 8a2.5 2.5 0 1 1 2 4H2' }],
      ['path', { d: 'M9.8 4.4A2 2 0 1 1 11 8H2' }],
    ],
  };

  /**
   * Build an inline SVG element for a given Lucide icon name.
   */
  function createSvg(name, className, sizePx) {
    var shapes = ICON_SHAPES[name];
    if (!shapes) return null;

    var size = sizePx || 20;
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('xmlns', SVG_NS);
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    if (className) {
      svg.setAttribute('class', className);
    }

    shapes.forEach(function (shape) {
      var el = document.createElementNS(SVG_NS, shape[0]);
      var attrs = shape[1];
      Object.keys(attrs).forEach(function (attr) {
        el.setAttribute(attr, attrs[attr]);
      });
      svg.appendChild(el);
    });

    return svg;
  }

  /**
   * Replace all `<i data-lucide="...">` placeholders inside `root` with crisp SVGs.
   */
  function renderIcons(root) {
    var scope = root || document;
    var placeholders = scope.querySelectorAll('i[data-lucide]');
    placeholders.forEach(function (node) {
      var iconName = node.getAttribute('data-lucide');
      var className = node.getAttribute('class') || '';
      var size = Number(node.getAttribute('data-size')) || 20;
      var svg = createSvg(iconName, className, size);
      if (svg && node.parentNode) {
        node.parentNode.replaceChild(svg, node);
      }
    });
  }

  global.EcoRoute = global.EcoRoute || {};
  global.EcoRoute.icons = {
    createSvg: createSvg,
    render: renderIcons,
    names: Object.keys(ICON_SHAPES),
  };

  document.addEventListener('DOMContentLoaded', function () {
    renderIcons(document);
  });
})(window);
