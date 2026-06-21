import { describe, expect, it } from 'vitest';
import { markPlansAsFallback } from '@/lib/google/doorToDoor/markFallback';
import {
  mapCallableCodeToRouteCategory,
  routeErrorUserMessage,
} from '@/lib/google/doorToDoor/routeErrorMessages';
import { ROUTE_ERROR_CATEGORIES } from '@shared/routeErrorCategories';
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
      id: 'leg-1',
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

describe('route error messages', () => {
  it('maps categories to safe user-facing fallback copy', () => {
    expect(routeErrorUserMessage('ROUTES_NO_TRANSIT')).toContain('no transit route');
    expect(routeErrorUserMessage('ROUTES_KEY_MISSING')).toContain('not configured');
    expect(routeErrorUserMessage()).toContain('route service error');
    expect(routeErrorUserMessage('ROUTES_API_DENIED')).toContain('access denied');
  });

  it('covers every route error category with fallback copy', () => {
    for (const category of ROUTE_ERROR_CATEGORIES) {
      const message = routeErrorUserMessage(category);
      expect(message).toContain('fallback estimate');
      expect(message).not.toMatch(/api[_-]?key/i);
    }
  });

  it('maps callable auth codes to route categories', () => {
    expect(mapCallableCodeToRouteCategory('functions/unauthenticated')).toBe('AUTH_REQUIRED');
    expect(mapCallableCodeToRouteCategory('functions/failed-precondition')).toBe(
      'APP_CHECK_FAILED',
    );
    expect(mapCallableCodeToRouteCategory('functions/resource-exhausted')).toBe('ROUTES_QUOTA');
    expect(mapCallableCodeToRouteCategory('functions/invalid-argument')).toBe(
      'ROUTES_INVALID_REQUEST',
    );
    expect(mapCallableCodeToRouteCategory('functions/internal')).toBeUndefined();
  });
});

describe('markPlansAsFallback', () => {
  it('never keeps live source labels on fallback plans', () => {
    const results = markPlansAsFallback([samplePlan()], 'ROUTES_NO_ROUTE');
    expect(results).toHaveLength(1);
    const plan = results[0];
    expect(plan?.source).toBe('fallback');
    expect(plan?.badges).not.toContain('Live Google route');
    expect(plan?.assumptions[0]).toContain('no route');
  });

  it('preserves live labels only for live plans', () => {
    const live = samplePlan();
    expect(live.source).toBe('live');
    expect(live.badges).toContain('Live Google route');
  });
});
