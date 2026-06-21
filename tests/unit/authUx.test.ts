import { describe, expect, it } from 'vitest';
import { isSignedInUser, userDisplayName } from '@/lib/firebase/authSync';
import {
  stashPendingAuthSave,
  peekPendingAuthSave,
  clearPendingAuthSave,
} from '@/lib/firebase/pendingAuthSave';

describe('auth UX helpers', () => {
  it('treats anonymous users as not signed in', () => {
    expect(isSignedInUser({ isAnonymous: true } as never)).toBe(false);
    expect(isSignedInUser({ isAnonymous: false, displayName: 'Ada' } as never)).toBe(true);
  });

  it('prefers display name for account label', () => {
    expect(
      userDisplayName({ displayName: 'Ada Lovelace', email: 'ada@example.com' } as never),
    ).toBe('Ada Lovelace');
  });

  it('stores pending travel plan in session until cleared', () => {
    clearPendingAuthSave();
    stashPendingAuthSave({
      type: 'travel_plan',
      label: 'Morning commute',
      request: {
        origin: 'A',
        destination: 'B',
        dateTime: new Date().toISOString(),
        alone: true,
        family: false,
        luggage: false,
        comfortPriority: 5,
        timePriority: 5,
        budgetPriority: 5,
        safetyConcern: false,
        maxWalkingDistanceMeters: 800,
        maxExtraMinutes: 20,
      },
      plan: {
        id: 'plan-1',
        title: 'Bus',
        summary: 'Transit',
        originLabel: 'A',
        destinationLabel: 'B',
        routeMode: 'walk_public_transport',
        totalDistanceMeters: 1000,
        totalDurationMinutes: 20,
        totalCo2eKg: 0.1,
        totalCostInr: 20,
        totalWalkMeters: 200,
        moneyComparedToCabInr: 0,
        co2eSavedComparedToCabKg: 0,
        timeComparedToCabMinutes: 0,
        legs: [],
        badges: [],
        recommendationReason: '',
        blockedReasons: [],
        assumptions: [],
        confidence: 'demo',
        source: 'demo',
        weatherSuitability: 'acceptable',
        aqiSuitability: 'acceptable',
        recommendationStatus: 'acceptable',
        createdAt: new Date().toISOString(),
      },
    });
    expect(peekPendingAuthSave()?.label).toBe('Morning commute');
    clearPendingAuthSave();
    expect(peekPendingAuthSave()).toBeNull();
  });
});
