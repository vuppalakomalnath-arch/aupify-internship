import { fetchCompleteWeather, reverseGeocode, searchCities } from './api.js';
import { renderHourlySvgChart, renderSunArc } from './charts.js';
import { createHeroSceneController } from './hero-scenes.js';
import {
  buildWeatherInsights,
  createWeatherIconSvg,
  describeAqi,
  describeHumidity,
  describePressure,
  describeUv,
  describeVisibility,
  formatCompassDirection,
  formatHour24,
  formatLocalClock,
  mapWmoToVisualState,
  resolveIsDay,
} from './weather-codes.js';

const DEFAULT_CITY = {
  name: 'Hyderabad',
  region: 'Telangana, India',
  latitude: 17.385,
  longitude: 78.4867,
};

const appState = {
  unit: 'C',
  location: { ...DEFAULT_CITY },
  forecast: null,
  airQuality: null,
  searchMatches: [],
  activeResultIdx: -1,
};

let activeWeatherAbort = null;
let activeSearchAbort = null;
let searchDebounceId = null;

const heroScene = createHeroSceneController();

const dom = {
  searchForm: document.getElementById('city-search-form'),
  searchInput: document.getElementById('city-search-input'),
  searchResults: document.getElementById('search-results'),
  locateBtn: document.getElementById('locate-btn'),
  unitToggle: document.getElementById('unit-toggle'),
  statusBanner: document.getElementById('status-banner'),
  statusMessage: document.getElementById('status-message'),
  retryBtn: document.getElementById('retry-btn'),
  heroGrid: document.getElementById('hero-grid'),
  statePill: document.getElementById('weather-state-pill'),
  dayNightLabel: document.getElementById('day-night-label'),
  localTime: document.getElementById('local-time'),
  locationName: document.getElementById('location-name'),
  locationRegion: document.getElementById('location-region'),
  currentTemp: document.getElementById('current-temp'),
  conditionIcon: document.getElementById('condition-icon'),
  conditionText: document.getElementById('condition-text'),
  highLowText: document.getElementById('high-low-text'),
  feelsLikeTemp: document.getElementById('feels-like-temp'),
  insightsList: document.getElementById('insights-list'),
  metricHumidity: document.getElementById('metric-humidity'),
  metricHumidityNote: document.getElementById('metric-humidity-note'),
  metricWind: document.getElementById('metric-wind'),
  metricWindNote: document.getElementById('metric-wind-note'),
  metricVisibility: document.getElementById('metric-visibility'),
  metricVisibilityNote: document.getElementById('metric-visibility-note'),
  metricUv: document.getElementById('metric-uv'),
  metricUvNote: document.getElementById('metric-uv-note'),
  metricPressure: document.getElementById('metric-pressure'),
  metricPressureNote: document.getElementById('metric-pressure-note'),
  metricAqi: document.getElementById('metric-aqi'),
  metricAqiNote: document.getElementById('metric-aqi-note'),
  hourlySummary: document.getElementById('hourly-summary'),
  hourlyScrollContainer: document.getElementById('hourly-scroll-container'),
  hourlyTimelineTrack: document.getElementById('hourly-timeline-track'),
  hourlyPrevBtn: document.getElementById('hourly-prev'),
  hourlyNextBtn: document.getElementById('hourly-next'),
  hourlySvg: document.getElementById('hourly-svg-chart'),
  chartTooltip: document.getElementById('chart-tooltip'),
  hourlyStrip: document.getElementById('hourly-strip'),
  dailyList: document.getElementById('daily-list'),
  sunPromptLabel: document.getElementById('sun-prompt-label'),
  sunHeadline: document.getElementById('sun-headline'),
  sunSubnote: document.getElementById('sun-subnote'),
  sunArcSvg: document.getElementById('sun-arc-svg'),
  sunriseTime: document.getElementById('sunrise-time'),
  sunsetTime: document.getElementById('sunset-time'),
  cloudCoverVal: document.getElementById('cloud-cover-value'),
  precipVal: document.getElementById('precipitation-value'),
  lastUpdated: document.getElementById('last-updated'),
};

function convertTemp(celsius) {
  if (typeof celsius !== 'number' || Number.isNaN(celsius)) return 0;
  return appState.unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
}

