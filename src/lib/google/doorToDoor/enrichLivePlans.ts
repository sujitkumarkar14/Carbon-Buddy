import type { AppContext } from '@/types';
import type { RecommendationStatus } from '@/types';
import type { DoorToDoorPlan, RouteLeg, TravelPlanRequest } from '@/types/doorToDoor';
import { evaluateAQIGuardrails } from '@/lib/guardrails/aqiGuardrails';
import { evaluateWeatherGuardrails } from '@/lib/guardrails/weatherGuardrails';
import { sumLegTotals } from '@/lib/planners/doorToDoor/doorToDoorTotals';

const suitability = (weatherOk: boolean, aqiOk: boolean): RecommendationStatus => {
  if (weatherOk && aqiOk) return 'recommended';
  if (!weatherOk && !aqiOk) return 'not_recommended';
  return 'acceptable';
};

const guardLeg = (
  leg: RouteLeg,
  walkWeather: boolean,
  walkAqi: boolean,
  bikeWeather: boolean,
  bikeAqi: boolean,
): RouteLeg => {
  if (leg.mode === 'walk') return { ...leg, isWeatherSafe: walkWeather, isAqiSafe: walkAqi };
  if (leg.mode === 'cycle' || leg.mode === 'two_wheeler') {
    return { ...leg, isWeatherSafe: bikeWeather, isAqiSafe: bikeAqi };
  }
  return leg;
};

const compareToCab = (plan: DoorToDoorPlan, cab: DoorToDoorPlan): DoorToDoorPlan => {
  const totals = sumLegTotals(plan.legs);
  return {
    ...plan,
    ...totals,
    moneyComparedToCabInr: Math.max(0, cab.totalCostInr - totals.totalCostInr),
    co2eSavedComparedToCabKg: Math.max(
      0,
      Math.round((cab.totalCo2eKg - totals.totalCo2eKg) * 1000) / 1000,
    ),
    timeComparedToCabMinutes: totals.totalDurationMinutes - cab.totalDurationMinutes,
  };
};

export const enrichLiveDoorToDoorPlans = (
  plans: DoorToDoorPlan[],
  request: TravelPlanRequest,
  ctx: AppContext,
): DoorToDoorPlan[] => {
  const weather = evaluateWeatherGuardrails(ctx.weather);
  const aqi = evaluateAQIGuardrails(ctx.aqi);
  const walkWeather = weather.allowShortWalking;
  const walkAqi = aqi.allowShortWalking;
  const bikeWeather =
    weather.allowCycling && ctx.weather.temperatureC <= ctx.profile.cyclingTemperatureLimitC;
  const bikeAqi = aqi.allowCycling;
  const guarded = plans.map((plan) => {
    const legs = plan.legs.map((leg) => guardLeg(leg, walkWeather, walkAqi, bikeWeather, bikeAqi));
    const blocked: string[] = [];
    if (plan.routeMode === 'walk_public_transport' || plan.routeMode === 'public_transport') {
      if (request.family && request.luggage)
        blocked.push('Family with luggage makes transfers harder');
      if (!walkAqi) blocked.push('AQI too poor for walking segments');
      if (!walkWeather) blocked.push('Weather blocks outdoor walking');
    }
    if ((plan.routeMode === 'walk' || plan.routeMode === 'cycle') && (!walkAqi || !walkWeather)) {
      blocked.push('Outdoor exertion limited by weather or AQI');
    }
    const walkBlocked = legs.some(
      (leg) => leg.mode === 'walk' && (!leg.isWeatherSafe || !leg.isAqiSafe),
    );
    const status: RecommendationStatus =
      blocked.length > 0 || walkBlocked
        ? 'not_recommended'
        : plan.routeMode === 'walk_public_transport'
          ? 'recommended'
          : 'acceptable';
    const badges = [...plan.badges];
    if (plan.totalWalkMeters > request.maxWalkingDistanceMeters)
      badges.push('Walking exceeds preference');
    if (!walkAqi && plan.totalWalkMeters > 500) badges.push('Blocked by AQI');
    if (!walkWeather && plan.totalWalkMeters > 500) badges.push('Blocked by weather');
    return {
      ...plan,
      legs,
      blockedReasons: blocked,
      recommendationStatus: status,
      weatherSuitability: suitability(walkWeather, walkAqi),
      aqiSuitability: suitability(walkAqi, walkAqi),
      badges: [...new Set(badges)],
      recommendationReason: plan.summary,
    };
  });
  const cab = guarded.find((p) => p.routeMode === 'cab');
  if (!cab) return guarded;
  return guarded.map((plan) => compareToCab(plan, cab));
};
