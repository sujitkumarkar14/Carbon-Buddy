import type { AppContext } from '@/types';
import type { DoorToDoorPlan, RouteMode, TravelPlanRequest } from '@/types/doorToDoor';
import type { RecommendationStatus } from '@/types';
import { evaluateAQIGuardrails } from '@/lib/guardrails/aqiGuardrails';
import { evaluateWeatherGuardrails } from '@/lib/guardrails/weatherGuardrails';
import { sumLegTotals } from '@/lib/planners/doorToDoor/doorToDoorTotals';
import {
  buildCabLegs,
  buildIntercityTrainLegs,
  buildOwnCarLegs,
  buildPoolingLegs,
  buildSiddapuraTransitLegs,
  buildTwoWheelerLegs,
  buildUrbanTransitLegs,
} from '@/lib/google/mocks/mockDoorToDoorLegs';
import type { RouteLeg } from '@/types/doorToDoor';

const URBAN_METERS = 7200;
const INTERCITY_METERS = 145000;

const norm = (s: string): string => s.toLowerCase().replace(/\s+/g, ' ').trim();

const isIntercity = (origin: string, destination: string): boolean =>
  (norm(origin).includes('bengaluru') || norm(origin).includes('bangalore')) &&
  norm(destination).includes('mysuru');

const isSpectraRoute = (origin: string, destination: string): boolean =>
  norm(origin).includes('spectra') || norm(destination).includes('ananta');

const isSiddapuraRoute = (origin: string, destination: string): boolean =>
  norm(origin).includes('siddapura') || norm(destination).includes('bellandur');

const estimateMeters = (origin: string, destination: string): number => {
  if (isIntercity(origin, destination)) return INTERCITY_METERS;
  if (isSpectraRoute(origin, destination) || isSiddapuraRoute(origin, destination))
    return URBAN_METERS;
  return URBAN_METERS;
};

const suitability = (weatherOk: boolean, aqiOk: boolean): RecommendationStatus => {
  if (weatherOk && aqiOk) return 'recommended';
  if (!weatherOk && !aqiOk) return 'not_recommended';
  return 'acceptable';
};

const finalizePlan = (
  id: string,
  routeMode: RouteMode,
  title: string,
  summary: string,
  origin: string,
  destination: string,
  legs: RouteLeg[],
  cabRef: DoorToDoorPlan | null,
  badges: string[],
  reason: string,
  blocked: string[],
  status: RecommendationStatus,
  weatherStatus: RecommendationStatus,
  aqiStatus: RecommendationStatus,
): DoorToDoorPlan => {
  const totals = sumLegTotals(legs);
  const cabCo2 = cabRef?.totalCo2eKg ?? totals.totalCo2eKg;
  const cabCost = cabRef?.totalCostInr ?? totals.totalCostInr;
  const cabTime = cabRef?.totalDurationMinutes ?? totals.totalDurationMinutes;
  return {
    id,
    title,
    summary,
    originLabel: origin,
    destinationLabel: destination,
    routeMode,
    ...totals,
    moneyComparedToCabInr: Math.max(0, cabCost - totals.totalCostInr),
    co2eSavedComparedToCabKg: Math.max(0, Math.round((cabCo2 - totals.totalCo2eKg) * 1000) / 1000),
    timeComparedToCabMinutes: totals.totalDurationMinutes - cabTime,
    legs,
    badges,
    recommendationReason: reason,
    blockedReasons: blocked,
    assumptions: [
      'Demo transit estimate. Live Google Routes / Places integration is adapter-ready.',
      'Bus numbers shown as demo route until live GTFS/Google transit data is enabled.',
    ],
    confidence: 'demo',
    source: 'demo',
    weatherSuitability: weatherStatus,
    aqiSuitability: aqiStatus,
    recommendationStatus: status,
    createdAt: new Date().toISOString(),
  };
};

