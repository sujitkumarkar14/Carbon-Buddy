import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LiveRouteFetchError,
  fetchLiveDoorToDoorPlans,
} from '@/lib/google/doorToDoor/fetchLiveRoutes';
import type { TravelPlanRequest } from '@/types/doorToDoor';

vi.mock('@/lib/firebase/callable', () => ({
  callFunction: vi.fn(),
}));

import { callFunction } from '@/lib/firebase/callable';

const request = (): TravelPlanRequest => ({
  origin: 'HSR Layout',
  destination: 'MG Road',
  dateTime: new Date().toISOString(),
  alone: true,
  family: false,
  luggage: false,
  comfortPriority: 5,
  timePriority: 5,
  budgetPriority: 5,
  safetyConcern: false,
  maxWalkingDistanceMeters: 1000,
  maxExtraMinutes: 20,
});

const livePlan = {
  id: 'cab',
  title: 'Cab',
  summary: 'Door to door',
  originLabel: 'HSR Layout',
  destinationLabel: 'MG Road',
  routeMode: 'cab',
  totalDistanceMeters: 5000,
  totalDurationMinutes: 20,
  totalCo2eKg: 1.1,
  totalCostInr: 120,
  totalWalkMeters: 0,
  legs: [
    {
      id: 'leg-1',
      mode: 'cab',
      fromName: 'HSR Layout',
      toName: 'MG Road',
      distanceMeters: 5000,
      durationMinutes: 20,
      co2eKg: 1.1,
      costInr: 120,
      instruction: 'Head north',
      isWeatherSafe: true,
      isAqiSafe: true,
      confidence: 'high',
      source: 'live',
    },
  ],
  badges: ['Live Google route'],
  assumptions: [],
  confidence: 'high',
  source: 'live',
};

describe('fetchLiveDoorToDoorPlans', () => {
  beforeEach(() => {
    vi.mocked(callFunction).mockReset();
  });

  it('returns parsed live plans when callable succeeds', async () => {
    vi.mocked(callFunction).mockResolvedValue({
      plans: [livePlan],
      liveAvailable: true,
    });
    const plans = await fetchLiveDoorToDoorPlans(request());
    expect(plans).toHaveLength(1);
    expect(plans[0]?.source).toBe('live');
    expect(plans[0]?.legs[0]?.instruction).toBe('Head north');
  });

  it('throws categorized error when callable reports failure', async () => {
    vi.mocked(callFunction).mockResolvedValue({
      plans: [],
      liveAvailable: false,
      error: 'No route',
      errorCategory: 'ROUTES_NO_TRANSIT',
    });
    await expect(fetchLiveDoorToDoorPlans(request())).rejects.toBeInstanceOf(LiveRouteFetchError);
    await expect(fetchLiveDoorToDoorPlans(request())).rejects.toMatchObject({
      category: 'ROUTES_NO_TRANSIT',
    });
  });

  it('defaults unknown error categories to ROUTES_NO_ROUTE', async () => {
    vi.mocked(callFunction).mockResolvedValue({
      plans: [],
      liveAvailable: false,
      error: 'fail',
      errorCategory: 'NOT_REAL',
    });
    await expect(fetchLiveDoorToDoorPlans(request())).rejects.toMatchObject({
      category: 'ROUTES_NO_ROUTE',
    });
  });
});
