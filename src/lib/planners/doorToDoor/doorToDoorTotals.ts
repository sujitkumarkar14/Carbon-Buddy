import type { RouteLeg } from '@/types/doorToDoor';

export const sumLegTotals = (
  legs: RouteLeg[],
): {
  totalDistanceMeters: number;
  totalDurationMinutes: number;
  totalCo2eKg: number;
  totalCostInr: number;
  totalWalkMeters: number;
} => {
  let totalDistanceMeters = 0;
  let totalDurationMinutes = 0;
  let totalCo2eKg = 0;
  let totalCostInr = 0;
  let totalWalkMeters = 0;
  for (const leg of legs) {
    totalDistanceMeters += leg.distanceMeters;
    totalDurationMinutes += leg.durationMinutes;
    totalCo2eKg += leg.co2eKg;
    totalCostInr += leg.costInr;
    if (leg.mode === 'walk' || leg.mode === 'walk_public_transport') {
      totalWalkMeters += leg.distanceMeters;
    }
  }
  return {
    totalDistanceMeters,
    totalDurationMinutes,
    totalCo2eKg: Math.round(totalCo2eKg * 1000) / 1000,
    totalCostInr: Math.round(totalCostInr),
    totalWalkMeters,
  };
};
