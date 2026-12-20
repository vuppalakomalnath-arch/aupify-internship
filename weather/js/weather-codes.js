/**
 * Deterministic Open-Meteo WMO code & day/night mapper, Samsung One UI minimal
 * SVG weather icons, metric descriptors, and live insight generator.
 * Never uses randomness or hardcoded weather values.
 */

export const WEATHER_STATES = Object.freeze({
  CLEAR_DAY: 'clear-day',
  PARTLY_CLOUDY: 'partly-cloudy',
  CLOUDY: 'cloudy',
  RAIN: 'rain',
  THUNDERSTORM: 'thunderstorm',
  SNOW: 'snow',
  FOG: 'fog',
  CLEAR_NIGHT: 'clear-night',
  CLOUDY_NIGHT: 'cloudy-night',
});

const WMO_LABELS = Object.freeze({
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Light rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Freezing rain',
  67: 'Heavy freezing rain',
  71: 'Light snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Rain showers',
  81: 'Moderate showers',
  82: 'Heavy showers',
  85: 'Snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Storm with hail',
  99: 'Severe thunderstorm',
});

const SVG_NS = 'http://www.w3.org/2000/svg';

function makeSvgNode(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

/**
 * Creates a crisp Samsung One UI-style minimal weather SVG glyph strictly from
 * our deterministic visual state (`clear-day`, `partly-cloudy`, `cloudy`, `rain`,
 * `thunderstorm`, `snow`, `fog`, `clear-night`, `cloudy-night`).
 */
export function createWeatherIconSvg(visualState) {
  const svg = makeSvgNode('svg', {
    viewBox: '0 0 24 24',
    class: 'wx-glyph',
    'aria-hidden': 'true',
  });

  if (visualState === WEATHER_STATES.CLEAR_DAY) {
    svg.appendChild(makeSvgNode('circle', { cx: '12', cy: '12', r: '6.2', fill: '#FACC15' }));
    return svg;
  }

  if (visualState === WEATHER_STATES.CLEAR_NIGHT) {
    svg.appendChild(
      makeSvgNode('path', {
        d: 'M15.8 14.9A6.6 6.6 0 0 1 9.1 5.2a6.9 6.9 0 1 0 9.7 9.7 6.5 6.5 0 0 1-3 0Z',
        fill: '#DCE8FF',
      })
    );
    return svg;
  }

  if (visualState === WEATHER_STATES.PARTLY_CLOUDY) {
    svg.appendChild(makeSvgNode('circle', { cx: '10', cy: '9.5', r: '4.3', fill: '#FACC15' }));
    svg.appendChild(
      makeSvgNode('path', {
        d: 'M8.8 18.2h8.6a3.1 3.1 0 0 0 .3-6.2A4.4 4.4 0 0 0 9.1 11a3.6 3.6 0 0 0-.3 7.2Z',
        fill: '#FFFFFF',
      })
    );
    return svg;
  }

  if (visualState === WEATHER_STATES.CLOUDY_NIGHT) {
    svg.appendChild(
      makeSvgNode('path', {
        d: 'M15.2 6.4a3.9 3.9 0 0 0-3.1 1.5 4.4 4.4 0 0 1 5.4 3.4 3.9 3.9 0 0 0-2.3-4.9Z',
        fill: '#CBDDFB',
      })
    );
    svg.appendChild(
      makeSvgNode('path', {
        d: 'M7.2 18.2h8.8a3.1 3.1 0 0 0 .3-6.2A4.4 4.4 0 0 0 7.7 11a3.6 3.6 0 0 0-.5 7.2Z',
        fill: '#FFFFFF',
      })
    );
    return svg;
  }

  if (visualState === WEATHER_STATES.CLOUDY) {
    svg.appendChild(
      makeSvgNode('path', {
        d: 'M7 17.8h9.7a3.4 3.4 0 0 0 .4-6.8 4.8 4.8 0 0 0-9.3-1A3.9 3.9 0 0 0 7 17.8Z',
        fill: '#E8F0FE',
      })
    );
    return svg;
  }

  if (visualState === WEATHER_STATES.RAIN) {
    svg.appendChild(
      makeSvgNode('path', {
        d: 'M7 14.5h9.6a3.1 3.1 0 0 0 .4-6.2 4.4 4.4 0 0 0-8.6-.9 3.6 3.6 0 0 0-1.4 7.1Z',
        fill: '#FFFFFF',
      })
    );
    [8.5, 12.2, 15.8].forEach((x) => {
      svg.appendChild(
        makeSvgNode('line', {
          x1: x,
          y1: 16.5,
          x2: x - 1.1,
          y2: 20,
          stroke: '#60A5FA',
          'stroke-width': '1.8',
          'stroke-linecap': 'round',
        })
      );
    });
    return svg;
  }

  if (visualState === WEATHER_STATES.THUNDERSTORM) {
    svg.appendChild(
      makeSvgNode('path', {
        d: 'M7 14.2h9.6a3.1 3.1 0 0 0 .4-6.2 4.4 4.4 0 0 0-8.6-.9 3.6 3.6 0 0 0-1.4 7.1Z',
        fill: '#DCE6F7',
      })
    );
    svg.appendChild(
      makeSvgNode('path', {
        d: 'M12.6 13.8 10 17.6h2.3l-.9 3.4 3.7-4.4h-2.3l.8-2.8Z',
        fill: '#FACC15',
      })
    );
    return svg;
  }

  if (visualState === WEATHER_STATES.SNOW) {
    svg.appendChild(
      makeSvgNode('path', {
        d: 'M7 14.2h9.6a3.1 3.1 0 0 0 .4-6.2 4.4 4.4 0 0 0-8.6-.9 3.6 3.6 0 0 0-1.4 7.1Z',
        fill: '#FFFFFF',
      })
    );
    [
      [8.6, 17.8],
      [12.2, 19.2],
      [15.6, 17.6],
    ].forEach(([cx, cy]) => {
      svg.appendChild(makeSvgNode('circle', { cx, cy, r: '1.25', fill: '#BAE6FD' }));
    });
    return svg;
  }

  // FOG
  svg.appendChild(
    makeSvgNode('path', {
      d: 'M7.4 13.4h9.2a2.9 2.9 0 0 0 .3-5.8 4.1 4.1 0 0 0-8-.8 3.3 3.3 0 0 0-1.5 6.6Z',
      fill: '#DCE6F5',
    })
  );
  [16.2, 19].forEach((y, idx) => {
    svg.appendChild(
      makeSvgNode('line', {
        x1: idx === 0 ? '6' : '7.5',
        y1: y,
        x2: idx === 0 ? '18' : '16.5',
        y2: y,
        stroke: 'rgba(255, 255, 255, 0.72)',
        'stroke-width': '1.6',
        'stroke-linecap': 'round',
      })
    );
  });
  return svg;
}

/**
 * Determine daytime vs nighttime strictly from API indicators (`is_day` and
 * `daily.sunrise[0]` / `daily.sunset[0]` in the location's local clock).
 */
export function resolveIsDay(current, daily) {
  if (typeof current?.is_day === 'number') {
    return current.is_day === 1;
  }

  const nowIso = current?.time;
  const sunrise = daily?.sunrise?.[0];
  const sunset = daily?.sunset?.[0];
  if (nowIso && sunrise && sunset) {
    return nowIso >= sunrise && nowIso < sunset;
  }
  return true;
}

/**
 * Maps an Open-Meteo WMO weather code + isDay flag to one of the 9 exact
 * visual states, an appropriate Lucide icon name, and an editorial summary.
 */
export function mapWmoToVisualState(code, isDay) {
  const numericCode = Number(code);
  const label = WMO_LABELS[numericCode] || 'Atmospheric conditions';

  if (numericCode === 95 || numericCode === 96 || numericCode === 99) {
    return { state: WEATHER_STATES.THUNDERSTORM, label, icon: 'cloud-lightning' };
  }

  if (
    numericCode === 71 ||
    numericCode === 73 ||
    numericCode === 75 ||
    numericCode === 77 ||
    numericCode === 85 ||
    numericCode === 86
  ) {
    return { state: WEATHER_STATES.SNOW, label, icon: 'cloud-snow' };
  }

  if (
    (numericCode >= 51 && numericCode <= 57) ||
    (numericCode >= 61 && numericCode <= 67) ||
    (numericCode >= 80 && numericCode <= 82)
  ) {
    const icon = numericCode >= 63 || numericCode >= 81 ? 'cloud-rain' : 'cloud-drizzle';
    return { state: WEATHER_STATES.RAIN, label, icon };
  }

  if (numericCode === 45 || numericCode === 48) {
    return { state: WEATHER_STATES.FOG, label, icon: 'cloud-fog' };
  }

  if (numericCode === 3) {
    return isDay
      ? { state: WEATHER_STATES.CLOUDY, label, icon: 'cloudy' }
      : { state: WEATHER_STATES.CLOUDY_NIGHT, label, icon: 'cloud-moon' };
  }

  if (numericCode === 1 || numericCode === 2) {
    return isDay
      ? { state: WEATHER_STATES.PARTLY_CLOUDY, label, icon: 'cloud-sun' }
      : { state: WEATHER_STATES.CLOUDY_NIGHT, label, icon: 'cloud-moon' };
  }

  return isDay
    ? { state: WEATHER_STATES.CLEAR_DAY, label, icon: 'sun' }
    : { state: WEATHER_STATES.CLEAR_NIGHT, label, icon: 'moon' };
}

/**
 * Formats an ISO-8601 local timestamp (`YYYY-MM-DDTHH:MM`) returned by Open-Meteo
 * in crisp 12-hour clock (`6:32 am` style) without browser timezone shifting.
 */
export function formatLocalClock(isoString, withMinutes = true, lowercaseMeridiem = false) {
  if (!isoString || typeof isoString !== 'string' || !isoString.includes('T')) {
    return '--:--';
  }
  const timePart = isoString.split('T')[1].slice(0, 5);
  const [hStr, mStr] = timePart.split(':');
  const h = Number(hStr);
  const rawSuffix = h >= 12 ? 'PM' : 'AM';
  const suffix = lowercaseMeridiem ? rawSuffix.toLowerCase() : rawSuffix;
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return withMinutes ? `${hour12}:${mStr} ${suffix}` : `${hour12} ${suffix}`;
}

/**
 * Formats a 24-hour tick (`00:30` / `14:00`) cleanly for Samsung's horizontal hourly bar.
 */
export function formatHour24(isoString) {
  if (!isoString || typeof isoString !== 'string' || !isoString.includes('T')) {
    return '--:--';
  }
  return isoString.split('T')[1].slice(0, 5);
}

export function formatCompassDirection(degrees) {
  if (typeof degrees !== 'number' || Number.isNaN(degrees)) return 'Variable';
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const idx = Math.round((((degrees % 360) + 360) % 360) / 22.5) % 16;
  return `${dirs[idx]} (${Math.round(degrees)}°)`;
}

export function describeHumidity(pct) {
  if (typeof pct !== 'number') return 'Normal moisture';
  if (pct < 30) return 'Dry air mass';
  if (pct <= 60) return 'Comfortable range';
  if (pct <= 80) return 'Noticeably humid';
  return 'High moisture';
}

export function describeVisibility(meters) {
  if (typeof meters !== 'number' || Number.isNaN(meters)) {
    return { text: '--', note: 'Unavailable' };
  }
  const km = meters / 1000;
  const text = km >= 10 ? `${Math.round(km)} km` : `${km.toFixed(1)} km`;
  let note = 'Clear view';
  if (km < 1) note = 'Dense fog';
  else if (km < 4) note = 'Reduced haze';
  else if (km < 10) note = 'Moderate clarity';
  return { text, note };
}

export function describeUv(uv) {
  if (typeof uv !== 'number' || Number.isNaN(uv)) {
    return { text: '--', note: 'Unavailable' };
  }
  const rounded = uv < 1 && uv > 0 ? uv.toFixed(1) : String(Math.round(uv));
  if (uv <= 2) return { text: rounded, note: 'Low' };
  if (uv <= 5) return { text: rounded, note: 'Moderate' };
  if (uv <= 7) return { text: rounded, note: 'High' };
  if (uv <= 10) return { text: rounded, note: 'Very high' };
  return { text: rounded, note: 'Extreme' };
}

export function describePressure(hpa) {
  if (typeof hpa !== 'number' || Number.isNaN(hpa)) {
    return { text: '--', note: 'Unavailable' };
  }
  const val = Math.round(hpa);
  let note = 'Steady norm';
  if (val < 1005) note = 'Low pressure';
  else if (val > 1020) note = 'High pressure';
  return { text: `${val} hPa`, note };
}

export function describeAqi(aqiCurrent) {
  const usAqi = aqiCurrent?.us_aqi;
  const pm25 = aqiCurrent?.pm2_5;
  if (typeof usAqi !== 'number' || Number.isNaN(usAqi)) {
    return { text: '--', note: 'Standby' };
  }
  const pmNote = typeof pm25 === 'number' ? ` · PM2.5 ${pm25.toFixed(1)}` : '';
  if (usAqi <= 50) return { text: `${Math.round(usAqi)} US`, note: `Good${pmNote}` };
  if (usAqi <= 100) return { text: `${Math.round(usAqi)} US`, note: `Moderate${pmNote}` };
  if (usAqi <= 150) return { text: `${Math.round(usAqi)} US`, note: `Sensitive${pmNote}` };
  if (usAqi <= 200) return { text: `${Math.round(usAqi)} US`, note: `Unhealthy${pmNote}` };
  return { text: `${Math.round(usAqi)} US`, note: `Very unhealthy${pmNote}` };
}

/**
 * Generates concise, factual insights derived strictly from live API readings.
 */
export function buildWeatherInsights({ current, hourlySlice, daily, visual, formatSpeed }) {
  const insights = [];

  if (visual.state === WEATHER_STATES.THUNDERSTORM) {
    insights.push('Convective storm activity nearby');
  } else if (visual.state === WEATHER_STATES.RAIN) {
    insights.push('Rain expected overhead');
  } else if (visual.state === WEATHER_STATES.SNOW) {
    insights.push('Sub-freezing snowfall');
  } else if (visual.state === WEATHER_STATES.FOG) {
    insights.push('Reduced surface visibility');
  } else if (visual.state === WEATHER_STATES.CLEAR_NIGHT) {
    insights.push('Clear night sky');
  }

  const maxPrecipNext12 = hourlySlice
    .slice(0, 12)
    .reduce((max, h) => Math.max(max, h.precipProb ?? 0), 0);
  if (maxPrecipNext12 >= 50) {
    insights.push(`${Math.round(maxPrecipNext12)}% peak rain chance next 12h`);
  } else if (maxPrecipNext12 <= 15 && visual.state !== WEATHER_STATES.RAIN) {
    insights.push('Low rain risk next 12h');
  }

  if (typeof current?.wind_gusts_10m === 'number' && current.wind_gusts_10m >= 30) {
    insights.push(`Gusts up to ${formatSpeed(current.wind_gusts_10m)}`);
  }

  const maxUvToday = daily?.uv_index_max?.[0];
  if (typeof maxUvToday === 'number' && maxUvToday >= 7 && current?.is_day === 1) {
    insights.push(`Peak UV ${Math.round(maxUvToday)} today`);
  }

  return insights.slice(0, 3);
}
