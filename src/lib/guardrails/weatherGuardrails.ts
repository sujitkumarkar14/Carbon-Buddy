import type { RecommendationStatus, WeatherSnapshot } from '@/types';

export interface WeatherGuardrailResult {
  allowCycling: boolean;
  allowWalkingHeavy: boolean;
  allowShortWalking: boolean;
  reason: string;
}

export const evaluateWeatherGuardrails = (weather: WeatherSnapshot): WeatherGuardrailResult => {
  const { temperatureC, rainProbabilityPercent } = weather;
  if (temperatureC >= 38) {
    return {
      allowCycling: false,
      allowWalkingHeavy: false,
      allowShortWalking: temperatureC < 42,
      reason: 'Extreme heat: avoid cycling and long walks.',
    };
  }
  if (temperatureC >= 34) {
    return {
      allowCycling: false,
      allowWalkingHeavy: false,
      allowShortWalking: true,
      reason: 'High heat: short walks only.',
    };
  }
  if (rainProbabilityPercent >= 60) {
    return {
      allowCycling: false,
      allowWalkingHeavy: true,
      allowShortWalking: true,
      reason: 'Heavy rain likely: avoid cycling.',
    };
  }
  return {
    allowCycling: true,
    allowWalkingHeavy: true,
    allowShortWalking: true,
    reason: 'Weather is suitable for active travel.',
  };
};

export const commuteSuitabilityFromWeather = (weather: WeatherSnapshot): RecommendationStatus => {
  const guard = evaluateWeatherGuardrails(weather);
  if (!guard.allowCycling && !guard.allowShortWalking) return 'not_recommended';
  if (!guard.allowCycling) return 'acceptable';
  return 'recommended';
};

export const isCyclingBlockedByWeather = (weather: WeatherSnapshot): boolean =>
  !evaluateWeatherGuardrails(weather).allowCycling;
