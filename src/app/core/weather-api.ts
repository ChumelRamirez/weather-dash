import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { City, Forecast, Unit } from './models';

// Open-Meteo is free and needs no API key, so the app can run as a static site.
export const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

/** Raw response shapes, kept private to this file: the rest of the app uses our own models. */
interface GeocodingResponse {
  results?: {
    id: number;
    name: string;
    country: string;
    admin1?: string;
    latitude: number;
    longitude: number;
  }[];
}

export interface ForecastResponse {
  timezone: string;
  current_units: { temperature_2m: string; wind_speed_10m: string };
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
    is_day: number;
  };
  hourly: { time: string[]; temperature_2m: number[]; precipitation_probability: number[] };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    sunrise: string[];
    sunset: string[];
  };
}

@Injectable({ providedIn: 'root' })
export class WeatherApi {
  private readonly http = inject(HttpClient);

  searchCities(query: string): Observable<City[]> {
    return this.http
      .get<GeocodingResponse>(GEOCODING_URL, { params: { name: query, count: 6, language: 'en', format: 'json' } })
      .pipe(
        map((res) =>
          (res.results ?? []).map((r) => ({
            id: r.id,
            name: r.name,
            country: r.country,
            region: r.admin1,
            latitude: r.latitude,
            longitude: r.longitude,
          })),
        ),
      );
  }

  /** Query parameters for a forecast request; exported so the store can build an httpResource. */
  static forecastParams(city: Pick<City, 'latitude' | 'longitude'>, unit: Unit) {
    return {
      latitude: city.latitude,
      longitude: city.longitude,
      timezone: 'auto',
      forecast_days: 7,
      temperature_unit: unit,
      wind_speed_unit: unit === 'fahrenheit' ? 'mph' : 'kmh',
      current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
      hourly: 'temperature_2m,precipitation_probability',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',
    };
  }
}

/**
 * Converts Open-Meteo's column-oriented arrays into row objects, and keeps
 * only the next 24 hours starting from the current hour.
 */
export function toForecast(raw: ForecastResponse): Forecast {
  const c = raw.current;
  const nowHour = c.time.slice(0, 13); // "2026-12-17T10"
  const start = Math.max(0, raw.hourly.time.findIndex((t) => t.startsWith(nowHour)));
  const hourly = raw.hourly.time.slice(start, start + 24).map((time, i) => ({
    time,
    temperature: raw.hourly.temperature_2m[start + i],
    precipitationChance: raw.hourly.precipitation_probability[start + i] ?? 0,
  }));
  const d = raw.daily;
  return {
    timezone: raw.timezone,
    units: { temperature: raw.current_units.temperature_2m, wind: raw.current_units.wind_speed_10m },
    current: {
      time: c.time,
      temperature: c.temperature_2m,
      feelsLike: c.apparent_temperature,
      humidity: c.relative_humidity_2m,
      windSpeed: c.wind_speed_10m,
      code: c.weather_code,
      isDay: c.is_day === 1,
    },
    hourly,
    daily: d.time.map((date, i) => ({
      date,
      code: d.weather_code[i],
      max: d.temperature_2m_max[i],
      min: d.temperature_2m_min[i],
      precipitationChance: d.precipitation_probability_max[i] ?? 0,
      sunrise: d.sunrise[i],
      sunset: d.sunset[i],
    })),
  };
}
