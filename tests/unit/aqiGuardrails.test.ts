import { describe, expect, it } from 'vitest';
import { mockHighAQI } from '@/lib/google/mocks/mockAqi';
import { isCyclingBlockedByAQI } from '@/lib/guardrails/aqiGuardrails';

describe('aqiGuardrails', () => {
  it('high AQI blocks cycling', () => {
    expect(isCyclingBlockedByAQI(mockHighAQI())).toBe(true);
  });
});
