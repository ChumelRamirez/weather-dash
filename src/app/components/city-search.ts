import { Component, inject, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { catchError, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { City, cityLabel } from '../core/models';
import { WeatherApi } from '../core/weather-api';

@Component({
  selector: 'app-city-search',
  imports: [ReactiveFormsModule],
  template: `
    <div class="search">
      <input
        [formControl]="query"
        type="search"
        placeholder="Search a city…"
        aria-label="Search a city"
        (keydown.escape)="clear()"
      />
      <button type="button" class="ghost" (click)="locate()" [disabled]="locating()" title="Use my location">
        📍
      </button>
      @if (results().length > 0) {
        <ul class="results" role="listbox">
          @for (c of results(); track c.id) {
            <li role="option" (click)="pick(c)" (keydown.enter)="pick(c)" tabindex="0">{{ label(c) }}</li>
          }
        </ul>
      }
    </div>
    @if (locateError()) {
      <p class="error">{{ locateError() }}</p>
    }
  `,
  styleUrl: './city-search.scss',
})
export class CitySearch {
  private readonly api = inject(WeatherApi);
  readonly selected = output<City>();

  protected readonly query = new FormControl('', { nonNullable: true });
  protected readonly locating = signal(false);
  protected readonly locateError = signal('');
  protected readonly label = cityLabel;

  /**
   * Wait until typing pauses for 300 ms, skip repeats, and let switchMap
   * cancel the previous request so a slow old response can't overwrite a newer one.
   */
  protected readonly results = toSignal(
    this.query.valueChanges.pipe(
      map((q) => q.trim()),
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((q) => (q.length < 2 ? of([]) : this.api.searchCities(q).pipe(catchError(() => of([]))))),
      startWith([] as City[]),
    ),
    { requireSync: true },
  );

  pick(city: City) {
    this.selected.emit(city);
    this.clear();
  }

  clear() {
    this.query.setValue('');
  }

  locate() {
    if (!navigator.geolocation) {
      this.locateError.set('Your browser does not support geolocation.');
      return;
    }
    this.locating.set(true);
    this.locateError.set('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.locating.set(false);
        this.selected.emit({
          id: -1,
          name: 'My location',
          country: '',
          latitude: +pos.coords.latitude.toFixed(4),
          longitude: +pos.coords.longitude.toFixed(4),
        });
      },
      () => {
        this.locating.set(false);
        this.locateError.set('Could not get your location.');
      },
      { timeout: 10_000 },
    );
  }
}
