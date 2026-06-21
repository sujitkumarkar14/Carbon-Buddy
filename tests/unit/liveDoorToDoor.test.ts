import { describe, expect, it } from 'vitest';
import { markPlansAsFallback, fallbackUserMessage } from '@/lib/google/doorToDoor/markFallback';
import { enrichLiveDoorToDoorPlans } from '@/lib/google/doorToDoor/enrichLivePlans';
import { defaultProfile } from '@/stores/carbonStore';
import { mockAQISnapshot } from '@/lib/google/mocks/mockAqi';
import type { DoorToDoorPlan } from '@/types/doorToDoor';

const basePlan = (overrides: Partial<DoorToDoorPlan> = {}): DoorToDoorPlan => ({
  id: 'public_transport',
  title: 'Public transport',
  summary: 'Transit',
  originLabel: 'A',
  destinationLabel: 'B',
  routeMode: 'walk_public_transport',
  totalDistanceMeters: 7000,
  totalDurationMinutes: 40,
  totalCo2eKg: 0.4,
  totalCostInr: 24,
  totalWalkMeters: 800,
  moneyComparedToCabInr: 0,
  co2eSavedComparedToCabKg: 0,
  timeComparedToCabMinutes: 0,
  legs: [
    {
      id: 'w1',
      mode: 'walk',
      fromName: 'A',
      toName: 'Stop',
      distanceMeters: 400,
      durationMinutes: 6,
      co2eKg: 0,
      costInr: 0,
      instruction: 'Walk',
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
  ...overrides,
});

describe('live door-to-door helpers', () => {
  it('labels fallback plans clearly when live call fails', () => {
    const [plan] = markPlansAsFallback([basePlan({ source: 'demo' })]);
    expect(plan?.source).toBe('fallback');
    expect(plan?.badges).toContain('Fallback estimate');
    expect(fallbackUserMessage).toContain('fallback estimate');
  });

  it('ranks public transport higher when weather and AQI are safe', () => {
    const cab = basePlan({
      id: 'cab',
      routeMode: 'cab',
      totalCo2eKg: 1.5,
      totalCostInr: 130,
      totalDurationMinutes: 25,
    });
    const pt = basePlan({ timeComparedToCabMinutes: 10 });
    const enriched = enrichLiveDoorToDoorPlans(
      [cab, pt],
      {
        origin: 'A',
        destination: 'B',
        dateTime: new Date().toISOString(),
        alone: true,
        family: false,
        luggage: false,
        comfortPriority: 5,
        timePriority: 4,
        budgetPriority: 7,
        safetyConcern: false,
        maxWalkingDistanceMeters: 1000,
        maxExtraMinutes: 30,
      },
      {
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
        aqi: { ...mockAQISnapshot(), aqi: 80 },
        preferenceWeights: {
          cycling: 5,
          walking: 5,
          publicTransit: 8,
          costSensitivity: 5,
          timeSensitivity: 5,
        },
      },
    );
    const rankedPt = enriched.find((p) => p.routeMode === 'walk_public_transport');
    expect(rankedPt?.recommendationStatus).not.toBe('not_recommended');
  });

  it('blocks long walking when AQI is high', () => {
    const cab = basePlan({
      id: 'cab',
      routeMode: 'cab',
      totalCo2eKg: 2,
      totalCostInr: 150,
      totalDurationMinutes: 20,
    });
    const walk = basePlan({
      id: 'walk',
      routeMode: 'walk',
      totalWalkMeters: 2500,
      legs: [{ ...basePlan().legs[0]!, mode: 'walk', distanceMeters: 2500, isAqiSafe: false }],
    });
    const enriched = enrichLiveDoorToDoorPlans(
      [cab, walk],
      {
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
        maxWalkingDistanceMeters: 1000,
        maxExtraMinutes: 20,
      },
      {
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
        aqi: { ...mockAQISnapshot(), aqi: 220 },
        preferenceWeights: {
          cycling: 5,
          walking: 5,
          publicTransit: 5,
          costSensitivity: 5,
          timeSensitivity: 5,
        },
      },
    );
    const walkPlan = enriched.find((p) => p.routeMode === 'walk');
    expect(walkPlan?.blockedReasons.length).toBeGreaterThan(0);
  });

  it('blocks public transport transfers for family trips with luggage', () => {
    const pt = basePlan({ routeMode: 'public_transport' });
    const enriched = enrichLiveDoorToDoorPlans(
      [pt],
      {
        origin: 'A',
        destination: 'B',
        dateTime: new Date().toISOString(),
        alone: false,
        family: true,
        luggage: true,
        comfortPriority: 5,
        timePriority: 5,
        budgetPriority: 5,
        safetyConcern: false,
        maxWalkingDistanceMeters: 1000,
        maxExtraMinutes: 20,
      },
      {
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
      },
    );
    expect(enriched[0]?.blockedReasons).toContain('Family with luggage makes transfers harder');
  });

  it('adds walking preference badges and compares plans to cab baseline', () => {
    const cab = basePlan({
      id: 'cab',
      routeMode: 'cab',
      totalCo2eKg: 2,
      totalCostInr: 200,
      totalDurationMinutes: 25,
    });
    const walkPt = basePlan({
      totalWalkMeters: 1500,
      totalCo2eKg: 0.2,
      totalCostInr: 30,
      totalDurationMinutes: 40,
    });
    const enriched = enrichLiveDoorToDoorPlans(
      [cab, walkPt],
      {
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
        maxWalkingDistanceMeters: 500,
        maxExtraMinutes: 20,
      },
      {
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
      },
    );
    const pt = enriched.find((plan) => plan.routeMode === 'walk_public_transport');
    expect(pt?.badges).toContain('Walking exceeds preference');
    expect(pt?.moneyComparedToCabInr).toBeGreaterThan(0);
  });
});
