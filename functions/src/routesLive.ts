import { getRoutesKey } from './apiKeys';

const MODES = ['DRIVE', 'WALK', 'BICYCLE', 'TRANSIT'] as const;
const MODE_MAP: Record<string, string> = {
  DRIVE: 'car',
  WALK: 'walk',
  BICYCLE: 'cycle',
  TRANSIT: 'metro',
};

interface RouteResponse {
  routes?: Array<{ duration?: string; distanceMeters?: number }>;
}

const parseMinutes = (duration?: string): number => {
  if (!duration) return 0;
  const seconds = Number.parseInt(duration.replace('s', ''), 10);
  return Math.round(seconds / 60);
};

const fetchOneMode = async (
  origin: string,
  destination: string,
  travelMode: string,
  apiKey: string,
): Promise<{ mode: string; estimatedMinutes: number; distanceKm: number } | null> => {
  const response = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters',
    },
    body: JSON.stringify({
      origin: { address: origin },
      destination: { address: destination },
      travelMode,
      languageCode: 'en-US',
    }),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as RouteResponse;
  const route = data.routes?.[0];
  if (!route) return null;
  return {
    mode: MODE_MAP[travelMode] ?? travelMode.toLowerCase(),
    estimatedMinutes: parseMinutes(route.duration),
    distanceKm: Math.round((route.distanceMeters ?? 0) / 100) / 10,
  };
};

export const fetchRoutesLive = async (
  origin: string,
  destination: string,
): Promise<{
  routes: Array<{ mode: string; estimatedMinutes: number; distanceKm: number }>;
  isDemo: boolean;
}> => {
  const apiKey = getRoutesKey();
  const results = await Promise.all(
    MODES.map((mode) => fetchOneMode(origin, destination, mode, apiKey)),
  );
  const routes = results.filter((route): route is NonNullable<typeof route> => route !== null);
  return { routes, isDemo: false };
};
