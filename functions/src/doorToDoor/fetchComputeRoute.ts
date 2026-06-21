import { getRoutesKey } from '../apiKeys';
import { logStructured } from '../logger';
import { ROUTES_FIELD_MASK } from './constants';
import type { RouteWaypoint } from './buildWaypoint';
import type { RouteErrorCategory } from '../shared/routeErrorCategories';
import { mapRoutesFailure } from './routeErrors';
import { parseComputeRouteResponse } from './parseComputeRouteResponse';
import type { RoutesApiResponse } from './routesApiTypes';

export interface ComputeRouteResult {
  distanceMeters: number;
  durationMinutes: number;
  encodedPolyline?: string;
  steps: Array<Record<string, unknown>>;
}

export type ComputeRouteResponse =
  | { ok: true; route: ComputeRouteResult }
  | { ok: false; category: RouteErrorCategory };

const normalizeDepartureTime = (dateTime?: string): string | undefined => {
  if (!dateTime) return undefined;
  const when = new Date(dateTime);
  if (Number.isNaN(when.getTime())) return undefined;
  const now = Date.now();
  const effective = when.getTime() < now ? new Date(now + 60_000) : when;
  return effective.toISOString();
};

const buildRequestBody = (
  origin: RouteWaypoint,
  destination: RouteWaypoint,
  travelMode: string,
  departureTime?: string,
): Record<string, unknown> => {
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
  return body;
};

const logRoutesFailure = (
  requestId: string | undefined,
  travelMode: string,
  status: number,
  detail: string,
): void => {
  logStructured({
    level: 'error',
    message: 'Routes API computeRoutes failed',
    context: { requestId, travelMode, status, detail: detail.slice(0, 200) },
  });
};

export const fetchComputeRoute = async (
  origin: RouteWaypoint,
  destination: RouteWaypoint,
  travelMode: string,
  departureTime?: string,
  requestId?: string,
): Promise<ComputeRouteResponse> => {
  const apiKey = getRoutesKey();
  if (!apiKey) return { ok: false, category: 'ROUTES_KEY_MISSING' };

  const response = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': ROUTES_FIELD_MASK,
    },
    body: JSON.stringify(buildRequestBody(origin, destination, travelMode, departureTime)),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    logRoutesFailure(requestId, travelMode, response.status, detail);
    return { ok: false, category: mapRoutesFailure(response.status, travelMode, false) };
  }

  const data = (await response.json()) as RoutesApiResponse;
  const route = parseComputeRouteResponse(data);
  if (!route) {
    return { ok: false, category: mapRoutesFailure(response.status, travelMode, false) };
  }
  return { ok: true, route };
};
