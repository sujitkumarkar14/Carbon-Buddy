import {
  AI_WH_PER_QUERY,
  INDIA_GRID_KG_CO2_PER_KWH,
  WORDS_PER_TOKEN,
} from '@/lib/carbon/emissionFactors';
import type { AIUsageLog, AIFootprintEstimate, AIUseCategory } from '@/types';

const OUTPUT_WORDS: Record<string, number> = { short: 80, medium: 250, long: 600 };

const DIRECT_TOOL_USES: AIUseCategory[] = ['weather', 'search'];

export const isReasonableAIUse = (use: AIUseCategory): boolean => !DIRECT_TOOL_USES.includes(use);

export const estimateDailyAIFootprint = (log: AIUsageLog): AIFootprintEstimate => {
  const inputWords = log.chatsCount * log.avgQuestionWords;
  const inputTokens = Math.round(inputWords / WORDS_PER_TOKEN);
  const outputWords = log.chatsCount * (OUTPUT_WORDS[log.avgAnswerLength] ?? 250);
  const outputTokens = Math.round(outputWords / WORDS_PER_TOKEN);
  const whRange = AI_WH_PER_QUERY[log.avgAnswerLength] ?? AI_WH_PER_QUERY.medium!;
  const electricityWhMin = log.chatsCount * whRange.min;
  const electricityWhMax = log.chatsCount * whRange.max;
  const co2GramsMin = electricityWhMin * (INDIA_GRID_KG_CO2_PER_KWH / 1000) * 1000;
  const co2GramsMax = electricityWhMax * (INDIA_GRID_KG_CO2_PER_KWH / 1000) * 1000;
  const reasonable = isReasonableAIUse(log.primaryUse);
  const advice = reasonable
    ? 'This AI use looks reasonable for complex tasks.'
    : 'Try direct tools for live data, calculators, and simple facts.';
  return {
    inputWords,
    inputTokens,
    outputWords,
    outputTokens,
    electricityWhMin: Math.round(electricityWhMin * 100) / 100,
    electricityWhMax: Math.round(electricityWhMax * 100) / 100,
    co2GramsMin: Math.round(co2GramsMin),
    co2GramsMax: Math.round(co2GramsMax),
    isReasonableUse: reasonable,
    advice,
  };
};

export const getAIUsageAdvice = (use: AIUseCategory): string => {
  if (use === 'weather') return 'Use a weather app instead of AI for live forecasts.';
  if (use === 'search') return 'Use search directly for simple facts.';
  if (use === 'coding' || use === 'learning') return 'AI is reasonable for coding and learning.';
  return 'Use AI for synthesis and planning, not trivial lookups.';
};
