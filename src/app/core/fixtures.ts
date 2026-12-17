import { ForecastResponse } from './weather-api';

/** A trimmed, realistic Open-Meteo response used by several tests. */
export function forecastFixture(): ForecastResponse {
  const hours = Array.from({ length: 48 }, (_, i) => {
    const day = 17 + Math.floor(i / 24);
    return `2026-12-${day}T${String(i % 24).padStart(2, '0')}:00`;
  });
  return {
    timezone: 'America/Mexico_City',
    current_units: { temperature_2m: '°C', wind_speed_10m: 'km/h' },
    current: {
      time: '2026-12-17T10:15',
      temperature_2m: 21.4,
      apparent_temperature: 20.1,
      relative_humidity_2m: 40,
      wind_speed_10m: 9.3,
      weather_code: 2,
      is_day: 1,
    },
    hourly: {
      time: hours,
      temperature_2m: hours.map((_, i) => 10 + (i % 24)),
      precipitation_probability: hours.map((_, i) => (i % 5) * 10),
    },
    daily: {
      time: ['2026-12-17', '2026-12-18'],
      weather_code: [2, 61],
      temperature_2m_max: [25, 22],
      temperature_2m_min: [9, 11],
      precipitation_probability_max: [5, 70],
      sunrise: ['2026-12-17T07:22', '2026-12-18T07:23'],
      sunset: ['2026-12-17T18:05', '2026-12-18T18:05'],
    },
  };
}
