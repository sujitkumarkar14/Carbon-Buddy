import { describe, expect, it } from 'vitest';
import { defaultProfile } from '@/stores/carbonStore';
import { mockAQISnapshot } from '@/lib/google/mocks/mockAqi';
import { mockWeatherProvider } from '@/lib/google/mocks/mockWeather';
import { planDoorToDoorRoutes } from '@/lib/planners/doorToDoor/doorToDoorPlanner';
import { buildMockDoorToDoorPlans } from '@/lib/google/mocks/mockDoorToDoorRoutes';
import { parseTravelPlanRequest } from '@/lib/validation/validators';
import { userTravelPlanDoc } from '@/lib/firebase/paths';

const baseRequest = {
  origin: 'Spectra Raaya, Siddapura',
  destination: 'Google Ananta, Bellandur',
  dateTime: new Date().toISOString(),
  alone: true,
  family: false,
  luggage: false,
  comfortPriority: 5,
  timePriority: 6,
  budgetPriority: 7,
  safetyConcern: false,
  maxWalkingDistanceMeters: 1000,
  maxExtraMinutes: 25,
};

describe('door-to-door planner', () => {
  it('returns public transport and cab alternatives', async () => {
    const profile = defaultProfile();
    const weather = await mockWeatherProvider.getSnapshot(profile.latitude, profile.longitude);
    const plans = await planDoorToDoorRoutes(baseRequest, {
      profile,
      weather,
      aqi: mockAQISnapshot(),
      preferenceWeights: {
        cycling: 5,
        walking: 5,
        publicTransit: 7,
        costSensitivity: 5,
        timeSensitivity: 5,
      },
    });
    expect(plans.length).toBeGreaterThanOrEqual(4);
    expect(plans.some((p) => p.routeMode === 'cab')).toBe(true);
    expect(plans.some((p) => p.routeMode === 'walk_public_transport')).toBe(true);
  });

  it('public transport plan includes walk → bus → walk legs', () => {
    const profile = defaultProfile();
    const plans = buildMockDoorToDoorPlans(baseRequest, {
      profile,
      weather: {
        temperatureC: 28,
        feelsLikeC: 30,
        rainProbabilityPercent: 10,
        windSpeedKmh: 8,
        forecastWindows: [],
        isDemo: true,
        fetchedAt: new Date().toISOString(),
      },
      aqi: { ...mockAQISnapshot(), aqi: 90 },
      preferenceWeights: {
        cycling: 5,
        walking: 5,
        publicTransit: 7,
        costSensitivity: 5,
        timeSensitivity: 5,
      },
    });
    const pt = plans.find((p) => p.routeMode === 'walk_public_transport');
    expect(pt?.legs.length).toBeGreaterThanOrEqual(3);
    expect(pt?.legs[0]?.mode).toBe('walk');
    expect(pt?.legs.some((l) => l.mode === 'bus')).toBe(true);
  });

  it('family with luggage blocks public transport recommendation', () => {
    const profile = defaultProfile();
    const plans = buildMockDoorToDoorPlans(
      { ...baseRequest, family: true, luggage: true },
      {
        profile,
        weather: {
          temperatureC: 28,
          feelsLikeC: 30,
          rainProbabilityPercent: 10,
          windSpeedKmh: 8,
          forecastWindows: [],
          isDemo: true,
          fetchedAt: new Date().toISOString(),
        },
        aqi: mockAQISnapshot(),
        preferenceWeights: {
          cycling: 5,
          walking: 5,
          publicTransit: 7,
          costSensitivity: 5,
          timeSensitivity: 5,
        },
      },
    );
    const pt = plans.find((p) => p.routeMode === 'walk_public_transport');
    expect(pt?.recommendationStatus).toBe('not_recommended');
  });

  it('rejects invalid origin/destination in validator', () => {
    const parsed = parseTravelPlanRequest({ ...baseRequest, origin: 'a' });
    expect(parsed.success).toBe(false);
  });

  it('generates user-scoped travel plan paths only', () => {
    expect(userTravelPlanDoc('uid-1', 'plan-1')).toBe('users/uid-1/travelPlans/plan-1');
  });
});
