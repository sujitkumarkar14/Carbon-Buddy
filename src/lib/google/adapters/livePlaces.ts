import { callFunction } from '@/lib/firebase/callable';
import type { PlacesProvider } from '../types/providers';

interface TransitResponse {
  places: string[];
  isDemo: boolean;
}

export const livePlacesProvider: PlacesProvider = {
  getNearbyTransit: async (lat: number, lon: number): Promise<string[]> => {
    const data = await callFunction<{ lat: number; lon: number }, TransitResponse>(
      'getNearbyTransit',
      { lat, lon },
    );
    return data.places;
  },
};
