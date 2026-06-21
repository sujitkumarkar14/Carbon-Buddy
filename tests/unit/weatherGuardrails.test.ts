import { describe, expect, it } from 'vitest';
import { mockExtremeHeatWeather, mockRainyWeather } from '@/lib/google/mocks/mockWeather';
import { isCyclingBlockedByWeather } from '@/lib/guardrails/weatherGuardrails';

describe('weatherGuardrails', () => {
  it('extreme heat blocks cycling', () => {
    expect(isCyclingBlockedByWeather(mockExtremeHeatWeather())).toBe(true);
  });

  it('rain blocks cycling', () => {
    expect(isCyclingBlockedByWeather(mockRainyWeather())).toBe(true);
  });
});
