import type { ComputeRouteResult } from './fetchComputeRoute';
import type { RoutesApiResponse } from './routesApiTypes';

const parseMinutes = (duration?: string): number => {
  if (!duration) return 0;
  const seconds = Number.parseInt(duration.replace('s', ''), 10);
  return Math.max(1, Math.round(seconds / 60));
};

export const parseComputeRouteResponse = (data: RoutesApiResponse): ComputeRouteResult | null => {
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
