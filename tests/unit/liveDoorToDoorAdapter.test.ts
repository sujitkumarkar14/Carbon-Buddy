import { describe, expect, it, vi, beforeEach } from 'vitest';
import { LiveRouteFetchError } from '@/lib/google/doorToDoor/fetchLiveRoutes';
import { liveDoorToDoorProvider } from '@/lib/google/adapters/liveDoorToDoor';
import { defaultProfile } from '@/stores/carbonStore';
import { mockAQISnapshot } from '@/lib/google/mocks/mockAqi';

vi.mock('@/lib/google/doorToDoor/fetchLiveRoutes', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/google/doorToDoor/fetchLiveRoutes')>();
  return {
    ...actual,
    fetchLiveDoorToDoorPlans: vi.fn(),
  };
});

import { fetchLiveDoorToDoorPlans } from '@/lib/google/doorToDoor/fetchLiveRoutes';

const request = () => ({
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

const ctx = () => ({
  profile: defaultProfile(),
  weather: {
    temperatureC: 28,
    feelsLikeC: 29,
    rainProbabilityPercent: 10,
    windSpeedKmh: 8,
    forecastWindows: [],
    isDemo: false,
    fetchedAt: new Date().toISOString(),
  },
  aqi: mockAQISnapshot(),
  preferenceWeights: {
    cycling: 5,
    walking: 5,
    publicTransit: 8,
    costSensitivity: 5,
    timeSensitivity: 5,
  },
});

describe('liveDoorToDoorProvider', () => {
  beforeEach(() => {
    vi.mocked(fetchLiveDoorToDoorPlans).mockReset();
  });

  it('returns live-labeled plans when callable succeeds', async () => {
    vi.mocked(fetchLiveDoorToDoorPlans).mockResolvedValue([
      {
        id: 'cab',
        title: 'Cab',
        summary: 'Live',
        originLabel: 'A',
        destinationLabel: 'B',
        routeMode: 'cab',
        totalDistanceMeters: 5000,
        totalDurationMinutes: 20,
        totalCo2eKg: 1,
        totalCostInr: 120,
        totalWalkMeters: 0,
        moneyComparedToCabInr: 0,
        co2eSavedComparedToCabKg: 0,
        timeComparedToCabMinutes: 0,
        legs: [],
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
      },
    ]);
    const plans = await liveDoorToDoorProvider.planRoutes(request(), ctx());
    expect(plans[0]?.source).toBe('live');
    expect(plans[0]?.badges).toContain('Live Google route');
  });

  it('falls back with labeled estimates when live fetch fails', async () => {
    vi.mocked(fetchLiveDoorToDoorPlans).mockRejectedValue(
      new LiveRouteFetchError('ROUTES_NO_TRANSIT'),
    );
    const plans = await liveDoorToDoorProvider.planRoutes(request(), ctx());
    expect(plans.length).toBeGreaterThan(0);
    expect(plans.every((plan) => plan.source === 'fallback')).toBe(true);
    expect(plans.every((plan) => plan.badges.includes('Fallback estimate'))).toBe(true);
    expect(plans[0]?.assumptions[0]).toContain('no transit route');
  });
});
