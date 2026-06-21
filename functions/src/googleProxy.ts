import { fetchAirQualityLive } from './aqiLive';
import { computeDoorToDoorRoutes } from './doorToDoor/getDoorToDoorRoutes';
import type { DoorToDoorRequest } from './doorToDoor/validators';
import { logStructured } from './logger';
import { fetchNearbyTransitLive } from './placesLive';
import { fetchRoutesLive } from './routesLive';

export const shouldUseMock = (): boolean => process.env.USE_MOCK_RESPONSES !== 'false';

export const fetchRoutesMock = (distanceKm: number) => ({
  routes: [
    { mode: 'metro', estimatedMinutes: Math.round(distanceKm * 3), distanceKm },
    { mode: 'car', estimatedMinutes: Math.round(distanceKm * 2.5), distanceKm },
  ],
  isDemo: true,
});

export const fetchAirQualityMock = () => ({
  aqi: 156,
  category: 'Unhealthy for sensitive groups',
  commuteImpact: 'Consider mask for long outdoor waits.',
  outdoorExertionAdvice: 'Short walks ok; avoid exercise cycling.',
  isDemo: true,
});

export const fetchNearbyPlacesMock = () => ({
  places: ['Metro - 400m (demo)', 'Bus stop - 180m (demo)'],
  isDemo: true,
});

export const getRoutes = async (origin: string, destination: string, distanceKm: number) => {
  if (shouldUseMock() || !origin || !destination) return fetchRoutesMock(distanceKm);
  try {
    return await fetchRoutesLive(origin, destination);
  } catch {
    return fetchRoutesMock(distanceKm);
  }
};

export const getAirQuality = async (lat: number, lon: number) => {
  if (shouldUseMock()) return fetchAirQualityMock();
  try {
    return await fetchAirQualityLive(lat, lon);
  } catch {
    return fetchAirQualityMock();
  }
};

export const getNearbyTransit = async (lat: number, lon: number) => {
  if (shouldUseMock()) return fetchNearbyPlacesMock();
  try {
    return await fetchNearbyTransitLive(lat, lon);
  } catch {
    return fetchNearbyPlacesMock();
  }
};

export const getDoorToDoorRoutes = async (input: DoorToDoorRequest) => {
  const requestId = `d2d-${Date.now()}`;
  if (shouldUseMock()) {
    return { plans: [], liveAvailable: false, requestId, errorCategory: 'ROUTES_KEY_MISSING' };
  }
  try {
    const result = await computeDoorToDoorRoutes(input, requestId);
    return { ...result, requestId };
  } catch {
    logStructured({
      level: 'error',
      message: 'getDoorToDoorRoutes failed',
      context: { requestId },
    });
    return {
      plans: [],
      liveAvailable: false,
      requestId,
      error: 'Live Google route unavailable.',
      errorCategory: 'ROUTES_UNKNOWN',
    };
  }
};
