import type { RecommendationStatus } from '@/types/index';

export type RouteMode =
  | 'cab'
  | 'own_car'
  | 'two_wheeler'
  | 'pooling'
  | 'public_transport'
  | 'walk_public_transport'
  | 'walk'
  | 'cycle';

export type RouteDataSource = 'demo' | 'live' | 'hybrid' | 'fallback';
export type PlanConfidence = 'high' | 'medium' | 'directional' | 'demo';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface TransitAgency {
  agencyName?: string;
}

export interface TransitStop {
  stopName: string;
  routeShortName?: string;
  busNumber?: string;
  headsign?: string;
  agencyName?: string;
  departureTime?: string;
  arrivalTime?: string;
  numberOfStops?: number;
}

export interface TransitLegDetails extends TransitStop {
  agency?: TransitAgency;
  isDemoRoute?: boolean;
}

export interface RouteLeg {
  id: string;
  mode: RouteMode | 'bus' | 'transit';
  fromName: string;
  toName: string;
  fromLatLng?: LatLng;
  toLatLng?: LatLng;
  distanceMeters: number;
  durationMinutes: number;
  co2eKg: number;
  costInr: number;
  instruction: string;
  isWeatherSafe: boolean;
  isAqiSafe: boolean;
  confidence: PlanConfidence;
  source: RouteDataSource;
  transit?: TransitLegDetails;
}

export interface DoorToDoorPlan {
  id: string;
  title: string;
  summary: string;
  originLabel: string;
  destinationLabel: string;
  routeMode: RouteMode;
  totalDistanceMeters: number;
  totalDurationMinutes: number;
  totalCo2eKg: number;
  totalCostInr: number;
  totalWalkMeters: number;
  moneyComparedToCabInr: number;
  co2eSavedComparedToCabKg: number;
  timeComparedToCabMinutes: number;
  legs: RouteLeg[];
  badges: string[];
  recommendationReason: string;
  blockedReasons: string[];
  assumptions: string[];
  confidence: PlanConfidence;
  source: RouteDataSource;
  weatherSuitability: RecommendationStatus;
  aqiSuitability: RecommendationStatus;
  recommendationStatus: RecommendationStatus;
  createdAt: string;
  encodedPolyline?: string;
}

export interface PlaceSelection {
  label: string;
  lat?: number;
  lng?: number;
  placeId?: string;
}

export interface TravelPlanRequest {
  origin: string;
  destination: string;
  originPlace?: PlaceSelection;
  destinationPlace?: PlaceSelection;
  dateTime: string;
  alone: boolean;
  family: boolean;
  luggage: boolean;
  comfortPriority: number;
  timePriority: number;
  budgetPriority: number;
  safetyConcern: boolean;
  maxWalkingDistanceMeters: number;
  maxExtraMinutes: number;
}

export type PlanRecurrence = 'daily' | 'weekdays' | 'custom';

export interface SavedTravelPlan {
  planId: string;
  userId: string;
  label: string;
  origin: string;
  destination: string;
  departureTime: string;
  recurrence: PlanRecurrence;
  selectedRouteMode: RouteMode;
  selectedPlan: DoorToDoorPlan;
  notificationPreference: 'preview_only' | 'none';
  createdAt: string;
  updatedAt: string;
}
