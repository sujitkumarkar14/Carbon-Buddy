import { getRoutesKey } from '../apiKeys';
import { ROUTES_FIELD_MASK } from './constants';
import type { RouteWaypoint } from './buildWaypoint';

export interface ComputeRouteResult {
  distanceMeters: number;
  durationMinutes: number;
  encodedPolyline?: string;
  steps: Array<Record<string, unknown>>;
}

interface RoutesApiResponse {
  routes?: Array<{
    duration?: string;
    distanceMeters?: number;
    polyline?: { encodedPolyline?: string };
    legs?: Array<{ steps?: Array<Record<string, unknown>> }>;
  }>;
}

const parseMinutes = (duration?: string): number => {
  if (!duration) return 0;
  const seconds = Number.parseInt(duration.replace('s', ''), 10);
  return Math.max(1, Math.round(seconds / 60));
};

const normalizeDepartureTime = (dateTime?: string): string | undefined => {
  if (!dateTime) return undefined;
  const when = new Date(dateTime);
  if (Number.isNaN(when.getTime())) return undefined;
  const now = Date.now();
  const effective = when.getTime() < now ? new Date(now + 60_000) : when;
  return effective.toISOString();
};

export const fetchComputeRoute = async (
  origin: RouteWaypoint,
  destination: RouteWaypoint,
  travelMode: string,
  departureTime?: string,
): Promise<ComputeRouteResult | null> => {
  const apiKey = getRoutesKey();
  if (!apiKey) return null;
  const body: Record<string, unknown> = {
    origin,
    destination,
    travelMode,
    languageCode: 'en-US',
  };
  if (travelMode === 'DRIVE' || travelMode === 'TWO_WHEELER') {
    body.routingPreference = 'TRAFFIC_AWARE';
  }
  if (travelMode === 'TRANSIT' || travelMode === 'DRIVE' || travelMode === 'TWO_WHEELER') {
    const normalized = normalizeDepartureTime(departureTime);
    if (normalized) body.departureTime = normalized;
  }
  const response = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': ROUTES_FIELD_MASK,
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error(
      JSON.stringify({
        level: 'error',
        message: 'Routes API computeRoutes failed',
        travelMode,
        status: response.status,
        detail: detail.slice(0, 500),
      }),
    );
    return null;
  }
  const data = (await response.json()) as RoutesApiResponse;
  const route = data.routes?.[0];
  if (!route) return null;
  const steps = route.legs?.flatMap((leg) => leg.steps ?? []) ?? [];
  return {
    distanceMeters: route.distanceMeters ?? 0,
    durationMinutes: parseMinutes(route.duration),
    encodedPolyline: route.polyline?.encodedPolyline,
    steps,
  };
};