function formatTemp(celsius, withUnit = false) {
  if (typeof celsius !== 'number' || Number.isNaN(celsius)) return '--°';
  const val = Math.round(convertTemp(celsius));
  return withUnit ? `${val}°${appState.unit}` : `${val}°`;
}

function formatSpeed(kmh) {
  if (typeof kmh !== 'number' || Number.isNaN(kmh)) return '--';
  if (appState.unit === 'F') {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

function refreshLucideIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function showStatus(message, { isError = false, showRetry = false } = {}) {
  if (!dom.statusBanner || !dom.statusMessage) return;
  dom.statusMessage.textContent = message;
  dom.statusBanner.classList.toggle('is-error', isError);
  if (dom.retryBtn) dom.retryBtn.hidden = !showRetry;
  dom.statusBanner.hidden = false;
}

function hideStatus() {
  if (!dom.statusBanner) return;
  dom.statusBanner.hidden = true;
  dom.statusBanner.classList.remove('is-error');
}

function findCurrentHourIndex(forecast) {
  const currentIso = forecast?.current?.time;
  const times = forecast?.hourly?.time;
  if (!currentIso || !Array.isArray(times) || times.length === 0) return 0;

  const prefix = currentIso.slice(0, 13);
  const idx = times.findIndex((t) => typeof t === 'string' && t.startsWith(prefix));
  return idx >= 0 ? idx : 0;
}

function formatDayAndDate(dateStr, index) {
  if (!dateStr) return { day: '--', date: '' };
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = index === 0
    ? 'Today'
    : new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(dt);
  const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(dt);
  return { day, date };
}

/**
 * Finds the most representative nighttime WMO code for a given forecast date
 * from Open-Meteo's real hourly array (`is_day === 0`, preferring evening hours).
 */
function resolveDayNightCodes(hourly, dateStr, fallbackCode) {
  const dayCode = fallbackCode;
  let nightCode = fallbackCode;

  if (!Array.isArray(hourly?.time)) {
    return { dayCode, nightCode };
  }

  for (let i = 0; i < hourly.time.length; i += 1) {
    const t = hourly.time[i];
    if (typeof t !== 'string' || !t.startsWith(dateStr)) continue;
    const hr = Number(t.slice(11, 13));
    if (hr >= 20 && hr <= 23) {
      nightCode = hourly.weather_code?.[i] ?? nightCode;
      break;
    }
    if (hourly.is_day?.[i] === 0 && hr >= 18) {
      nightCode = hourly.weather_code?.[i] ?? nightCode;
    }
  }

  return { dayCode, nightCode };
}

function buildSunCopy({ sr, ss, nowIso, isDay }) {
  const srFormatted = sr ? formatLocalClock(sr, true, true) : '--:--';
  const ssFormatted = ss ? formatLocalClock(ss, true, true) : '--:--';

  const toMinutes = (iso) => {
    if (!iso || !iso.includes('T')) return null;
    const [hh, mm] = iso.split('T')[1].slice(0, 5).split(':').map(Number);
    return hh * 60 + mm;
  };

  const srMin = toMinutes(sr);
  const ssMin = toMinutes(ss);
  const daylightNote = srMin != null && ssMin != null && ssMin > srMin
    ? `${Math.floor((ssMin - srMin) / 60)}h ${(ssMin - srMin) % 60}m daylight · Sunset ${ssFormatted}`
    : `Sunset ${ssFormatted}`;

  if (isDay) {
    return {
      kicker: 'Daylight window',
      headline: `Sunset will be at ${ssFormatted}`,
      subnote: `Sunrise ${srFormatted} · ${Math.max(0, Math.floor((ssMin - srMin) / 60))}h ${(ssMin - srMin) % 60}m total daylight`,
    };
  }

  const nowMin = toMinutes(nowIso);
  const beforeSunrise = nowMin != null && srMin != null && nowMin < srMin;
  return {
    kicker: beforeSunrise ? "Don't miss the sunrise" : 'Next solar cycle',
    headline: `Sunrise will be at ${srFormatted}`,
    subnote: daylightNote,
  };
}

function createPrecipDropIcon() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('class', 'hour-precip-icon');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M8 2.2C5.2 2.2 2.9 4.3 2.5 7h5v4.3a1.2 1.2 0 1 1-2.4 0 .6.6 0 0 0-1.2 0 2.4 2.4 0 0 0 4.8 0V7h4.8c-.4-2.7-2.7-4.8-5.5-4.8Z');
  path.setAttribute('fill', 'currentColor');
  svg.appendChild(path);
  return svg;
}

function renderDashboard() {
  const { forecast, airQuality, location } = appState;
  if (!forecast?.current || !forecast?.hourly || !forecast?.daily) return;

  const { current, hourly, daily } = forecast;
  const isDay = resolveIsDay(current, daily);
  const visual = mapWmoToVisualState(current.weather_code, isDay);

  // Apply dynamic weather-responsive hero backdrop strictly from live API readings
  heroScene.setWeatherState(visual.state);

  if (dom.statePill && dom.dayNightLabel) {
    const existingGlyph = dom.statePill.querySelector('svg, i');
    if (existingGlyph) {
      const freshIcon = document.createElement('i');
      freshIcon.setAttribute('data-lucide', isDay ? 'sun' : 'moon');
      freshIcon.setAttribute('aria-hidden', 'true');
      existingGlyph.replaceWith(freshIcon);
    }
    dom.dayNightLabel.textContent = isDay ? 'Daytime · Live' : 'Nighttime · Live';
  }

  const tzAbbr = forecast.timezone_abbreviation ? ` ${forecast.timezone_abbreviation}` : '';
  if (dom.localTime) {
    dom.localTime.textContent = `Local ${formatLocalClock(current.time, true, true)}${tzAbbr}`;
  }

  if (dom.locationName) dom.locationName.textContent = location.name;
  if (dom.locationRegion) dom.locationRegion.textContent = location.region;

  if (dom.currentTemp) dom.currentTemp.textContent = formatTemp(current.temperature_2m);
  if (dom.conditionIcon) {
    dom.conditionIcon.textContent = '';
    dom.conditionIcon.appendChild(createWeatherIconSvg(visual.state));
  }
  if (dom.conditionText) dom.conditionText.textContent = visual.label;

  const todayMax = daily.temperature_2m_max?.[0];
  const todayMin = daily.temperature_2m_min?.[0];
  if (dom.highLowText) {
    dom.highLowText.textContent = `↑ ${formatTemp(todayMax)} / ↓ ${formatTemp(todayMin)}`;
  }
  if (dom.feelsLikeTemp) {
    dom.feelsLikeTemp.textContent = formatTemp(current.apparent_temperature);
  }

  // Extract aligned 24-hour slice
  const startIdx = findCurrentHourIndex(forecast);
  const hourlySlice = [];
  for (let i = startIdx; i < Math.min(startIdx + 24, hourly.time.length); i += 1) {
    hourlySlice.push({
      time: hourly.time[i],
      tempC: hourly.temperature_2m[i],
      precipProb: hourly.precipitation_probability?.[i] ?? 0,
      weatherCode: hourly.weather_code?.[i] ?? current.weather_code,
      isDay: hourly.is_day?.[i] ?? (isDay ? 1 : 0),
    });
  }

  // Render subtle insights below feels-like
  if (dom.insightsList) {
    dom.insightsList.textContent = '';
    const insights = buildWeatherInsights({
      current,
      hourlySlice,
      daily,
      visual,
      formatSpeed,
    });
    insights.forEach((text) => {
      const li = document.createElement('li');
      li.className = 'insight-tag';
      li.textContent = text;
      dom.insightsList.appendChild(li);
    });
  }

  // Concise Samsung hourly panel summary
  if (dom.hourlySummary) {
    const lowText = formatTemp(todayMin, true);
    const maxPrecip = hourlySlice.reduce((m, h) => Math.max(m, h.precipProb ?? 0), 0);
    const rainNote = maxPrecip >= 30 ? ` Peak rain probability ${Math.round(maxPrecip)}%.` : '';
    dom.hourlySummary.textContent = `${visual.label}. Low ${lowText}.${rainNote}`;
  }

  // Sync CSS variable hour count so SVG & horizontal columns align cleanly
  if (dom.hourlyTimelineTrack) {
    dom.hourlyTimelineTrack.style.setProperty('--hour-count', String(hourlySlice.length));
  }

  if (dom.hourlyStrip) {
    dom.hourlyStrip.textContent = '';
    hourlySlice.forEach((h, idx) => {
      const hVisual = mapWmoToVisualState(h.weatherCode, h.isDay === 1);
      const col = document.createElement('div');
      col.className = idx === 0 ? 'hour-col is-now' : 'hour-col';

      const tEl = document.createElement('span');
      tEl.className = 'hour-time';
      tEl.textContent = idx === 0 ? 'Now' : formatHour24(h.time);

      const iconWrap = document.createElement('span');
      iconWrap.className = 'hour-icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.appendChild(createWeatherIconSvg(hVisual.state));

      const precipEl = document.createElement('span');
      precipEl.className = 'hour-precip';
      precipEl.appendChild(createPrecipDropIcon());
      const pctText = document.createElement('span');
      pctText.textContent = `${Math.round(h.precipProb)}%`;
      precipEl.appendChild(pctText);

      col.append(tEl, iconWrap, precipEl);
      dom.hourlyStrip.appendChild(col);
    });
  }

  renderHourlySvgChart({
    svg: dom.hourlySvg,
    tooltip: dom.chartTooltip,
    hours: hourlySlice,
    convertTemp,
    unitLabel: `°${appState.unit}`,
  });

  // 7-Day Samsung Outlook (Day+Date | Precip % | Daytime Icon + Nighttime Icon | Max Min)
  if (dom.dailyList && Array.isArray(daily.time)) {
    dom.dailyList.textContent = '';
    const mins = daily.temperature_2m_min || [];
    const maxs = daily.temperature_2m_max || [];

    daily.time.forEach((dateStr, idx) => {
      const fallbackCode = daily.weather_code?.[idx] ?? 0;
      const { dayCode, nightCode } = resolveDayNightCodes(hourly, dateStr, fallbackCode);
      const dayVisual = mapWmoToVisualState(dayCode, true);
      const nightVisual = mapWmoToVisualState(nightCode, false);
      const pop = daily.precipitation_probability_max?.[idx] ?? 0;
      const { day, date } = formatDayAndDate(dateStr, idx);

      const li = document.createElement('li');
      li.className = 'daily-row';

      const dayGroup = document.createElement('div');
      dayGroup.className = 'daily-day-group';
      const dayEl = document.createElement('span');
      dayEl.className = 'daily-day';
      dayEl.textContent = day;
      const dateEl = document.createElement('span');
      dateEl.className = 'daily-date';
      dateEl.textContent = date;
      dayGroup.append(dayEl, dateEl);

      const popEl = document.createElement('span');
      popEl.className = 'daily-pop';
      popEl.appendChild(createPrecipDropIcon());
      const popTxt = document.createElement('span');
      popTxt.textContent = `${Math.round(pop)}%`;
      popEl.appendChild(popTxt);

      const iconsPair = document.createElement('div');
      iconsPair.className = 'daily-icons-pair';
      iconsPair.setAttribute('aria-label', `${dayVisual.label} day, ${nightVisual.label} night`);

      const daySlot = document.createElement('span');
      daySlot.className = 'daily-icon-slot';
      daySlot.title = `Day: ${dayVisual.label}`;
      daySlot.appendChild(createWeatherIconSvg(dayVisual.state));

      const nightSlot = document.createElement('span');
      nightSlot.className = 'daily-icon-slot';
      nightSlot.title = `Night: ${nightVisual.label}`;
      nightSlot.appendChild(createWeatherIconSvg(nightVisual.state));

      iconsPair.append(daySlot, nightSlot);

      const tempsEl = document.createElement('div');
      tempsEl.className = 'daily-temps';
      const maxEl = document.createElement('span');
      maxEl.className = 'daily-max';
      maxEl.textContent = formatTemp(maxs[idx]);
      const minEl = document.createElement('span');
      minEl.className = 'daily-min';
      minEl.textContent = formatTemp(mins[idx]);
      tempsEl.append(maxEl, minEl);

      li.append(dayGroup, popEl, iconsPair, tempsEl);
      dom.dailyList.appendChild(li);
    });
  }

  // Dedicated Sunrise / Sunset Panel
  const sr = daily.sunrise?.[0];
  const ss = daily.sunset?.[0];
  const sunCopy = buildSunCopy({ sr, ss, nowIso: current.time, isDay });
  if (dom.sunPromptLabel) dom.sunPromptLabel.textContent = sunCopy.kicker;
  if (dom.sunHeadline) dom.sunHeadline.textContent = sunCopy.headline;
  if (dom.sunSubnote) dom.sunSubnote.textContent = sunCopy.subnote;

  renderSunArc({
    svg: dom.sunArcSvg,
    sunriseIso: sr,
    sunsetIso: ss,
    nowIso: current.time,
    isDay,
  });

  if (dom.sunriseTime) dom.sunriseTime.textContent = sr ? formatLocalClock(sr, true, true) : '--:--';
  if (dom.sunsetTime) dom.sunsetTime.textContent = ss ? formatLocalClock(ss, true, true) : '--:--';

  // Atmospheric Details Tiles (Preserving all real-time metrics)
  const hum = current.relative_humidity_2m;
  if (dom.metricHumidity) dom.metricHumidity.textContent = typeof hum === 'number' ? `${Math.round(hum)}%` : '--%';
  if (dom.metricHumidityNote) dom.metricHumidityNote.textContent = describeHumidity(hum);

  if (dom.metricWind) dom.metricWind.textContent = formatSpeed(current.wind_speed_10m);
  if (dom.metricWindNote) {
    const dir = formatCompassDirection(current.wind_direction_10m);
    const gust = typeof current.wind_gusts_10m === 'number' ? ` · Gusts ${formatSpeed(current.wind_gusts_10m)}` : '';
    dom.metricWindNote.textContent = `${dir}${gust}`;
  }

  const visMeters = hourly.visibility?.[startIdx];
  const visInfo = describeVisibility(visMeters);
  if (dom.metricVisibility) dom.metricVisibility.textContent = visInfo.text;
  if (dom.metricVisibilityNote) dom.metricVisibilityNote.textContent = visInfo.note;

  const uvVal = hourly.uv_index?.[startIdx];
  const uvInfo = describeUv(uvVal);
  if (dom.metricUv) dom.metricUv.textContent = uvInfo.text;
  if (dom.metricUvNote) dom.metricUvNote.textContent = uvInfo.note;

  const pressureInfo = describePressure(current.pressure_msl ?? current.surface_pressure);
  if (dom.metricPressure) dom.metricPressure.textContent = pressureInfo.text;
  if (dom.metricPressureNote) dom.metricPressureNote.textContent = pressureInfo.note;

  const aqiInfo = describeAqi(airQuality?.current);
  if (dom.metricAqi) dom.metricAqi.textContent = aqiInfo.text;
  if (dom.metricAqiNote) dom.metricAqiNote.textContent = aqiInfo.note;

  if (dom.cloudCoverVal) {
    dom.cloudCoverVal.textContent =
      typeof current.cloud_cover === 'number' ? `${Math.round(current.cloud_cover)}%` : '--%';
  }
  if (dom.precipVal) {
    const rainAmt = typeof current.precipitation === 'number' ? current.precipitation : 0;
    dom.precipVal.textContent = `${rainAmt.toFixed(1)} mm`;
  }

  if (dom.lastUpdated) {
    const fetchedAt = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date());
    dom.lastUpdated.textContent = `Updated ${fetchedAt} · ${location.latitude.toFixed(2)}°, ${location.longitude.toFixed(2)}°`;
  }

  refreshLucideIcons();
}

