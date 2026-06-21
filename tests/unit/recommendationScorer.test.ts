import { describe, expect, it } from 'vitest';
import { generateActionCandidates } from '@/lib/scoring/actionGraph';
import { rankActions, rankTodayActions, scoreAction } from '@/lib/scoring/recommendationScorer';
import { mockAQISnapshot } from '@/lib/google/mocks/mockAqi';
import { mockWeatherSnapshot } from '@/lib/google/mocks/mockWeather';
import { defaultProfile } from '@/stores/carbonStore';

describe('recommendationScorer', () => {
  it('returns max 3 primary actions', () => {
    const profile = defaultProfile();
    const ctx = {
      weather: mockWeatherSnapshot(profile.latitude, profile.longitude),
      aqi: mockAQISnapshot(),
      profile,
      preferenceWeights: {
        cycling: 5,
        walking: 5,
        publicTransit: 6,
        costSensitivity: 5,
        timeSensitivity: 5,
      },
    };
    const ranked = rankActions(generateActionCandidates(profile, ctx), ctx.preferenceWeights, 3);
    expect(ranked.length).toBeLessThanOrEqual(3);
  });

  it('no action with hard rejection appears in recommended list', () => {
    const profile = defaultProfile();
    const ctx = {
      weather: { ...mockWeatherSnapshot(28.6, 77.2), temperatureC: 39 },
      aqi: mockAQISnapshot(),
      profile,
      preferenceWeights: {
        cycling: 5,
        walking: 5,
        publicTransit: 6,
        costSensitivity: 5,
        timeSensitivity: 5,
      },
    };
    const ranked = rankActions(generateActionCandidates(profile, ctx), ctx.preferenceWeights, 3);
    expect(ranked.every((action) => !action.hardRejected)).toBe(true);
  });

  it('scores weather, AQI, and preference branches deterministically', () => {
    const profile = defaultProfile();
    const ctx = {
      weather: mockWeatherSnapshot(profile.latitude, profile.longitude),
      aqi: mockAQISnapshot(),
      profile,
      preferenceWeights: {
        cycling: 8,
        walking: 7,
        publicTransit: 9,
        costSensitivity: 5,
        timeSensitivity: 5,
      },
    };
    const candidates = generateActionCandidates(profile, ctx);
    const cycle = candidates.find((action) => action.mode === 'cycle');
    const metro = candidates.find((action) => action.mode === 'metro');
    expect(scoreAction(cycle!, ctx.preferenceWeights).preferenceScore).toBe(0.8);
    expect(scoreAction(metro!, ctx.preferenceWeights).preferenceScore).toBe(0.9);

    const penalized = {
      ...candidates[0]!,
      weatherReason: 'Too hot',
      aqiReason: 'Poor air',
      effort: 'high' as const,
      category: 'ai_usage' as const,
      timeImpactMinutes: 90,
    };
    const scored = scoreAction(penalized, ctx.preferenceWeights);
    expect(scored.weatherScore).toBe(0.7);
    expect(scored.aqiScore).toBe(0.6);
    expect(scored.repeatabilityScore).toBe(0.4);
    expect(scored.toolScore).toBe(0.8);
    expect(scored.timeScore).toBeLessThan(0.5);
  });

  it('returns up to four actions for today ranking', () => {
    const profile = defaultProfile();
    const ctx = {
      weather: mockWeatherSnapshot(profile.latitude, profile.longitude),
      aqi: mockAQISnapshot(),
      profile,
      preferenceWeights: {
        cycling: 5,
        walking: 5,
        publicTransit: 6,
        costSensitivity: 5,
        timeSensitivity: 5,
      },
    };
    const ranked = rankTodayActions(generateActionCandidates(profile, ctx), ctx.preferenceWeights);
    expect(ranked.length).toBeLessThanOrEqual(4);
  });
});
