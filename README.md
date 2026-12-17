# Weather Dash

[![CI](https://github.com/ChumelRamirez/weather-dash/actions/workflows/ci.yml/badge.svg)](https://github.com/ChumelRamirez/weather-dash/actions/workflows/ci.yml)

A fast, clean weather app built with **Angular 22** and its signal-based APIs. It needs no backend and no API key: forecasts come straight from [Open-Meteo](https://open-meteo.com/).

**Live demo:** https://chumelramirez.github.io/weather-dash/

## Features

- City search with autocomplete, plus "use my location"
- Current conditions, a 24-hour temperature chart and a 7-day forecast
- °C / °F toggle (wind switches between km/h and mph too)
- Favorite cities, unit and last city remembered across visits
- Light and dark themes that follow your system setting
- Responsive layout down to phone width

## How it's built

| Concept | Where |
|---|---|
| **Signals for state.** City, unit and favorites are `signal`s; derived values use `computed`. | [`weather-store.ts`](src/app/core/weather-store.ts) |
| **`httpResource`.** The forecast is declared as a function of the city and unit signals, so changing either one re-fetches automatically, with loading and error states built in. | `WeatherStore.forecast` |
| **`effect` for persistence.** Whenever state changes, it's written to `localStorage`. Corrupted saved data falls back to defaults. | `WeatherStore` constructor |
| **RxJS where it shines.** Search uses `debounceTime` → `distinctUntilChanged` → `switchMap`, so typing fast sends few requests and a slow, stale response can never overwrite a newer one. `toSignal` bridges it back to the template. | [`city-search.ts`](src/app/components/city-search.ts) |
| **Mapping at the edge.** Open-Meteo returns column arrays (`time[]`, `temperature_2m[]`); [`toForecast`](src/app/core/weather-api.ts) turns them into typed row objects once, so components never see the raw format. | `weather-api.ts` |
| **Hand-rolled SVG chart.** No chart library: the geometry is a pure function, which makes it trivially testable. | [`hourly-chart.ts`](src/app/components/hourly-chart.ts) |
| **Modern templates.** Standalone components, `@if` / `@for` control flow, signal `input()` and `output()`. | throughout |

## Run it

```bash
npm install
npm start          # http://localhost:4200
npm test           # Vitest unit tests
npm run build
```

## Tests

15 unit tests with Vitest cover the response mapping, the store (re-fetching when the unit changes, persistence, corrupted storage), the chart geometry and the weather code table. HTTP calls are intercepted with `HttpTestingController`, so tests never touch the network.

## Deployment

GitHub Actions runs the tests and builds on every push. The `deploy` job publishes `main` to GitHub Pages once it's switched on:

1. **Settings → Pages → Source:** GitHub Actions
2. **Settings → Secrets and variables → Actions → Variables:** add `PAGES_ENABLED` = `true`

## License

[MIT](LICENSE)
