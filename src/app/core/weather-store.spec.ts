import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { City } from './models';
import { FORECAST_URL } from './weather-api';
import { WeatherStore } from './weather-store';

const paris: City = { id: 2988507, name: 'Paris', country: 'France', latitude: 48.85, longitude: 2.35 };

describe('WeatherStore', () => {
  let http: HttpTestingController;

  function create() {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(WeatherStore);
  }

  beforeEach(() => localStorage.clear());

  it('refetches the forecast when the unit changes', () => {
    const store = create();
    TestBed.tick();
    const first = http.expectOne((r) => r.url === FORECAST_URL);
    expect(first.request.params.get('temperature_unit')).toBe('celsius');

    store.toggleUnit();
    TestBed.tick();
    const second = http.expectOne((r) => r.url === FORECAST_URL);
    expect(second.request.params.get('temperature_unit')).toBe('fahrenheit');
  });

  it('saves favorites and unit to localStorage and restores them', () => {
    const store = create();
    store.select(paris);
    store.toggleFavorite();
    store.toggleUnit();
    TestBed.tick();

    const saved = JSON.parse(localStorage.getItem('weather-dash:v1')!);
    expect(saved.unit).toBe('fahrenheit');
    expect(saved.favorites.map((c: City) => c.name)).toEqual(['Paris']);
    expect(saved.last.name).toBe('Paris');

    TestBed.resetTestingModule();
    const restored = create();
    expect(restored.unit()).toBe('fahrenheit');
    expect(restored.city().name).toBe('Paris');
    expect(restored.isFavorite()).toBe(true);
  });

  it('toggling a favorite twice removes it', () => {
    const store = create();
    store.select(paris);
    store.toggleFavorite();
    store.toggleFavorite();
    expect(store.favorites()).toEqual([]);
  });

  it('ignores corrupted saved state', () => {
    localStorage.setItem('weather-dash:v1', '{not json');
    const store = create();
    expect(store.unit()).toBe('celsius');
    expect(store.favorites()).toEqual([]);
  });
});