async function loadWeatherForLocation(locationInfo, { preserveBanner = false } = {}) {
  if (activeWeatherAbort) activeWeatherAbort.abort();
  activeWeatherAbort = new AbortController();

  appState.location = { ...locationInfo };
  if (dom.heroGrid) dom.heroGrid.setAttribute('aria-busy', 'true');
  if (!preserveBanner) hideStatus();

  if (dom.locationName) dom.locationName.textContent = locationInfo.name;
  if (dom.locationRegion) dom.locationRegion.textContent = 'Updating live meteorological telemetry...';

  try {
    const { forecast, airQuality } = await fetchCompleteWeather(
      locationInfo.latitude,
      locationInfo.longitude,
      activeWeatherAbort.signal
    );

    appState.forecast = forecast;
    appState.airQuality = airQuality;
    if (!preserveBanner) hideStatus();
    renderDashboard();
  } catch (err) {
    if (err?.name === 'AbortError') return;
    showStatus(
      `Unable to reach live weather telemetry (${err.message || 'network error'}). Check your connection and retry.`,
      { isError: true, showRetry: true }
    );
  } finally {
    if (dom.heroGrid) dom.heroGrid.setAttribute('aria-busy', 'false');
  }
}

function closeSearchResults() {
  if (!dom.searchResults || !dom.searchInput) return;
  dom.searchResults.hidden = true;
  dom.searchResults.textContent = '';
  dom.searchInput.setAttribute('aria-expanded', 'false');
  appState.activeResultIdx = -1;
}

