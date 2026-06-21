import { estimateCommuteCo2 } from '@/lib/carbon/carbonCalculator';
import { evaluateAQIGuardrails } from '@/lib/guardrails/aqiGuardrails';
import { evaluateWeatherGuardrails } from '@/lib/guardrails/weatherGuardrails';
import type { AppContext, CarbonAction, CarbonProfile, CommuteMode, EffortLevel } from '@/types';

const makeAction = (
  id: string,
  title: string,
  mode: CommuteMode,
  _profile: CarbonProfile,
  ctx: AppContext,
  co2Saved: number,
  moneySaved: number,
  timeImpact: number,
  effort: EffortLevel,
  why: string,
  hardRejected: boolean,
  weatherReason?: string,
  aqiReason?: string,
): CarbonAction => ({
  id,
  title,
  category: 'commute',
  co2SavedGrams: co2Saved,
  moneySavedInr: moneySaved,
  timeImpactMinutes: timeImpact,
  effort,
  confidence: hardRejected ? 0.2 : 0.85,
  weatherReason,
  aqiReason,
  whyRecommended: why,
  mode,
  hardRejected,
  isDemo: ctx.weather.isDemo || ctx.aqi.isDemo,
});

const isCyclingHardRejected = (ctx: AppContext): boolean => {
  const weather = evaluateWeatherGuardrails(ctx.weather);
  const aqi = evaluateAQIGuardrails(ctx.aqi);
  return !weather.allowCycling || !aqi.allowCycling || ctx.weather.temperatureC > 36;
};

const buildCommuteActions = (profile: CarbonProfile, ctx: AppContext): CarbonAction[] => {
  const dist = profile.commuteDistanceKm;
  const baselineMode = profile.commuteMode === 'cab' ? 'cab' : 'car';
  const baselineCo2 = estimateCommuteCo2(baselineMode, dist, profile.vehicle.fuelType);
  const metroCo2 = estimateCommuteCo2('metro', dist);
  const cycleBlocked = isCyclingHardRejected(ctx);
  const weatherGuard = evaluateWeatherGuardrails(ctx.weather);
  const aqiGuard = evaluateAQIGuardrails(ctx.aqi);
  const metroTitle =
    profile.commuteMode === 'cab' || profile.commuteMode === 'car'
      ? 'Replace two cab commutes with metro + short auto'
      : 'Take metro instead of car';
  return [
    makeAction(
      'switch-metro',
      metroTitle,
      'metro',
      profile,
      ctx,
      Math.max(0, baselineCo2 - metroCo2),
      Math.round(dist * 15),
      10,
      'low',
      'Metro cuts tailpipe emissions on your regular route.',
      false,
    ),
    makeAction(
      'cycle-commute',
      cycleBlocked
        ? 'Do not cycle today. Use metro + short auto instead.'
        : 'Cycle for short commute segment',
      'cycle',
      profile,
      ctx,
      Math.max(0, baselineCo2 - estimateCommuteCo2('cycle', dist)),
      Math.round(dist * 12),
      5,
      'medium',
      cycleBlocked
        ? 'Heat, rain, or AQI makes outdoor cycling impractical right now.'
        : 'Zero tailpipe emissions for short trips.',
      cycleBlocked,
      cycleBlocked ? weatherGuard.reason : undefined,
      cycleBlocked ? aqiGuard.advice : undefined,
    ),
    makeAction(
      'walk-first-mile',
      'Walk to nearest metro stop',
      'walk_metro',
      profile,
      ctx,
      Math.round(baselineCo2 * 0.15),
      50,
      8,
      'low',
      'Replace part of your car trip with walking.',
      !aqiGuard.allowShortWalking,
      undefined,
      !aqiGuard.allowShortWalking ? aqiGuard.advice : undefined,
    ),
  ];
};

const buildHomeAction = (profile: CarbonProfile, ctx: AppContext): CarbonAction =>
  makeAction(
    'reduce-ac',
    'Raise AC setpoint by 1°C',
    'walk',
    profile,
    ctx,
    Math.round(profile.homeElectricityKwhPerMonth * 15),
    120,
    0,
    'low',
    'Small AC changes can reduce home energy use meaningfully.',
    false,
  );

const buildAIAction = (profile: CarbonProfile, ctx: AppContext): CarbonAction =>
  makeAction(
    'ai-direct-tools',
    'Use weather app instead of AI for forecasts',
    'walk',
    profile,
    ctx,
    Math.round(profile.aiChatsPerDay * 2 * 7),
    0,
    0,
    'low',
    'Avoid wasteful AI for live data you can get directly.',
    profile.aiPrimaryUse !== 'weather' && profile.aiPrimaryUse !== 'search',
  );

export const generateActionCandidates = (
  profile: CarbonProfile,
  ctx: AppContext,
): CarbonAction[] => [
  ...buildCommuteActions(profile, ctx),
  buildHomeAction(profile, ctx),
  buildAIAction(profile, ctx),
];

export const getBestFirstImprovement = (actions: CarbonAction[]): string => {
  const best = actions
    .filter((a) => !a.hardRejected)
    .sort((a, b) => b.co2SavedGrams - a.co2SavedGrams)[0];
  return best?.title ?? 'Look at how you commute';
};
