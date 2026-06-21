import type { CarbonAction, PreferenceWeights, RecommendationScore } from '@/types';

const WEIGHTS = {
  co2: 0.25,
  money: 0.15,
  time: 0.15,
  weather: 0.15,
  aqi: 0.1,
  preference: 0.1,
  repeatability: 0.05,
  tool: 0.05,
} as const;

const normalize = (value: number, max: number): number => (max <= 0 ? 0 : Math.min(1, value / max));

const scoreTime = (minutes: number): number => (minutes <= 0 ? 1 : Math.max(0, 1 - minutes / 60));

const scorePreference = (action: CarbonAction, weights: PreferenceWeights): number => {
  if (action.mode === 'cycle') return weights.cycling / 10;
  if (action.mode === 'walk' || action.mode === 'walk_metro') return weights.walking / 10;
  if (action.mode === 'metro' || action.mode === 'bus') return weights.publicTransit / 10;
  return 0.5;
};

export const scoreAction = (
  action: CarbonAction,
  weights: PreferenceWeights,
): RecommendationScore => {
  const co2Score = normalize(action.co2SavedGrams, 5000);
  const moneyScore = normalize(action.moneySavedInr, 500);
  const timeScore = scoreTime(action.timeImpactMinutes);
  const weatherScore = action.weatherReason ? 0.7 : 1;
  const aqiScore = action.aqiReason ? 0.6 : 1;
  const preferenceScore = scorePreference(action, weights);
  const repeatabilityScore = action.effort === 'low' ? 1 : action.effort === 'medium' ? 0.7 : 0.4;
  const toolScore = action.category === 'ai_usage' ? 0.8 : 1;
  const totalScore =
    co2Score * WEIGHTS.co2 +
    moneyScore * WEIGHTS.money +
    timeScore * WEIGHTS.time +
    weatherScore * WEIGHTS.weather +
    aqiScore * WEIGHTS.aqi +
    preferenceScore * WEIGHTS.preference +
    repeatabilityScore * WEIGHTS.repeatability +
    toolScore * WEIGHTS.tool;
  return {
    actionId: action.id,
    totalScore,
    co2Score,
    moneyScore,
    timeScore,
    weatherScore,
    aqiScore,
    preferenceScore,
    repeatabilityScore,
    toolScore,
  };
};

export const rankActions = (
  actions: CarbonAction[],
  weights: PreferenceWeights,
  maxPrimary = 3,
): CarbonAction[] => {
  const eligible = actions.filter((action) => !action.hardRejected);
  const scored = eligible
    .map((action) => ({ action, score: scoreAction(action, weights) }))
    .sort((a, b) => b.score.totalScore - a.score.totalScore);
  return scored.slice(0, maxPrimary).map((entry) => entry.action);
};

export const rankTodayActions = (
  actions: CarbonAction[],
  weights: PreferenceWeights,
): CarbonAction[] => rankActions(actions, weights, 4);
