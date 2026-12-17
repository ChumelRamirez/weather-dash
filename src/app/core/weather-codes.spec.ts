import { describeWeather } from './weather-codes';

describe('describeWeather', () => {
  it('maps known codes', () => {
    expect(describeWeather(63)).toEqual({ label: 'Rain', icon: '🌧️' });
  });

  it('uses night icons when available', () => {
    expect(describeWeather(0, false).icon).toBe('🌙');
    expect(describeWeather(3, false).icon).toBe('☁️'); // no night variant
  });

  it('handles unknown codes', () => {
    expect(describeWeather(1234).label).toBe('Unknown');
  });
});
