import { callFunction } from '@/lib/firebase/callable';
import { config } from '@/lib/config/config';

interface CommunityInsightResponse {
  insight: string;
}

export const fetchCommunityInsight = async (payload: {
  city: string;
  aqi: number;
  aqiCategory: string;
  people: number;
  rideKm: number;
  co2AvoidedKg: number;
  fuelAvoidedLiters: number;
}): Promise<string> => {
  if (!config.isFirebaseConfigured() || config.useMockProviders) {
    throw new Error('Live community insight requires Firebase.');
  }
  const data = await callFunction<typeof payload, CommunityInsightResponse>(
    'communityInsightFn',
    payload,
  );
  return data.insight;
};
