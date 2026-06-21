import type { AQISnapshot, RecommendationStatus } from '@/types';

export interface AQIGuardrailResult {
  allowCycling: boolean;
  allowWalkingHeavy: boolean;
  allowShortWalking: boolean;
  advice: string;
}

export const evaluateAQIGuardrails = (aqi: AQISnapshot): AQIGuardrailResult => {
  if (aqi.aqi >= 200) {
    return {
      allowCycling: false,
      allowWalkingHeavy: false,
      allowShortWalking: false,
      advice: 'Very poor air: avoid outdoor exertion.',
    };
  }
  if (aqi.aqi >= 100) {
    return {
      allowCycling: false,
      allowWalkingHeavy: false,
      allowShortWalking: true,
      advice: 'Moderate pollution: short walks ok, avoid exercise cycling.',
    };
  }
  return {
    allowCycling: true,
    allowWalkingHeavy: true,
    allowShortWalking: true,
    advice: 'Good air quality for walking and cycling.',
  };
};

export const aqiSuitability = (aqi: AQISnapshot): RecommendationStatus => {
  const guard = evaluateAQIGuardrails(aqi);
  if (!guard.allowShortWalking) return 'not_recommended';
  if (!guard.allowCycling) return 'acceptable';
  return 'recommended';
};

export const isCyclingBlockedByAQI = (aqi: AQISnapshot): boolean =>
  !evaluateAQIGuardrails(aqi).allowCycling;

export const communityImpactEstimate = (
  people: number,
  rideKm: number,
): {
  co2AvoidedKg: number;
  fuelAvoidedLiters: number;
} => {
  const gramsPerRide = rideKm * 192;
  const co2AvoidedKg = (people * gramsPerRide) / 1000;
  const fuelAvoidedLiters = people * rideKm * 0.08;
  return {
    co2AvoidedKg: Math.round(co2AvoidedKg),
    fuelAvoidedLiters: Math.round(fuelAvoidedLiters),
  };
};
