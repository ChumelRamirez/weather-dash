import { Component, computed, input } from '@angular/core';
import { HourPoint } from '../core/models';

export interface ChartGeometry {
  line: string;
  area: string;
  points: { x: number; y: number; label: string; temp: number; rain: number }[];
  min: number;
  max: number;
}

/**
 * Turns hourly temperatures into SVG path data. Kept as a pure function so it
 * can be unit tested without rendering anything.
 */
export function chartGeometry(hours: HourPoint[], width: number, height: number, pad = 24): ChartGeometry {
  if (hours.length === 0) {
    return { line: '', area: '', points: [], min: 0, max: 0 };
  }
  const temps = hours.map((h) => h.temperature);
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const span = max - min || 1; // flat line when every value is equal
  const stepX = hours.length > 1 ? (width - 2 * pad) / (hours.length - 1) : 0;

  const points = hours.map((h, i) => ({
    x: +(pad + i * stepX).toFixed(1),
    y: +(pad + (1 - (h.temperature - min) / span) * (height - 2 * pad)).toFixed(1),
    label: h.time.slice(11, 16),
    temp: Math.round(h.temperature),
    rain: h.precipitationChance,
  }));
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const area = `${line} L${points.at(-1)!.x},${height} L${points[0].x},${height} Z`;
  return { line, area, points, min, max };
}

@Component({
  selector: 'app-hourly-chart',
  template: `
    <svg [attr.viewBox]="'0 0 ' + width + ' ' + (height + 40)" role="img" aria-label="Temperature over the next 24 hours">
      <defs>
        <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.35" />
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path [attr.d]="geo().area" fill="url(#fill)" />
      <path [attr.d]="geo().line" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" />
      @for (p of geo().points; track p.label; let i = $index) {
        @if (i % 3 === 0) {
          <circle [attr.cx]="p.x" [attr.cy]="p.y" r="3.5" fill="var(--accent)" />
          <text [attr.x]="p.x" [attr.y]="p.y - 10" text-anchor="middle" class="temp">{{ p.temp }}°</text>
          <text [attr.x]="p.x" [attr.y]="height + 18" text-anchor="middle" class="hour">{{ p.label }}</text>
          @if (p.rain >= 20) {
            <text [attr.x]="p.x" [attr.y]="height + 34" text-anchor="middle" class="rain">💧{{ p.rain }}%</text>
          }
        }
      }
    </svg>
  `,
  styles: `
    svg { width: 100%; height: auto; overflow: visible; }
    text { fill: var(--muted); font-size: 12px; }
    .temp { fill: var(--text); font-weight: 600; }
    .rain { fill: var(--accent); font-size: 11px; }
  `,
})
export class HourlyChart {
  readonly hours = input.required<HourPoint[]>();
  protected readonly width = 720;
  protected readonly height = 160;
  protected readonly geo = computed(() => chartGeometry(this.hours(), this.width, this.height));
}
