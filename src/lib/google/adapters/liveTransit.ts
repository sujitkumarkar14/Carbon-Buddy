import { callFunction } from '@/lib/firebase/callable';
import { config } from '@/lib/config/config';

interface TransitResponse {
  places: string[];
  isDemo: boolean;
}

export const fetchNearbyTransitLive = async (lat: number, lon: number): Promise<string[]> => {
  if (!config.isFirebaseConfigured() || config.useMockProviders) {
    return [];
  }
  const data = await callFunction<{ lat: number; lon: number }, TransitResponse>(
    'getNearbyTransit',
    { lat, lon },
  );
  return data.places;
};
