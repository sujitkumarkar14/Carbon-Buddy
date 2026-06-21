import { estimateCommuteCo2 } from '@/lib/carbon/carbonCalculator';
import {
  BUS_COST_PER_KM_INR,
  FLIGHT_COST_PER_KM_INR,
  TRAIN_COST_PER_KM_INR,
} from '@/lib/carbon/emissionFactors';
import type { RecommendationStatus, RouteOption, TravelPlanInput } from '@/types';

const buildTravelOption = (
  mode: RouteOption['mode'],
  input: TravelPlanInput,
  minutes: number,
  costPerKm: number,
  note: string,
  status: RecommendationStatus,
): RouteOption => ({
  mode,
  estimatedMinutes: minutes,
  estimatedCostInr: Math.round(input.distanceKm * costPerKm),
  estimatedCo2Grams: estimateCommuteCo2(mode, input.distanceKm),
  weatherSuitability: 'acceptable',
  aqiSuitability: 'acceptable',
  recommendationStatus: status,
  notes: note,
  isDemo: true,
});

export const planTravelOptions = (input: TravelPlanInput): RouteOption[] => {
  const hour = new Date(input.dateTime).getHours();
  const isLateNight = hour >= 22 || hour <= 5;
  const familyCarPractical = input.family && input.distanceKm <= 400;
  const soloTransitBetter = input.alone && input.distanceKm >= 100 && input.distanceKm <= 350;
  const options: RouteOption[] = [
    buildTravelOption(
      'train',
      input,
      Math.round((input.distanceKm / 60) * 60),
      TRAIN_COST_PER_KM_INR,
      'Efficient for medium distances.',
      soloTransitBetter ? 'recommended' : 'acceptable',
    ),
    buildTravelOption(
      'bus',
      input,
      Math.round((input.distanceKm / 45) * 60),
      BUS_COST_PER_KM_INR,
      'Budget-friendly intercity option.',
      soloTransitBetter ? 'recommended' : 'acceptable',
    ),
    buildTravelOption(
      'car',
      input,
      Math.round((input.distanceKm / 55) * 60),
      8,
      'Practical with family, luggage, or late night.',
      familyCarPractical || isLateNight ? 'recommended' : 'acceptable',
    ),
  ];
  if (input.distanceKm > 600) {
    options.push(
      buildTravelOption(
        'flight',
        input,
        Math.round((input.distanceKm / 700) * 60 + 120),
        FLIGHT_COST_PER_KM_INR,
        'Only for long distances; highest emissions.',
        'acceptable',
      ),
    );
  }
  return options.sort((a, b) => a.estimatedCo2Grams - b.estimatedCo2Grams);
};

export const getTopTravelRecommendation = (options: RouteOption[]): RouteOption | undefined =>
  options.find((option) => option.recommendationStatus === 'recommended') ?? options[0];
