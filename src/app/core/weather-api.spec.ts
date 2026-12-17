import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { forecastFixture } from './fixtures';
import { GEOCODING_URL, WeatherApi, toForecast } from './weather-api';

describe('toForecast', () => {
  it('starts the hourly series at the current hour and keeps 24 hours', () => {
    const f = toForecast(forecastFixture());
    expect(f.hourly).toHaveLength(24);
    expect(f.hourly[0].time).toBe('2026-12-17T10:00');
    expect(f.hourly[0].temperature).toBe(20);
    expect(f.hourly[23].time).toBe('2026-12-18T09:00');
  });

  it('converts column arrays into one object per day', () => {
    const f = toForecast(forecastFixture());
    expect(f.daily[1]).toEqual({
      date: '2026-12-18',
      code: 61,
      max: 22,
      min: 11,
      precipitationChance: 70,
      sunrise: '2026-12-18T07:23',
      sunset: '2026-12-18T18:05',
    });
    expect(f.current.isDay).toBe(true);
    expect(f.units.wind).toBe('km/h');
  });
});

describe('WeatherApi.searchCities', () => {
  it('maps geocoding results and tolerates an empty response', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const api = TestBed.inject(WeatherApi);
    const http = TestBed.inject(HttpTestingController);

    let cities: unknown;
    api.searchCities('Guada').subscribe((c) => (cities = c));
    const req = http.expectOne((r) => r.url === GEOCODING_URL);
    expect(req.request.params.get('name')).toBe('Guada');
    req.flush({
      results: [{ id: 1, name: 'Guadalajara', country: 'Mexico', admin1: 'Jalisco', latitude: 20.6, longitude: -103.3 }],
    });
    expect(cities).toEqual([
      { id: 1, name: 'Guadalajara', country: 'Mexico', region: 'Jalisco', latitude: 20.6, longitude: -103.3 },
    ]);

    api.searchCities('zzzz').subscribe((c) => (cities = c));
    http.expectOne((r) => r.url === GEOCODING_URL).flush({});
    expect(cities).toEqual([]);
    http.verify();
  });

  it('asks for imperial wind units with Fahrenheit', () => {
    expect(WeatherApi.forecastParams({ latitude: 1, longitude: 2 }, 'fahrenheit').wind_speed_unit).toBe('mph');
    expect(WeatherApi.forecastParams({ latitude: 1, longitude: 2 }, 'celsius').wind_speed_unit).toBe('kmh');
  });
});
