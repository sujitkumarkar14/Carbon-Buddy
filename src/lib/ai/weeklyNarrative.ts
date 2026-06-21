import { callFunction } from '@/lib/firebase/callable';
import { config } from '@/lib/config/config';
import type { WeeklyReport } from '@/types';

interface WeeklyNarrativeResponse {
  bestDecisions: string[];
  nextOpportunity: string;
}

export const fetchWeeklyNarrative = async (
  report: WeeklyReport,
  acceptedTitles: string[],
): Promise<WeeklyNarrativeResponse> => {
  if (!config.isFirebaseConfigured() || config.useMockProviders) {
    throw new Error('Live weekly narrative requires Firebase.');
  }
  return callFunction<Record<string, string | number | string[]>, WeeklyNarrativeResponse>(
    'generateWeeklyNarrativeFn',
    {
      totalCo2AvoidedGrams: report.totalCo2AvoidedGrams,
      moneySavedInr: report.moneySavedInr,
      extraTimeSpentMinutes: report.extraTimeSpentMinutes,
      acceptedTitles,
    },
  );
};
