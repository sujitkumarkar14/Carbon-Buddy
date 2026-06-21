import { describe, expect, it } from 'vitest';
import { generateWeeklyReport } from '@/lib/reports/weeklyReport';

describe('weeklyReport', () => {
  it('aggregates accepted action savings', () => {
    const report = generateWeeklyReport(
      [{ actionId: 'a1', status: 'accepted', timestamp: '2026-06-21' }],
      {
        a1: { co2SavedGrams: 1000, moneySavedInr: 50, timeImpactMinutes: 5, title: 'Take metro' },
      },
    );
    expect(report.totalCo2AvoidedGrams).toBe(1000);
    expect(report.moneySavedInr).toBe(50);
  });

  it('ignores rejected actions and missing metadata', () => {
    const report = generateWeeklyReport(
      [
        { actionId: 'a1', status: 'rejected', timestamp: '2026-06-21' },
        { actionId: 'missing', status: 'accepted', timestamp: '2026-06-21' },
        { actionId: 'a2', status: 'accepted', timestamp: '2026-06-21' },
      ],
      {
        a2: { co2SavedGrams: 200, moneySavedInr: 10, timeImpactMinutes: -5, title: 'Walk leg' },
      },
    );
    expect(report.totalCo2AvoidedGrams).toBe(200);
    expect(report.extraTimeSpentMinutes).toBe(0);
    expect(report.bestDecisions).toEqual(['Walk leg']);
  });
});
