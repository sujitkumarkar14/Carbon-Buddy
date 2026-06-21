import { callFunction } from '@/lib/firebase/callable';
import { config } from '@/lib/config/config';

interface RoutesResponse {
  routes: Array<{ mode: string; estimatedMinutes: number; distanceKm: number }>;
  isDemo: boolean;
}

/** Resolve driving distance (km) from Google Routes when live mode is enabled. */
export const fetchCommuteDistanceKm = async (
  origin: string,
  destination: string,
): Promise<number | null> => {
  if (!config.isFirebaseConfigured() || config.useMockProviders) return null;
  const data = await callFunction<
    { origin: string; destination: string; distanceKm: number },
    RoutesResponse
  >('getRoutes', { origin, destination, distanceKm: 1 });
  const drive = data.routes.find((route) => route.mode === 'car');
  const fallback = data.routes[0];
  const km = drive?.distanceKm ?? fallback?.distanceKm;
  return km && km > 0 ? km : null;
};
