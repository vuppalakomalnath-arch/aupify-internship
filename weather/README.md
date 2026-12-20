# Atmosphere — Responsive Live Weather Application

A Samsung Weather / One UI-inspired desktop and responsive live weather application built with semantic HTML5, CSS3, Vanilla JavaScript modules, interactive inline SVGs, and live telemetry from **Open-Meteo** & **BigDataCloud** (no API keys required).

## Key Features

- **Visual Language**: Deep midnight navy canvas (`#061D52` / `#08275F`), translucent rounded panels (`border-radius: 26px`), lightweight display temperatures (`Plus Jakarta Sans`), and subtle background blending.
- **Weather-Responsive Hero (`js/hero-scenes.js`)**: Automatically transitions between 9 atmospheric sky scenes mapped deterministically from live Open-Meteo WMO codes and day/night state (`clear-day`, `partly-cloudy`, `cloudy`, `rain`, `thunderstorm`, `snow`, `fog`, `clear-night`, `cloudy-night`).
- **Unified Hourly Timeline (`js/charts.js`)**: 24-hour horizontal forecast with continuous thin SVG spline temperature graph, markers, degree labels, and smooth scroll controls.
- **Sunrise & Sunset Panel**: Contextual solar readout, daylight duration, and curved horizon arc illustration.
- **7-Day Vertical Forecast**: Day/date rows with precipitation probabilities, daytime & nighttime icons, and aligned high/low temperatures.
- **Controls & Telemetry**: City search autocomplete, browser geolocation lookup, `°C`/`°F` toggle, Humidity, Wind (direction & gusts), UV Index, Visibility, Sea-level Pressure, US AQI & PM2.5, Cloud Cover, and Rain tiles.

## File Structure

- `index.html` — Semantic application layout
- `css/style.css` — Midnight navy One UI-inspired styling & responsive breakpoints
- `js/api.js` — Open-Meteo & BigDataCloud fetch layer (no API keys or secrets)
- `js/charts.js` — Interactive SVG hourly temperature chart
- `js/hero-scenes.js` — Atmospheric scene selector
- `js/weather-codes.js` — WMO weather code mappings & descriptions
- `js/main.js` — State management, geolocation, search, and UI rendering
- `assets/` — Icons and weather imagery
- `.gitignore` — Excludes OS, editor, log, and secret files

## Local Preview

Serve the directory over HTTP so ES module imports resolve cleanly:

```powershell
python -m http.server 4175
```

Open `http://localhost:4175` in your browser.
