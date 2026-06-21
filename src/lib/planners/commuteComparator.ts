import { estimateCommuteCo2 } from '@/lib/carbon/carbonCalculator';
import {
  BUS_COST_PER_KM_INR,
  CAB_COST_PER_KM_INR,
  METRO_COST_PER_KM_INR,
} from '@/lib/carbon/emissionFactors';
import { aqiSuitability } from '@/lib/guardrails/aqiGuardrails';
import { commuteSuitabilityFromWeather } from '@/lib/guardrails/weatherGuardrails';
import type {
  AppContext,
  CommutePlanInput,
  CommuteMode,
  RecommendationStatus,
  RouteOption,
} from '@/types';

const MODE_SPEED: Record<CommuteMode, number> = {
  walk: 12,
  cycle: 16,
  metro: 28,
  bus: 18,
  car: 22,
  cab: 20,
  two_wheeler: 28,
  walk_metro: 22,
  bike_metro: 24,
  train: 45,
  flight: 600,
};

const buildOption = (
  mode: CommuteMode,
  input: CommutePlanInput,
  ctx: AppContext,
  hardReject: boolean,
  notes: string,
): RouteOption => {
  const speed = MODE_SPEED[mode];
  const minutes = Math.round((input.distanceKm / speed) * 60);
  const co2 = estimateCommuteCo2(mode, input.distanceKm);
  const costMap: Partial<Record<CommuteMode, number>> = {
    metro: input.distanceKm * METRO_COST_PER_KM_INR,
    bus: input.distanceKm * BUS_COST_PER_KM_INR,
    cab: input.distanceKm * CAB_COST_PER_KM_INR,
    two_wheeler: input.distanceKm * 8,
    car: input.distanceKm * 10,
    cycle: 0,
    walk: 0,
    walk_metro: input.distanceKm * METRO_COST_PER_KM_INR,
    bike_metro: input.distanceKm * METRO_COST_PER_KM_INR,
  };
  const weatherSuitability = commuteSuitabilityFromWeather(ctx.weather);
  const aqiFit = aqiSuitability(ctx.aqi);
  let recommendationStatus: RecommendationStatus = 'acceptable';
  if (hardReject) recommendationStatus = 'not_recommended';
  else if (mode === 'metro' || mode === 'bus') recommendationStatus = 'recommended';
  return {
    mode,
    estimatedMinutes: minutes,
    estimatedCostInr: Math.round(costMap[mode] ?? 0),
    estimatedCo2Grams: co2,
    weatherSuitability,
    aqiSuitability: aqiFit,
    recommendationStatus,
    notes,
    isDemo: ctx.weather.isDemo,
  };
};

export const compareCommuteOptions = (input: CommutePlanInput, ctx: AppContext): RouteOption[] => {
  const complexTransitBlocked = input.family && input.luggage;
  const modes: Array<{ mode: CommuteMode; reject: boolean; note: string }> = [
    { mode: 'car', reject: false, note: 'Easy door-to-door, but the heaviest on emissions.' },
    { mode: 'cab', reject: false, note: 'Costs more and pollutes more than transit.' },
    { mode: 'metro', reject: complexTransitBlocked, note: 'Usually the cleanest bet in the city.' },
    { mode: 'bus', reject: complexTransitBlocked, note: 'Cheap and lower carbon than a cab.' },
    {
      mode: 'two_wheeler',
      reject: ctx.weather.temperatureC > 38 || ctx.aqi.aqi >= 180,
      note: 'Scooter or motorbike — faster than bus with moderate emissions.',
    },
    {
      mode: 'cycle',
      reject: ctx.weather.temperatureC > 36 || ctx.aqi.aqi >= 200,
      note: 'No tailpipe — if heat and air allow.',
    },
    {
      mode: 'walk_metro',
      reject: complexTransitBlocked || ctx.aqi.aqi >= 200,
      note: 'Walk to the station, ride the rest.',
    },
    {
      mode: 'bike_metro',
      reject: complexTransitBlocked || ctx.weather.temperatureC > 36,
      note: 'Bike to metro, train for the long stretch.',
    },
  ];
  return modes.map(({ mode, reject, note }) => buildOption(mode, input, ctx, reject, note));
};
