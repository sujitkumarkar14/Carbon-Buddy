import { compareCommuteOptions } from '@/lib/planners/commuteComparator';
import { callFunction } from '@/lib/firebase/callable';
import { getCarbonState, defaultProfile } from '@/stores/carbonStore';
import type { CommuteMode, CommutePlanInput, RouteOption } from '@/types';
import type { RoutesProvider } from '../types/providers';
import { mockWeatherSnapshot } from '../mocks/mockWeather';
import { mockAQISnapshot } from '../mocks/mockAqi';

interface LiveRouteLeg {
  mode: string;
  estimatedMinutes: number;
  distanceKm: number;
}

interface RoutesResponse {
  routes: LiveRouteLeg[];
  isDemo: boolean;
}

const MODE_ALIASES: Record<string, CommuteMode[]> = {
  car: ['car', 'cab'],
  walk: ['walk', 'walk_metro'],
  cycle: ['cycle', 'bike_metro'],
  metro: ['metro', 'bus'],
  two_wheeler: ['two_wheeler'],
};

const buildContext = () => {
  const state = getCarbonState();
  const profile = state.profile ?? defaultProfile();
  return {
    weather: state.weather ?? mockWeatherSnapshot(profile.latitude, profile.longitude),
    aqi: state.aqi ?? mockAQISnapshot(),
    profile,
    preferenceWeights: state.preferenceWeights,
  };
};

const mergeLiveDurations = (
  options: RouteOption[],
  liveRoutes: LiveRouteLeg[],
  isDemo: boolean,
): RouteOption[] => {
  const durationByMode = new Map<string, number>();
  for (const leg of liveRoutes) {
    durationByMode.set(leg.mode, leg.estimatedMinutes);
  }
  return options.map((option) => {
    const liveKey = Object.entries(MODE_ALIASES).find(([, modes]) =>
      modes.includes(option.mode),
    )?.[0];
    const liveMinutes = liveKey ? durationByMode.get(liveKey) : undefined;
    return {
      ...option,
      estimatedMinutes: liveMinutes ?? option.estimatedMinutes,
      isDemo: liveMinutes !== undefined ? isDemo : option.isDemo,
      notes: liveMinutes ? `${option.notes} Live route time from Google Routes.` : option.notes,
    };
  });
};

export const liveRoutesProvider: RoutesProvider = {
  compareRoutes: async (input: CommutePlanInput): Promise<RouteOption[]> => {
    const ctx = buildContext();
    const base = compareCommuteOptions(input, ctx);
    const data = await callFunction<
      { origin: string; destination: string; distanceKm: number },
      RoutesResponse
    >('getRoutes', {
      origin: input.origin,
      destination: input.destination,
      distanceKm: input.distanceKm,
    });
    return mergeLiveDurations(base, data.routes, data.isDemo);
  },
};
