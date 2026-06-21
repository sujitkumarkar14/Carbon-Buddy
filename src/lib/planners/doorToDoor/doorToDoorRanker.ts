import type { DoorToDoorPlan, TravelPlanRequest } from '@/types/doorToDoor';

const scorePlan = (plan: DoorToDoorPlan, request: TravelPlanRequest): number => {
  if (plan.recommendationStatus === 'not_recommended') return -1000;
  let score = plan.co2eSavedComparedToCabKg * 40;
  score += plan.moneyComparedToCabInr * 0.5;
  score -= Math.max(0, plan.timeComparedToCabMinutes) * request.timePriority;
  score += plan.moneyComparedToCabInr * request.budgetPriority * 0.1;
  if (plan.routeMode === 'walk_public_transport' || plan.routeMode === 'public_transport') {
    score += 20;
  }
  if (plan.totalWalkMeters > request.maxWalkingDistanceMeters) score -= 50;
  if (plan.timeComparedToCabMinutes > request.maxExtraMinutes) score -= 30;
  return score;
};

export const rankDoorToDoorPlans = (
  plans: DoorToDoorPlan[],
  request: TravelPlanRequest,
): DoorToDoorPlan[] => {
  const cab = plans.find((p) => p.routeMode === 'cab');
  const ranked = [...plans].sort((a, b) => scorePlan(b, request) - scorePlan(a, request));
  if (!ranked[0] || !cab) return ranked;
  const top = ranked[0];
  if (top.id !== cab.id && top.recommendationStatus !== 'not_recommended') {
    top.badges = [...new Set([...top.badges, 'Recommended'])];
    top.recommendationStatus = 'recommended';
  }
  return ranked;
};

export const getTopDoorToDoorPlan = (plans: DoorToDoorPlan[]): DoorToDoorPlan | null =>
  plans.find((p) => p.recommendationStatus === 'recommended') ?? plans[0] ?? null;
