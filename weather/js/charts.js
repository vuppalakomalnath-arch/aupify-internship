/**
 * Samsung Weather-Inspired Inline SVG Visualizations
 * 1. Continuous thin hourly temperature trend curve aligned column-by-column
 *    with circular white dot markers & degree values positioned above each dot
 * 2. Minimal serene horizon sun-position arc for Sunrise & Sunset panel
 */

import { formatLocalClock } from './weather-codes.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, String(val));
  }
  return el;
}

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Renders the continuous Samsung-style thin hourly SVG temperature trend line
 * whose coordinate X centers line up mathematically with the CSS Grid columns.
 */
export function renderHourlySvgChart({ svg, tooltip, hours, convertTemp, unitLabel }) {
  if (!svg || !hours || hours.length === 0) return;

  svg.textContent = '';
  if (tooltip) tooltip.hidden = true;

  const colW = 68;
  const width = hours.length * colW;
  const height = 108;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

  const topPad = 34; // Leaves room for crisp white temperature label above every node
  const bottomPad = 20;
  const plotH = height - topPad - bottomPad;

  const temps = hours.map((h) => convertTemp(h.tempC));
  const rawMin = Math.min(...temps);
  const rawMax = Math.max(...temps);
  const spread = Math.max(3, rawMax - rawMin);

  const defs = svgEl('defs');
  const grad = svgEl('linearGradient', {
    id: 'samsung-temp-wash',
    x1: '0',
    y1: '0',
    x2: '0',
    y2: '1',
  });
  grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#FFFFFF', 'stop-opacity': '0.16' }));
  grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#FFFFFF', 'stop-opacity': '0' }));
  defs.appendChild(grad);
  svg.appendChild(defs);

  const points = hours.map((h, i) => {
    const x = (i + 0.5) * colW;
    const norm = (temps[i] - rawMin) / spread;
    const y = topPad + (1 - norm) * plotH;
    return { x, y, temp: temps[i], hour: h };
  });

  const lineD = buildSmoothPath(points);
  const firstPt = points[0];
  const lastPt = points[points.length - 1];
  const areaD = `${lineD} L ${lastPt.x.toFixed(1)} ${height} L ${firstPt.x.toFixed(1)} ${height} Z`;

  svg.appendChild(svgEl('path', { d: areaD, fill: 'url(#samsung-temp-wash)' }));
  svg.appendChild(
    svgEl('path', {
      d: lineD,
      fill: 'none',
      stroke: 'rgba(255, 255, 255, 0.58)',
      'stroke-width': '1.9',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    })
  );

  points.forEach((pt, idx) => {
    // Temperature text right above each circular marker (Samsung style)
    const label = svgEl('text', {
      x: pt.x.toFixed(1),
      y: (pt.y - 11).toFixed(1),
      fill: idx === 0 ? '#FFFFFF' : 'rgba(255, 255, 255, 0.9)',
      'font-size': '14',
      'font-weight': idx === 0 ? '600' : '500',
      'text-anchor': 'middle',
      'font-family': 'Plus Jakarta Sans, Inter, sans-serif',
    });
    label.textContent = `${Math.round(pt.temp)}°`;
    svg.appendChild(label);

    if (idx === 0) {
      svg.appendChild(
        svgEl('circle', {
          cx: pt.x.toFixed(1),
          cy: pt.y.toFixed(1),
          r: '7.5',
          fill: 'rgba(255, 255, 255, 0.22)',
        })
      );
    }

    const dot = svgEl('circle', {
      cx: pt.x.toFixed(1),
      cy: pt.y.toFixed(1),
      r: idx === 0 ? '4' : '3.4',
      fill: '#FFFFFF',
    });
    svg.appendChild(dot);

    const hitArea = svgEl('rect', {
      x: (idx * colW).toFixed(1),
      y: '0',
      width: String(colW),
      height: String(height),
      fill: 'transparent',
      style: 'cursor: pointer;',
    });

    const showTip = () => {
      dot.setAttribute('r', '5.5');
      if (tooltip) {
        const timeText = idx === 0 ? 'Now' : formatLocalClock(pt.hour.time, true, true);
        const precip = Math.round(pt.hour.precipProb ?? 0);
        tooltip.textContent = `${timeText} · ${Math.round(pt.temp)}${unitLabel} · ${precip}% rain`;
        tooltip.hidden = false;
      }
    };

    const hideTip = () => {
      dot.setAttribute('r', idx === 0 ? '4' : '3.4');
      if (tooltip) tooltip.hidden = true;
    };

    hitArea.addEventListener('mouseenter', showTip);
    hitArea.addEventListener('mouseleave', hideTip);
    hitArea.addEventListener('click', showTip);
    svg.appendChild(hitArea);
  });
}

/**
 * Renders Samsung's minimal serene curved sunrise/sunset illustration.
 */
export function renderSunArc({ svg, sunriseIso, sunsetIso, nowIso, isDay }) {
  if (!svg) return;
  svg.textContent = '';

  const w = 220;
  const horizonY = 78;
  const startX = 24;
  const endX = 196;
  const ctrlX = w / 2;
  const peakY = -4; // Quadratic apex reaches ~(horizonY + peakY)/2 + ... cleanly around y=37

  const toMinutes = (iso) => {
    if (!iso || !iso.includes('T')) return null;
    const [hh, mm] = iso.split('T')[1].slice(0, 5).split(':').map(Number);
    return hh * 60 + mm;
  };

  const srMin = toMinutes(sunriseIso);
  const ssMin = toMinutes(sunsetIso);
  const nowMin = toMinutes(nowIso);

  let progress = isDay ? 0.5 : 0;
  if (srMin != null && ssMin != null && nowMin != null && ssMin > srMin) {
    progress = Math.max(0, Math.min(1, (nowMin - srMin) / (ssMin - srMin)));
  }

  // Horizon hairline
  svg.appendChild(
    svgEl('line', {
      x1: 10,
      y1: horizonY,
      x2: w - 10,
      y2: horizonY,
      stroke: 'rgba(255, 255, 255, 0.36)',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
    })
  );

  // Clean semicircular horizon arc (matching Samsung screenshot style)
  const arcD = `M ${startX} ${horizonY} Q ${ctrlX} ${peakY} ${endX} ${horizonY}`;
  svg.appendChild(
    svgEl('path', {
      d: arcD,
      fill: 'none',
      stroke: 'rgba(255, 255, 255, 0.34)',
      'stroke-width': '2',
      'stroke-linecap': 'round',
    })
  );

  if (isDay && progress > 0) {
    const t = progress;
    const qx = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * ctrlX + t * t * endX;
    const qy = (1 - t) * (1 - t) * horizonY + 2 * (1 - t) * t * peakY + t * t * horizonY;
    const c1x = (1 - t) * startX + t * ctrlX;
    const c1y = (1 - t) * horizonY + t * peakY;

    svg.appendChild(
      svgEl('path', {
        d: `M ${startX} ${horizonY} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${qx.toFixed(1)} ${qy.toFixed(1)}`,
        fill: 'none',
        stroke: '#FACC15',
        'stroke-width': '2.2',
        'stroke-linecap': 'round',
      })
    );

    svg.appendChild(
      svgEl('circle', {
        cx: qx.toFixed(1),
        cy: qy.toFixed(1),
        r: '8.5',
        fill: 'rgba(250, 204, 21, 0.25)',
      })
    );
    svg.appendChild(
      svgEl('circle', {
        cx: qx.toFixed(1),
        cy: qy.toFixed(1),
        r: '4.4',
        fill: '#FACC15',
      })
    );
  }
}
