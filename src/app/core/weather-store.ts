import { httpResource } from '@angular/common/http';
import { Injectable, computed, effect, signal } from '@angular/core';
import { City, Unit } from './models';
import { FORECAST_URL, ForecastResponse, WeatherApi, toForecast } from './weather-api';

const STORAGE_KEY = 'weather-dash:v1';

interface Persisted {
  unit: Unit;
  favorites: City[];
  last?: City;
}

const DEFAULT_CITY: City = {
  id: 4005539,
  name: 'Guadalajara',
  country: 'Mexico',
  region: 'Jalisco',
  latitude: 20.66682,
  longitude: -103.39182,
};

/**
 * App state held in signals. The forecast is an httpResource that depends on
 * the selected city and unit: change either signal and it re-fetches by itself.
 */
@Injectable({ providedIn: 'root' })
export class WeatherStore {
  private readonly saved = load();

  readonly unit = signal<Unit>(this.saved.unit);
  readonly favorites = signal<City[]>(this.saved.favorites);
  readonly city = signal<City>(this.saved.last ?? DEFAULT_CITY);

  readonly forecast = httpResource(
    () => ({ url: FORECAST_URL, params: WeatherApi.forecastParams(this.city(), this.unit()) }),
    { parse: (raw) => toForecast(raw as ForecastResponse) },
  );

  readonly isFavorite = computed(() => this.favorites().some((f) => f.id === this.city().id));

  constructor() {
    // Persist preferences whenever any of these signals change.
    effect(() => {
      const state: Persisted = { unit: this.unit(), favorites: this.favorites(), last: this.city() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    });
  }

  select(city: City) {
    this.city.set(city);
  }

  toggleUnit() {
    this.unit.update((u) => (u === 'celsius' ? 'fahrenheit' : 'celsius'));
  }

  toggleFavorite() {
    const city = this.city();
    this.favorites.update((list) =>
      list.some((f) => f.id === city.id) ? list.filter((f) => f.id !== city.id) : [...list, city],
    );
  }

  removeFavorite(id: number) {
    this.favorites.update((list) => list.filter((f) => f.id !== id));
  }
}

function load(): Persisted {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<Persisted>;
    return {
      unit: parsed.unit === 'fahrenheit' ? 'fahrenheit' : 'celsius',
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      last: parsed.last,
    };
  } catch {
    return { unit: 'celsius', favorites: [] };
  }
}
