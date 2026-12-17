/**
 * WMO weather interpretation codes, as returned by Open-Meteo.
 * https://open-meteo.com/en/docs (section "WMO Weather interpretation codes")
 */
const CODES: Record<number, { label: string; day: string; night?: string }> = {
  0: { label: 'Clear sky', day: '☀️', night: '🌙' },
  1: { label: 'Mainly clear', day: '🌤️', night: '🌙' },
  2: { label: 'Partly cloudy', day: '⛅', night: '☁️' },
  3: { label: 'Overcast', day: '☁️' },
  45: { label: 'Fog', day: '🌫️' },
  48: { label: 'Rime fog', day: '🌫️' },
  51: { label: 'Light drizzle', day: '🌦️' },
  53: { label: 'Drizzle', day: '🌦️' },
  55: { label: 'Heavy drizzle', day: '🌧️' },
  56: { label: 'Freezing drizzle', day: '🌧️' },
  57: { label: 'Heavy freezing drizzle', day: '🌧️' },
  61: { label: 'Light rain', day: '🌦️' },
  63: { label: 'Rain', day: '🌧️' },
  65: { label: 'Heavy rain', day: '🌧️' },
  66: { label: 'Freezing rain', day: '🌧️' },
  67: { label: 'Heavy freezing rain', day: '🌧️' },
  71: { label: 'Light snow', day: '🌨️' },
  73: { label: 'Snow', day: '🌨️' },
  75: { label: 'Heavy snow', day: '❄️' },
  77: { label: 'Snow grains', day: '🌨️' },
  80: { label: 'Light showers', day: '🌦️' },
  81: { label: 'Showers', day: '🌧️' },
  82: { label: 'Violent showers', day: '⛈️' },
  85: { label: 'Snow showers', day: '🌨️' },
  86: { label: 'Heavy snow showers', day: '❄️' },
  95: { label: 'Thunderstorm', day: '⛈️' },
  96: { label: 'Thunderstorm with hail', day: '⛈️' },
  99: { label: 'Severe thunderstorm with hail', day: '⛈️' },
};

export function describeWeather(code: number, isDay = true): { label: string; icon: string } {
  const entry = CODES[code];
  if (!entry) {
    return { label: 'Unknown', icon: '❔' };
  }
  return { label: entry.label, icon: !isDay && entry.night ? entry.night : entry.day };
}
