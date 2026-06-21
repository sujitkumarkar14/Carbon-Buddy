import { describe, expect, it } from 'vitest';
import { generateActionCandidates } from '@/lib/scoring/actionGraph';
import { rankActions } from '@/lib/scoring/recommendationScorer';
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
});
