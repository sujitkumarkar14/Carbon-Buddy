import { describe, expect, it } from 'vitest';
import {
  applyFallbackWithReason,
  fallbackMessageForCategory,
} from '@/lib/google/doorToDoor/fallbackReason';
import type { DoorToDoorPlan } from '@/types/doorToDoor';

const samplePlan = (): DoorToDoorPlan => ({
  id: 'cab',
  title: 'Cab',
  summary: 'test',
  originLabel: 'A',
  destinationLabel: 'B',
  routeMode: 'cab',
  totalDistanceMeters: 1000,
  totalDurationMinutes: 10,
  totalCo2eKg: 1,
  totalCostInr: 100,
  totalWalkMeters: 0,
  moneyComparedToCabInr: 0,
  co2eSavedComparedToCabKg: 0,
  timeComparedToCabMinutes: 0,
  legs: [
    {
      id: 'l1',
      mode: 'cab',
      fromName: 'A',
      toName: 'B',
      distanceMeters: 1000,
      durationMinutes: 10,
      co2eKg: 1,
      costInr: 100,
      instruction: 'Drive',
      isWeatherSafe: true,
      isAqiSafe: true,
      confidence: 'high',
      source: 'live',
    },
  ],
  badges: ['Live Google route'],
  recommendationReason: '',
  blockedReasons: [],
  assumptions: [],
  confidence: 'high',
  source: 'live',
  weatherSuitability: 'acceptable',
  aqiSuitability: 'acceptable',
  recommendationStatus: 'acceptable',
  createdAt: new Date().toISOString(),
});

describe('fallbackReason', () => {
  it('maps categories to safe fallback copy', () => {
    expect(fallbackMessageForCategory('ROUTES_QUOTA')).toContain('quota');
  });

  it('marks plans as fallback with category reason', () => {
    const [plan] = applyFallbackWithReason([samplePlan()], 'ROUTES_API_DENIED');
    expect(plan?.source).toBe('fallback');
    expect(plan?.badges).toContain('Fallback estimate');
  });
});
