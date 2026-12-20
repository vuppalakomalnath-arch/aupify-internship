/**
 * Live weather, geocoding, air-quality, and reverse-geocoding client
 * powered exclusively by free, unauthenticated Open-Meteo & BigDataCloud endpoints.
 */

const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast';
const GEOCODE_BASE = 'https://geocoding-api.open-meteo.com/v1/search';
const AQI_BASE = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const REVERSE_GEO_BASE = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

const DEFAULT_TIMEOUT_MS = 12000;

async function fetchJson(url, { signal, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs);

  const forwardAbort = () => controller.abort(signal.reason);
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException('Aborted', 'AbortError');
    }
    signal.addEventListener('abort', forwardAbort, { once: true });
  }

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from weather service`);
    }
    return await response.json();
  } finally {
    clearTimeout(timeoutId);
    if (signal) signal.removeEventListener('abort', forwardAbort);
  }
}

/**
 * Search worldwide cities via Open-Meteo Geocoding API.
 * @param {string} query
 * @param {AbortSignal} [signal]
 * @returns {Promise<Array<{name:string, admin1?:string, country?:string, country_code?:string, latitude:number, longitude:number}>>}
 */
export async function searchCities(query, signal) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: '6',
    language: 'en',
    format: 'json',
  });

  const data = await fetchJson(`${GEOCODE_BASE}?${params.toString()}`, { signal });
  return Array.isArray(data?.results) ? data.results : [];
}

/**
 * Reverse geocode browser coordinates into a human-readable city/region label.
 */
export async function reverseGeocode(latitude, longitude, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    localityLanguage: 'en',
  });

  try {
    const data = await fetchJson(`${REVERSE_GEO_BASE}?${params.toString()}`, {
      signal,
      timeoutMs: 7000,
    });
    const name = data?.city || data?.locality || data?.principalSubdivision || 'Current Location';
    const regionParts = [data?.principalSubdivision, data?.countryName].filter(Boolean);
    return {
      name,
      region: regionParts.filter((p) => p !== name).join(', ') || 'GPS Coordinates',
    };
  } catch {
    return {
      name: 'Current Location',
      region: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    };
  }
}

/**
 * Fetches complete real-time current, 7-day daily, 48-hour hourly, and AQI readings.
 */
export async function fetchCompleteWeather(latitude, longitude, signal) {
  const forecastParams = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'rain',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'visibility',
      'wind_speed_10m',
      'uv_index',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const aqiParams = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'european_aqi,us_aqi,pm2_5,pm10',
    timezone: 'auto',
  });

  const forecastPromise = fetchJson(`${FORECAST_BASE}?${forecastParams.toString()}`, { signal });
  const aqiPromise = fetchJson(`${AQI_BASE}?${aqiParams.toString()}`, { signal, timeoutMs: 8000 }).catch(() => null);

  const [forecast, airQuality] = await Promise.all([forecastPromise, aqiPromise]);

  if (!forecast?.current || !forecast?.hourly || !forecast?.daily) {
    throw new Error('Incomplete weather payload returned by Open-Meteo.');
  }

  return { forecast, airQuality };
}
