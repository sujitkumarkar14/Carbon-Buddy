import { callFunction } from '@/lib/firebase/callable';
import { isRouteErrorCategory, type RouteErrorCategory } from '@shared/routeErrorCategories';
import { routeErrorUserMessage } from '@/lib/google/doorToDoor/routeErrorMessages';
import type { DoorToDoorPlan, TravelPlanRequest } from '@/types/doorToDoor';
import type { PlanConfidence, RouteDataSource, RouteLeg, RouteMode } from '@/types/doorToDoor';
import {
  toCallablePlace,
  type DoorToDoorCallableRequest,
  type DoorToDoorCallableResponse,
} from '@/lib/google/doorToDoor/callableTypes';

export class LiveRouteFetchError extends Error {
  readonly category: RouteErrorCategory;

  constructor(category: RouteErrorCategory) {
    super(routeErrorUserMessage(category));
    this.name = 'LiveRouteFetchError';
    this.category = category;
  }
}

const readString = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback;

const asRouteMode = (value: string): RouteMode => value as RouteMode;
const asSource = (value: string): RouteDataSource => value as RouteDataSource;
const asConfidence = (value: string): PlanConfidence => value as PlanConfidence;

const parseLeg = (raw: Record<string, unknown>): RouteLeg => ({
  id: readString(raw.id),
  mode: asRouteMode(readString(raw.mode, 'walk')),
  fromName: readString(raw.fromName),
  toName: readString(raw.toName),
  distanceMeters: Number(raw.distanceMeters ?? 0),
  durationMinutes: Number(raw.durationMinutes ?? 0),
  co2eKg: Number(raw.co2eKg ?? 0),
  costInr: Number(raw.costInr ?? 0),
  instruction: readString(raw.instruction),
  isWeatherSafe: Boolean(raw.isWeatherSafe ?? true),
  isAqiSafe: Boolean(raw.isAqiSafe ?? true),
  confidence: asConfidence(readString(raw.confidence, 'high')),
  source: asSource(readString(raw.source, 'live')),
  transit: raw.transit as RouteLeg['transit'],
});

const parsePlan = (raw: Record<string, unknown>): DoorToDoorPlan => ({
  id: readString(raw.id),
  title: readString(raw.title),
  summary: readString(raw.summary),
  originLabel: readString(raw.originLabel),
  destinationLabel: readString(raw.destinationLabel),
  routeMode: asRouteMode(readString(raw.routeMode, 'cab')),
  totalDistanceMeters: Number(raw.totalDistanceMeters ?? 0),
  totalDurationMinutes: Number(raw.totalDurationMinutes ?? 0),
  totalCo2eKg: Number(raw.totalCo2eKg ?? 0),
  totalCostInr: Number(raw.totalCostInr ?? 0),
  totalWalkMeters: Number(raw.totalWalkMeters ?? 0),
  moneyComparedToCabInr: 0,
  co2eSavedComparedToCabKg: 0,
  timeComparedToCabMinutes: 0,
  legs: Array.isArray(raw.legs)
    ? raw.legs.map((leg) => parseLeg(leg as Record<string, unknown>))
    : [],
  badges: Array.isArray(raw.badges)
    ? raw.badges.filter((item): item is string => typeof item === 'string')
    : [],
  recommendationReason: '',
  blockedReasons: [],
  assumptions: Array.isArray(raw.assumptions)
    ? raw.assumptions.filter((item): item is string => typeof item === 'string')
    : [],
  confidence: asConfidence(readString(raw.confidence, 'high')),
  source: asSource(readString(raw.source, 'live')),
  weatherSuitability: 'acceptable',
  aqiSuitability: 'acceptable',
  recommendationStatus: 'acceptable',
  createdAt: new Date().toISOString(),
  encodedPolyline: typeof raw.encodedPolyline === 'string' ? raw.encodedPolyline : undefined,
});

const resolveCategory = (response: DoorToDoorCallableResponse): RouteErrorCategory => {
  if (response.errorCategory && isRouteErrorCategory(response.errorCategory)) {
    return response.errorCategory;
  }
  return 'ROUTES_NO_ROUTE';
};

export const fetchLiveDoorToDoorPlans = async (
  request: TravelPlanRequest,
): Promise<DoorToDoorPlan[]> => {
  const payload: DoorToDoorCallableRequest = {
    origin: toCallablePlace(request.origin, request.originPlace),
    destination: toCallablePlace(request.destination, request.destinationPlace),
    originLabel: request.origin,
    destinationLabel: request.destination,
    dateTime: request.dateTime,
    maxWalkingDistanceMeters: request.maxWalkingDistanceMeters,
  };
  const response = await callFunction<DoorToDoorCallableRequest, DoorToDoorCallableResponse>(
    'getDoorToDoorRoutes',
    payload,
  );
  if (response.error) {
    throw new LiveRouteFetchError(resolveCategory(response));
  }
  if (!response.liveAvailable || !response.plans.length) {
    throw new LiveRouteFetchError(resolveCategory(response));
  }
  return response.plans.map((plan) => parsePlan(plan));
};
