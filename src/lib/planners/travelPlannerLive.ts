import { callFunction } from '@/lib/firebase/callable';
import { logStructured } from '@/lib/logging/logger';
import { config } from '@/lib/config/config';
import { planTravelOptions } from '@/lib/planners/travelPlanner';
import type { RouteOption, TravelPlanInput } from '@/types';

interface LiveRouteLeg {
  mode: string;
  estimatedMinutes: number;
  distanceKm: number;
}

interface RoutesResponse {
  routes: LiveRouteLeg[];
  isDemo: boolean;
}

const LIVE_MODE_MAP: Record<string, RouteOption['mode'][]> = {
  car: ['car'],
  metro: ['bus', 'train'],
  walk: ['bus'],
  cycle: ['bus'],
};

export const planTravelOptionsLive = async (input: TravelPlanInput): Promise<RouteOption[]> => {
  const base = planTravelOptions(input).map((option) => ({ ...option, isDemo: true }));
  if (!config.isFirebaseConfigured() || config.useMockProviders) {
    return base;
  }
  try {
    const data = await callFunction<
      { origin: string; destination: string; distanceKm: number },
      RoutesResponse
    >('getRoutes', {
      origin: input.from,
      destination: input.to,
      distanceKm: input.distanceKm,
    });
    if (data.isDemo) return base;
    const liveMinutes = new Map<string, number>();
    for (const leg of data.routes) {
      liveMinutes.set(leg.mode, leg.estimatedMinutes);
    }
    return base.map((option) => {
      const liveKey = Object.entries(LIVE_MODE_MAP).find(([, modes]) =>
        modes.includes(option.mode),
      )?.[0];
      const minutes = liveKey ? liveMinutes.get(liveKey) : undefined;
      if (!minutes) return option;
      return {
        ...option,
        estimatedMinutes: minutes,
        isDemo: false,
        notes: `${option.notes} Travel time from Google Maps.`,
      };
    });
  } catch (error) {
    logStructured({
      level: 'warn',
      message: 'Live travel routes unavailable — using deterministic estimates',
      error: error instanceof Error ? error : new Error(String(error)),
    });
    return base;
  }
};