function selectSearchResult(city) {
  const regionParts = [city.admin1, city.country].filter(Boolean);
  const info = {
    name: city.name,
    region: regionParts.join(', ') || `${city.latitude.toFixed(2)}°, ${city.longitude.toFixed(2)}°`,
    latitude: city.latitude,
    longitude: city.longitude,
  };
  if (dom.searchInput) dom.searchInput.value = `${city.name}${city.country ? `, ${city.country}` : ''}`;
  closeSearchResults();
  loadWeatherForLocation(info);
}

function renderSearchResults(matches, query) {
  if (!dom.searchResults || !dom.searchInput) return;
  dom.searchResults.textContent = '';
  appState.searchMatches = matches;
  appState.activeResultIdx = -1;

  if (matches.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'search-empty';
    empty.textContent = `No locations matched "${query}". Check spelling or try a nearby city.`;
    dom.searchResults.appendChild(empty);
    dom.searchResults.hidden = false;
    dom.searchInput.setAttribute('aria-expanded', 'true');
    return;
  }

  matches.forEach((city) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'search-result-btn';
    btn.setAttribute('role', 'option');

    const nameSpan = document.createElement('span');
    nameSpan.className = 'search-result-name';
    nameSpan.textContent = city.name;

    const metaSpan = document.createElement('span');
    metaSpan.className = 'search-result-meta';
    metaSpan.textContent = [city.admin1, city.country].filter(Boolean).join(', ');

    btn.append(nameSpan, metaSpan);
    btn.addEventListener('click', () => selectSearchResult(city));
    dom.searchResults.appendChild(btn);
  });

  dom.searchResults.hidden = false;
  dom.searchInput.setAttribute('aria-expanded', 'true');
}

