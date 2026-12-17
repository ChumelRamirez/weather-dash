import { chartGeometry } from './hourly-chart';

const hour = (h: number, temperature: number) => ({
  time: `2026-12-17T${String(h).padStart(2, '0')}:00`,
  temperature,
  precipitationChance: 0,
});

describe('chartGeometry', () => {
  it('maps the hottest hour to the top and the coldest to the bottom', () => {
    const g = chartGeometry([hour(0, 10), hour(1, 20), hour(2, 15)], 100, 100, 10);
    expect(g.points.map((p) => p.y)).toEqual([90, 10, 50]);
    expect(g.points.map((p) => p.x)).toEqual([10, 50, 90]);
    expect(g.min).toBe(10);
    expect(g.max).toBe(20);
  });

  it('builds a closed area path under the line', () => {
    const g = chartGeometry([hour(0, 1), hour(1, 2)], 100, 50, 0);
    expect(g.line).toBe('M0,50 L100,0');
    expect(g.area).toBe('M0,50 L100,0 L100,50 L0,50 Z');
  });

  it('draws a flat line when all temperatures are equal', () => {
    const g = chartGeometry([hour(0, 5), hour(1, 5)], 100, 100, 10);
    expect(new Set(g.points.map((p) => p.y)).size).toBe(1);
  });

  it('handles no data', () => {
    expect(chartGeometry([], 100, 100).line).toBe('');
  });
});
