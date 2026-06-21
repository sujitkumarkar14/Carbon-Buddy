import type { StoredActionRecord, WeeklyReport } from '@/types';

export const generateWeeklyReport = (
  records: StoredActionRecord[],
  actionsMeta: Record<
    string,
    { co2SavedGrams: number; moneySavedInr: number; timeImpactMinutes: number; title: string }
  >,
): WeeklyReport => {
  const accepted = records.filter((record) => record.status === 'accepted');
  let totalCo2AvoidedGrams = 0;
  let moneySavedInr = 0;
  let extraTimeSpentMinutes = 0;
  const bestDecisions: string[] = [];
  for (const record of accepted) {
    const meta = actionsMeta[record.actionId];
    if (!meta) continue;
    totalCo2AvoidedGrams += meta.co2SavedGrams;
    moneySavedInr += meta.moneySavedInr;
    extraTimeSpentMinutes += Math.max(0, meta.timeImpactMinutes);
    bestDecisions.push(meta.title);
  }
  return {
    weekStart: new Date().toISOString().slice(0, 10),
    totalCo2AvoidedGrams,
    moneySavedInr,
    extraTimeSpentMinutes,
    aiComputeAvoidedWh: accepted.length * 0.5,
    bestDecisions: bestDecisions.slice(0, 3),
    nextOpportunity: 'Try metro twice this week instead of driving solo.',
  };
};