async function performCityLookup(query, { selectFirst = false } = {}) {
  const cleaned = query.trim();
  if (cleaned.length < 2) {
    if (selectFirst) {
      renderSearchResults([], cleaned || 'empty query');
    } else {
      closeSearchResults();
    }
    return;
  }

  if (activeSearchAbort) activeSearchAbort.abort();
  activeSearchAbort = new AbortController();

  try {
    const matches = await searchCities(cleaned, activeSearchAbort.signal);
    if (selectFirst && matches.length > 0) {
      selectSearchResult(matches[0]);
      return;
    }
    renderSearchResults(matches, cleaned);
  } catch (err) {
    if (err?.name === 'AbortError') return;
    renderSearchResults([], cleaned);
  }
}

function requestCurrentLocation({ silentOnDeny = false } = {}) {
  if (!navigator.geolocation) {
    if (!silentOnDeny) {
      showStatus('Browser geolocation is unavailable in this environment. Search any city above.', {
        isError: false,
      });
    }
    return;
  }

  if (!silentOnDeny) {
    showStatus('Requesting precise browser coordinates...');
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      const geo = await reverseGeocode(latitude, longitude);
      await loadWeatherForLocation({
        name: geo.name,
        region: geo.region,
        latitude,
        longitude,
      });
    },
    (geoError) => {
      if (silentOnDeny) return;
      let msg = 'Unable to determine browser location.';
      if (geoError.code === 1) {
        msg = 'Location access was denied. Grant permission or search for your city above.';
      } else if (geoError.code === 2) {
        msg = 'Position telemetry unavailable right now. Showing last selected city.';
      } else if (geoError.code === 3) {
        msg = 'Location lookup timed out. You can retry or search any city directly.';
      }
      showStatus(msg, { isError: geoError.code === 1 });
    },
    { enableHighAccuracy: false, timeout: 9000, maximumAge: 300000 }
  );
}