export const buildMockDoorToDoorPlans = (
  request: TravelPlanRequest,
  ctx: AppContext,
): DoorToDoorPlan[] => {
  const { origin, destination } = request;
  const meters = estimateMeters(origin, destination);
  const weather = evaluateWeatherGuardrails(ctx.weather);
  const aqi = evaluateAQIGuardrails(ctx.aqi);
  const walkWeather = weather.allowShortWalking;
  const walkAqi = aqi.allowShortWalking;
  const bikeWeather =
    weather.allowCycling && ctx.weather.temperatureC <= ctx.profile.cyclingTemperatureLimitC;
  const bikeAqi = aqi.allowCycling;
  const transitLegs = isSiddapuraRoute(origin, destination)
    ? buildSiddapuraTransitLegs(origin, destination, walkWeather, walkAqi)
    : isIntercity(origin, destination)
      ? buildIntercityTrainLegs(origin, destination)
      : buildUrbanTransitLegs(origin, destination, walkWeather, walkAqi);

  const cabPlan = finalizePlan(
    'cab',
    'cab',
    'Cab door-to-door',
    'Fastest door-to-door option',
    origin,
    destination,
    buildCabLegs(origin, destination, meters),
    null,
    ['Fastest', 'Demo estimate'],
    'Convenient but highest emissions.',
    [],
    'acceptable',
    'recommended',
    'recommended',
  );

  const plans: DoorToDoorPlan[] = [cabPlan];

  const ptBlocked: string[] = [];
  if (request.family && request.luggage)
    ptBlocked.push('Family with luggage makes transfers harder');
  if (!walkAqi) ptBlocked.push('AQI too poor for walking segments');
  if (!walkWeather) ptBlocked.push('Weather blocks outdoor walking');
  const ptStatus =
    ptBlocked.length > 0 || (request.safetyConcern && new Date(request.dateTime).getHours() >= 22)
      ? 'not_recommended'
      : 'recommended';

  plans.push(
    finalizePlan(
      'public_transport',
      'walk_public_transport',
      'Public transport + short walks',
      'Walk → bus → walk with lower carbon',
      origin,
      destination,
      transitLegs,
      cabPlan,
      [
        'Lowest carbon',
        'Demo transit estimate',
        ...(ptStatus === 'recommended' ? ['Recommended'] : []),
      ],
      'Best carbon and cost balance when walking segments are safe.',
      ptBlocked,
      ptStatus,
      suitability(walkWeather, walkAqi),
      suitability(walkWeather, walkAqi),
    ),
  );

  plans.push(
    finalizePlan(
      'own_car',
      'own_car',
      'Own car',
      'Drive with parking assumption',
      origin,
      destination,
      buildOwnCarLegs(origin, destination, meters),
      cabPlan,
      ['Demo estimate'],
      'Higher carbon than transit; parking time assumed.',
      [],
      'acceptable',
      'recommended',
      'recommended',
    ),
  );

  plans.push(
    finalizePlan(
      'pooling',
      'pooling',
      'Ride pooling',
      'Shared ride lowers per-person cost and carbon',
      origin,
      destination,
      buildPoolingLegs(origin, destination, meters),
      cabPlan,
      ['Lower cost than cab', 'Demo estimate'],
      'Pooling splits emissions across riders.',
      [],
      'acceptable',
      'recommended',
      'recommended',
    ),
  );

  if (bikeWeather && bikeAqi && !request.family) {
    plans.push(
      finalizePlan(
        'two_wheeler',
        'two_wheeler',
        'Two-wheeler',
        'Faster than bus with moderate emissions',
        origin,
        destination,
        buildTwoWheelerLegs(origin, destination, meters, bikeWeather, bikeAqi),
        cabPlan,
        ['Demo estimate'],
        'Only when weather and AQI allow two-wheeler travel.',
        [],
        bikeWeather && bikeAqi ? 'acceptable' : 'not_recommended',
        suitability(bikeWeather, bikeAqi),
        suitability(bikeWeather, bikeAqi),
      ),
    );
  }

  return plans;
};
