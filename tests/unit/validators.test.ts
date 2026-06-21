import { describe, expect, it } from 'vitest';
import {
  parseCarbonProfile,
  parseSavedTravelPlan,
  parseTravelPlanRequest,
} from '@/lib/validation/validators';

const validTravelPlan = {
  planId: 'plan-1',
  userId: 'user-a',
  label: 'Daily commute',
  origin: 'HSR Layout',
  destination: 'MG Road',
  departureTime: new Date().toISOString(),
  recurrence: 'daily' as const,
  selectedRouteMode: 'public_transport' as const,
  selectedPlan: { id: 'public_transport', title: 'Metro' },
  notificationPreference: 'preview_only' as const,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('validators', () => {
  it('invalid profile input is rejected', () => {
    const result = parseCarbonProfile({ city: 'X' });
    expect(result.success).toBe(false);
  });

  it('accepts each allowed saved travel route mode', () => {
    const modes = [
      'cab',
      'own_car',
      'two_wheeler',
      'pooling',
      'public_transport',
      'walk_public_transport',
      'walk',
      'cycle',
    ] as const;
    for (const selectedRouteMode of modes) {
      expect(parseSavedTravelPlan({ ...validTravelPlan, selectedRouteMode }).success).toBe(true);
    }
  });

  it('rejects invalid saved travel route mode', () => {
    expect(
      parseSavedTravelPlan({ ...validTravelPlan, selectedRouteMode: 'helicopter' }).success,
    ).toBe(false);
  });

  it('rejects travel planner requests with identical origin and destination', () => {
    const parsed = parseTravelPlanRequest({
      origin: 'Same',
      destination: 'same',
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
    });
    expect(parsed.success).toBe(false);
  });
});
