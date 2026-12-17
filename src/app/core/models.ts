export type Unit = 'celsius' | 'fahrenheit';

export interface City {
  id: number;
  name: string;
  country: string;
  region?: string;
  latitude: number;
  longitude: number;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  code: number;
  isDay: boolean;
}

export interface HourPoint {
  time: string;
  temperature: number;
  precipitationChance: number;
}

export interface DayForecast {
  date: string;
  code: number;
  max: number;
  min: number;
  precipitationChance: number;
  sunrise: string;
  sunset: string;
}

export interface Forecast {
  timezone: string;
  units: { temperature: string; wind: string };
  current: CurrentWeather;
  hourly: HourPoint[];
  daily: DayForecast[];
}

export function cityLabel(c: City): string {
  return [c.name, c.region, c.country].filter(Boolean).join(', ');
}
