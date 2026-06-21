import { callFunction } from '@/lib/firebase/callable';
import { config } from '@/lib/config/config';
import type { AIUsageLog, AIFootprintEstimate } from '@/types';

interface FootprintInsightResponse {
  insight: string;
}

export const fetchAIFootprintInsight = async (
  log: AIUsageLog,
  estimate: AIFootprintEstimate,
): Promise<string> => {
  if (!config.isFirebaseConfigured() || config.useMockProviders) {
    throw new Error('Live AI coaching requires Firebase.');
  }
  const data = await callFunction<Record<string, string | number>, FootprintInsightResponse>(
    'explainAIFootprintFn',
    {
      chatsCount: log.chatsCount,
      avgQuestionWords: log.avgQuestionWords,
      avgAnswerLength: log.avgAnswerLength,
      primaryUse: log.primaryUse,
      co2GramsMin: estimate.co2GramsMin,
      co2GramsMax: estimate.co2GramsMax,
      electricityWhMin: estimate.electricityWhMin,
      electricityWhMax: estimate.electricityWhMax,
    },
  );
  return data.insight;
};