function bindEvents() {
  if (dom.searchInput) {
    dom.searchInput.addEventListener('input', () => {
      clearTimeout(searchDebounceId);
      const val = dom.searchInput.value;
      if (val.trim().length < 2) {
        closeSearchResults();
        return;
      }
      searchDebounceId = setTimeout(() => {
        performCityLookup(val);
      }, 260);
    });

    dom.searchInput.addEventListener('keydown', (evt) => {
      const buttons = dom.searchResults?.querySelectorAll('.search-result-btn');
      if (!buttons || buttons.length === 0 || dom.searchResults.hidden) return;

      if (evt.key === 'ArrowDown') {
        evt.preventDefault();
        appState.activeResultIdx = (appState.activeResultIdx + 1) % buttons.length;
      } else if (evt.key === 'ArrowUp') {
        evt.preventDefault();
        appState.activeResultIdx = (appState.activeResultIdx - 1 + buttons.length) % buttons.length;
      } else if (evt.key === 'Escape') {
        closeSearchResults();
        return;
      } else if (evt.key === 'Enter' && appState.activeResultIdx >= 0) {
        evt.preventDefault();
        const chosen = appState.searchMatches[appState.activeResultIdx];
        if (chosen) selectSearchResult(chosen);
        return;
      } else {
        return;
      }

      buttons.forEach((btn, idx) => {
        btn.classList.toggle('is-focused', idx === appState.activeResultIdx);
      });
    });
  }

  if (dom.searchForm) {
    dom.searchForm.addEventListener('submit', (evt) => {
      evt.preventDefault();
      clearTimeout(searchDebounceId);
      performCityLookup(dom.searchInput?.value || '', { selectFirst: true });
    });
  }

  document.addEventListener('click', (evt) => {
    if (!dom.searchForm?.contains(evt.target)) {
      closeSearchResults();
    }
  });

  if (dom.locateBtn) {
    dom.locateBtn.addEventListener('click', () => requestCurrentLocation({ silentOnDeny: false }));
  }

  if (dom.unitToggle) {
    dom.unitToggle.addEventListener('click', () => {
      appState.unit = appState.unit === 'C' ? 'F' : 'C';
      const isF = appState.unit === 'F';
      dom.unitToggle.setAttribute('aria-pressed', String(isF));
      dom.unitToggle.querySelectorAll('.unit-option').forEach((span) => {
        span.classList.toggle('is-active', span.getAttribute('data-unit') === appState.unit);
      });
      renderDashboard();
    });
  }

  if (dom.retryBtn) {
    dom.retryBtn.addEventListener('click', () => {
      loadWeatherForLocation(appState.location);
    });
  }

  // Clearly visible horizontal hourly forecast navigation
  if (dom.hourlyPrevBtn && dom.hourlyScrollContainer) {
    dom.hourlyPrevBtn.addEventListener('click', () => {
      dom.hourlyScrollContainer.scrollBy({ left: -340, behavior: 'smooth' });
    });
  }

  if (dom.hourlyNextBtn && dom.hourlyScrollContainer) {
    dom.hourlyNextBtn.addEventListener('click', () => {
      dom.hourlyScrollContainer.scrollBy({ left: 340, behavior: 'smooth' });
    });
  }
}

async function init() {
  refreshLucideIcons();
  bindEvents();

  await loadWeatherForLocation(DEFAULT_CITY);

  if (navigator.permissions && navigator.permissions.query) {
    try {
      const perm = await navigator.permissions.query({ name: 'geolocation' });
      if (perm.state === 'granted') {
        requestCurrentLocation({ silentOnDeny: true });
      }
    } catch {
      // Permissions API unsupported; Use Location button remains interactive
    }
  }
}

init();
