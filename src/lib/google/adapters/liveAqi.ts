import { callFunction } from '@/lib/firebase/callable';
import type { AQISnapshot } from '@/types';
import type { AirQualityProvider } from '../types/providers';

interface AqiResponse {
  aqi: number;
  category: string;
  commuteImpact: string;
  outdoorExertionAdvice: string;
  isDemo: boolean;
}

export const liveAqiProvider: AirQualityProvider = {
  getSnapshot: async (lat: number, lon: number): Promise<AQISnapshot> => {
    const data = await callFunction<{ lat: number; lon: number }, AqiResponse>('getAirQuality', {
      lat,
      lon,
    });
    return { ...data, fetchedAt: new Date().toISOString() };
  },
};
