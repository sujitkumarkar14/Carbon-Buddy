import type { WeatherSnapshot } from '@/types';

export const mockWeatherSnapshot = (_lat: number, _lon: number): WeatherSnapshot => ({
  temperatureC: 32,
  feelsLikeC: 34,
  rainProbabilityPercent: 20,
  windSpeedKmh: 12,
  forecastWindows: [
    {
      label: 'Morning',
      temperatureC: 30,
      rainProbabilityPercent: 10,
      commuteSuitability: 'recommended',
    },
    {
      label: 'Afternoon',
      temperatureC: 35,
      rainProbabilityPercent: 25,
      commuteSuitability: 'acceptable',
    },
    {
      label: 'Evening',
      temperatureC: 33,
      rainProbabilityPercent: 15,
      commuteSuitability: 'recommended',
    },
  ],
  isDemo: true,
  fetchedAt: new Date().toISOString(),
});

export const mockWeatherProvider = {
  getSnapshot: async (lat: number, lon: number): Promise<WeatherSnapshot> =>
    mockWeatherSnapshot(lat, lon),
};

export const mockExtremeHeatWeather = (): WeatherSnapshot => ({
  ...mockWeatherSnapshot(28.6, 77.2),
  temperatureC: 39,
  feelsLikeC: 42,
  isDemo: true,
});

export const mockRainyWeather = (): WeatherSnapshot => ({
  ...mockWeatherSnapshot(28.6, 77.2),
  rainProbabilityPercent: 70,
  isDemo: true,
});
