import { getWeatherProvider } from '@/lib/google/providerFactory';
import { requestHighAccuracyLocation } from '@/lib/maps/geolocation';
import { withDeviceCoordinates } from '@/lib/profile/locationProfile';
import {
  defaultProfile,
  getCarbonState,
  setCarbonProfile,
  setContextSnapshots,
} from '@/stores/carbonStore';
import type { WeatherSnapshot } from '@/types';
import { mockAQISnapshot } from '@/lib/google/mocks/mockAqi';

export interface WeatherLocation {
  lat: number;
  lon: number;
  label: string;
  source: 'device' | 'profile' | 'default';
}

export const fetchWeatherSnapshot = async (lat: number, lon: number): Promise<WeatherSnapshot> =>
  getWeatherProvider().getSnapshot(lat, lon);

/** Prefer device GPS; fall back to Carbon Twin or Delhi defaults. */
export const resolveWeatherLocation = async (): Promise<WeatherLocation> => {
  try {
    const result = await requestHighAccuracyLocation();
    return {
      lat: result.lat,
      lon: result.lng,
      label: `Your location (~${result.accuracyMeters}m accuracy)`,
      source: 'device',
    };
  } catch {
    const profile = getCarbonState().profile ?? defaultProfile();
    return {
      lat: profile.latitude,
      lon: profile.longitude,
      label: profile.city,
      source: getCarbonState().profile ? 'profile' : 'default',
    };
  }
};

/** Load weather at coordinates and sync into the global store for dashboard/other pages. */
export const loadWeatherIntoStore = async (
  lat: number,
  lon: number,
  options?: { updateProfileFromDevice?: boolean; profileLabel?: string },
): Promise<WeatherSnapshot> => {
  const weather = await fetchWeatherSnapshot(lat, lon);
  const state = getCarbonState();
  const aqi = state.aqi ?? mockAQISnapshot();
  setContextSnapshots(weather, aqi);

  if (options?.updateProfileFromDevice) {
    const base = state.profile ?? defaultProfile();
    setCarbonProfile(
      withDeviceCoordinates(base, lat, lon, options.profileLabel ?? 'Current location'),
    );
  }

  return weather;
};
