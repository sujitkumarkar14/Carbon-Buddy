import type { AQISnapshot, WeatherSnapshot } from '@/types';
import type { CommutePlanInput, RouteOption } from '@/types';
import type { AppContext } from '@/types';
import type { DoorToDoorPlan, TravelPlanRequest } from '@/types/doorToDoor';

export interface WeatherProvider {
  getSnapshot(lat: number, lon: number): Promise<WeatherSnapshot>;
}

export interface AirQualityProvider {
  getSnapshot(lat: number, lon: number): Promise<AQISnapshot>;
}

export interface RoutesProvider {
  compareRoutes(input: CommutePlanInput): Promise<RouteOption[]>;
}

export interface PlacesProvider {
  getNearbyTransit(lat: number, lon: number): Promise<string[]>;
}

export interface DoorToDoorProvider {
  planRoutes(request: TravelPlanRequest, context: AppContext): Promise<DoorToDoorPlan[]>;
}
