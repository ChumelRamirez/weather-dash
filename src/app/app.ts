import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { CitySearch } from './components/city-search';
import { HourlyChart } from './components/hourly-chart';
import { cityLabel } from './core/models';
import { describeWeather } from './core/weather-codes';
import { WeatherStore } from './core/weather-store';

@Component({
  selector: 'app-root',
  imports: [CitySearch, HourlyChart, DatePipe, DecimalPipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly store = inject(WeatherStore);
  protected readonly describe = describeWeather;
  protected readonly cityLabel = cityLabel;

  protected readonly fc = computed(() => this.store.forecast.value());
  /** Range across the week, used to position each day's min-max bar. */
  protected readonly weekRange = computed(() => {
    const days = this.fc()?.daily ?? [];
    const min = Math.min(...days.map((d) => d.min));
    const max = Math.max(...days.map((d) => d.max));
    return { min, span: max - min || 1 };
  });
}
