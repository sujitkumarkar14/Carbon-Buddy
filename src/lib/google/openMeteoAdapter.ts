import type { ForecastWindow, WeatherSnapshot } from '@/types';
import { commuteSuitabilityFromWeather } from '@/lib/guardrails/weatherGuardrails';
import { logStructured } from '@/lib/logging/logger';
import type { WeatherProvider } from './types/providers';

interface OpenMeteoResponse {
  hourly?: {
    time?: string[];
    temperature_2m?: number[];
    precipitation_probability?: number[];
  };
  current?: {
    temperature_2m?: number;
    apparent_temperature?: number;
    wind_speed_10m?: number;
  };
}

const WINDOW_HOURS = [
  { label: 'Morning', hour: 8 },
  { label: 'Afternoon', hour: 14 },
  { label: 'Evening', hour: 19 },
] as const;

const hourIndex = (times: string[] | undefined, hour: number): number => {
  if (!times?.length) return 0;
  const match = times.findIndex((t) => {
    const h = Number(t.slice(11, 13));
    return h === hour;
  });
  return match >= 0 ? match : Math.min(hour, times.length - 1);
};

const buildForecastWindows = (data: OpenMeteoResponse): ForecastWindow[] => {
  const times = data.hourly?.time;
  const temps = data.hourly?.temperature_2m ?? [];
  const rain = data.hourly?.precipitation_probability ?? [];
  return WINDOW_HOURS.map(({ label, hour }) => {
    const idx = hourIndex(times, hour);
    const temperatureC = temps[idx] ?? data.current?.temperature_2m ?? 30;
    const rainProbabilityPercent = rain[idx] ?? 0;
    const commuteSuitability = commuteSuitabilityFromWeather({
      temperatureC,
      feelsLikeC: temperatureC,
      rainProbabilityPercent,
      windSpeedKmh: data.current?.wind_speed_10m ?? 10,
      forecastWindows: [],
      isDemo: false,
      fetchedAt: new Date().toISOString(),
    });
    return { label, temperatureC, rainProbabilityPercent, commuteSuitability };
  });
};

export const createOpenMeteoProvider = (): WeatherProvider => ({
  getSnapshot: async (lat: number, lon: number): Promise<WeatherSnapshot> => {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      '&current=temperature_2m,apparent_temperature,wind_speed_10m' +
      '&hourly=temperature_2m,precipitation_probability&forecast_days=1';
    const response = await fetch(url);
    if (!response.ok) {
      logStructured({ level: 'error', message: `Open-Meteo fetch failed (${response.status})` });
      throw new Error('Weather data unavailable');
    }
    const data = (await response.json()) as OpenMeteoResponse;
    const rain = data.hourly?.precipitation_probability?.[0] ?? 0;
    return {
      temperatureC: data.current?.temperature_2m ?? 30,
      feelsLikeC: data.current?.apparent_temperature ?? 30,
      rainProbabilityPercent: rain,
      windSpeedKmh: data.current?.wind_speed_10m ?? 10,
      forecastWindows: buildForecastWindows(data),
      isDemo: false,
      fetchedAt: new Date().toISOString(),
    };
  },
});
