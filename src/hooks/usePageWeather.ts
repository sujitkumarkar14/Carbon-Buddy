import { useEffect, useRef, useState } from 'react';
import {
  fetchWeatherSnapshot,
  loadWeatherIntoStore,
  resolveWeatherLocation,
  type WeatherLocation,
} from '@/lib/weather/loadWeather';
import { defaultProfile, getCarbonState } from '@/stores/carbonStore';
import type { WeatherSnapshot } from '@/types';

interface UsePageWeatherResult {
  weather: WeatherSnapshot | null;
  location: WeatherLocation | null;
  loading: boolean;
  error: string;
  reload: (preferDevice?: boolean) => Promise<void>;
}

export const usePageWeather = (preferDeviceOnMount = true): UsePageWeatherResult => {
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [location, setLocation] = useState<WeatherLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mounted = useRef(true);

  const reload = async (preferDevice = false): Promise<void> => {
    setLoading(true);
    setError('');
    try {
      const resolved = preferDevice
        ? await resolveWeatherLocation()
        : (() => {
            const profile = getCarbonState().profile ?? defaultProfile();
            return {
              lat: profile.latitude,
              lon: profile.longitude,
              label: profile.city,
              source: getCarbonState().profile ? ('profile' as const) : ('default' as const),
            };
          })();

      if (!mounted.current) return;

      const snapshot = await loadWeatherIntoStore(resolved.lat, resolved.lon, {
        updateProfileFromDevice: resolved.source === 'device',
        profileLabel: resolved.label,
      });

      if (!mounted.current) return;
      setWeather(snapshot);
      setLocation(resolved);
    } catch (err) {
      if (!mounted.current) return;
      setError(err instanceof Error ? err.message : 'Could not load weather.');
      try {
        const fallback = await fetchWeatherSnapshot(28.6139, 77.209);
        setWeather(fallback);
        setLocation({
          lat: 28.6139,
          lon: 77.209,
          label: 'Delhi (fallback)',
          source: 'default',
        });
      } catch {
        setWeather(null);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  };

  useEffect(() => {
    mounted.current = true;
    const timer = window.setTimeout(() => {
      void reload(preferDeviceOnMount);
    }, 0);
    return () => {
      mounted.current = false;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once on mount
  }, []);

  return { weather, location, loading, error, reload };
};
