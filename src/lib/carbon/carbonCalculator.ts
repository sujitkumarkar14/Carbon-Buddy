import {
  FOOD_KG_CO2_PER_MEAL,
  getTransitFactor,
  getVehicleFactor,
  INDIA_GRID_KG_CO2_PER_KWH,
} from './emissionFactors';
import type { CarbonProfile, EmissionCategory, FootprintBreakdown } from '@/types';
import { estimateDailyAIFootprint } from '@/lib/ai-footprint/aiFootprintEstimator';

const weeklyCommuteCo2 = (profile: CarbonProfile): number => {
  const factor =
    profile.commuteMode === 'car'
      ? getVehicleFactor(profile.vehicle.fuelType)
      : getTransitFactor(profile.commuteMode);
  const trips = profile.commuteDaysPerWeek * 2;
  return profile.commuteDistanceKm * trips * factor;
};

const weeklyFoodCo2 = (profile: CarbonProfile): number => {
  const kg = FOOD_KG_CO2_PER_MEAL[profile.foodPattern] ?? 1.2;
  return profile.orderedMealsPerWeek * kg * 1000;
};

const weeklyHomeCo2 = (profile: CarbonProfile): number => {
  const monthlyKwh = profile.homeElectricityKwhPerMonth;
  const weeklyKwh = (monthlyKwh / 30) * 7;
  return weeklyKwh * INDIA_GRID_KG_CO2_PER_KWH * 1000;
};

const weeklyTravelCo2 = (profile: CarbonProfile): number =>
  profile.travelTripsPerMonth * 150 * 1000 * 0.25;

const weeklyAiCo2 = (profile: CarbonProfile): number => {
  const estimate = estimateDailyAIFootprint({
    date: new Date().toISOString(),
    chatsCount: profile.aiChatsPerDay,
    avgQuestionWords: 20,
    avgAnswerLength: 'medium',
    primaryUse: profile.aiPrimaryUse,
  });
  return estimate.co2GramsMax * 7;
};

export const calculateWeeklyFootprint = (profile: CarbonProfile): FootprintBreakdown => {
  const byCategory: Record<EmissionCategory, number> = {
    commute: weeklyCommuteCo2(profile),
    travel: weeklyTravelCo2(profile),
    home_energy: weeklyHomeCo2(profile),
    food: weeklyFoodCo2(profile),
    ai_usage: weeklyAiCo2(profile),
    shopping: 0,
  };
  const totalWeeklyCo2Grams = Object.values(byCategory).reduce((sum, v) => sum + v, 0);
  const biggestCategory = (Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    'commute') as EmissionCategory;
  const avoidableCo2Grams = Math.round(byCategory.commute * 0.35 + byCategory.home_energy * 0.2);
  return { totalWeeklyCo2Grams, avoidableCo2Grams, biggestCategory, byCategory };
};

export const estimateCommuteCo2 = (mode: string, distanceKm: number, fuel = 'petrol'): number => {
  const factor = mode === 'car' ? getVehicleFactor(fuel) : getTransitFactor(mode);
  return Math.round(distanceKm * factor);
};
