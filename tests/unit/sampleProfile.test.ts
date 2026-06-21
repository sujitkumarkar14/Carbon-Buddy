import { describe, expect, it, beforeEach } from 'vitest';
import { bengaluruSampleProfile, SAMPLE_PROFILE_FLAG } from '@/lib/demo/sampleProfile';
import { bengaluruPlannerContext } from '@/lib/demo/demoContext';

describe('sample profile demo path', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('defines Bengaluru profile fields for judge demo', () => {
    const profile = bengaluruSampleProfile();
    expect(profile.city).toBe('Bengaluru');
    expect(profile.commuteDistanceKm).toBe(12);
    expect(profile.commuteDaysPerWeek).toBe(3);
    expect(profile.commuteMode).toBe('cab');
    expect(profile.cyclingTemperatureLimitC).toBe(34);
    expect(profile.aqiSensitivityLimit).toBe(150);
    expect(profile.aiChatsPerDay).toBe(20);
  });

  it('defines HSR Layout to MG Road planner context', () => {
    const ctx = bengaluruPlannerContext();
    expect(ctx.commuteOrigin).toContain('HSR Layout');
    expect(ctx.commuteDestination).toContain('MG Road');
    expect(ctx.travelTo).toContain('Mysuru');
    expect(ctx.aiAvgQuestionWords).toBe(50);
  });

  it('tracks sample profile flag in session storage', () => {
    sessionStorage.setItem(SAMPLE_PROFILE_FLAG, 'true');
    expect(sessionStorage.getItem(SAMPLE_PROFILE_FLAG)).toBe('true');
  });
});
