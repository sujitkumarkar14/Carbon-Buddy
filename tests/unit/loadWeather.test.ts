import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadWeatherIntoStore, resolveWeatherLocation } from '@/lib/weather/loadWeather';
import { defaultProfile, getCarbonState, setCarbonProfile } from '@/stores/carbonStore';

vi.mock('@/lib/maps/geolocation', () => ({
  requestHighAccuracyLocation: vi.fn(),
}));

vi.mock('@/lib/google/providerFactory', () => ({
  getWeatherProvider: () => ({
    getSnapshot: vi.fn(async () => ({
      temperatureC: 30,
      feelsLikeC: 31,
      rainProbabilityPercent: 5,
      windSpeedKmh: 10,
      forecastWindows: [],
      isDemo: false,
      fetchedAt: new Date().toISOString(),
    })),
  }),
}));

import { requestHighAccuracyLocation } from '@/lib/maps/geolocation';

describe('loadWeather helpers', () => {
  beforeEach(() => {
    vi.mocked(requestHighAccuracyLocation).mockReset();
    setCarbonProfile(defaultProfile());
  });

  it('prefers device coordinates when geolocation succeeds', async () => {
    vi.mocked(requestHighAccuracyLocation).mockResolvedValue({
      lat: 12.97,
      lng: 77.59,
      accuracyMeters: 25,
    });
    const location = await resolveWeatherLocation();
    expect(location.source).toBe('device');
    expect(location.lat).toBe(12.97);
  });

  it('falls back to profile city when geolocation fails', async () => {
    vi.mocked(requestHighAccuracyLocation).mockRejectedValue(new Error('denied'));
    const location = await resolveWeatherLocation();
    expect(location.source).toBe('profile');
    expect(location.label).toBe(getCarbonState().profile?.city);
  });

  it('updates profile coordinates when device weather load is requested', async () => {
    const weather = await loadWeatherIntoStore(12.97, 77.59, {
      updateProfileFromDevice: true,
      profileLabel: 'Current location',
    });
    expect(weather.temperatureC).toBe(30);
    expect(getCarbonState().profile?.latitude).toBe(12.97);
    expect(getCarbonState().weather?.temperatureC).toBe(30);
  });
});
