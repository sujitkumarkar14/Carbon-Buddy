import type { DoorToDoorPlan, TravelPlanRequest } from '@/types/doorToDoor';

/** Deterministic explanation from planner output — no AI inference of numbers. */
export const explainDoorToDoorPlan = (plan: DoorToDoorPlan, request: TravelPlanRequest): string => {
  const parts: string[] = [];
  if (request.family && request.luggage) {
    parts.push('You are travelling with family and luggage');
  } else if (request.alone) {
    parts.push('You are travelling solo');
  }
  if (plan.weatherSuitability === 'recommended') {
    parts.push('the weather allows short walking');
  } else if (plan.weatherSuitability === 'not_recommended') {
    parts.push('heat or rain makes outdoor legs harder');
  }
  if (plan.aqiSuitability === 'recommended') {
    parts.push('AQI is acceptable for first/last-mile walking');
  } else if (plan.aqiSuitability === 'not_recommended') {
    parts.push('air quality limits outdoor walking');
  }
  if (plan.routeMode === 'public_transport' || plan.routeMode === 'walk_public_transport') {
    parts.push(
      'public transport is the best balance of carbon, cost, and practicality for this trip',
    );
  } else if (plan.routeMode === 'cab') {
    parts.push('a cab is fastest door-to-door but emits more');
  } else if (plan.routeMode === 'pooling') {
    parts.push('pooling splits cost and per-person emissions');
  }
  const intro = parts.length ? `Because ${parts.join(', ')}, ` : '';
  return `${intro}${plan.recommendationReason}`;
};
