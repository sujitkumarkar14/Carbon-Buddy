import { describe, expect, it } from 'vitest';
import { explainDoorToDoorPlan } from '@/lib/planners/doorToDoor/doorToDoorExplain';
import type { DoorToDoorPlan, TravelPlanRequest } from '@/types/doorToDoor';

const plan = (overrides: Partial<DoorToDoorPlan> = {}): DoorToDoorPlan => ({
  id: 'public_transport',
  title: 'Metro',
  summary: 'Transit',
  originLabel: 'A',
  destinationLabel: 'B',
  routeMode: 'public_transport',
  totalDistanceMeters: 5000,
  totalDurationMinutes: 30,
  totalCo2eKg: 0.3,
  totalCostInr: 30,
  totalWalkMeters: 400,
  moneyComparedToCabInr: 0,
  co2eSavedComparedToCabKg: 0,
  timeComparedToCabMinutes: 0,
  legs: [],
  badges: [],
  recommendationReason: 'Lowest emissions for this trip.',
  blockedReasons: [],
  assumptions: [],
  confidence: 'high',
  source: 'fallback',
  weatherSuitability: 'recommended',
  aqiSuitability: 'recommended',
  recommendationStatus: 'recommended',
  createdAt: new Date().toISOString(),
  ...overrides,
});

const request = (overrides: Partial<TravelPlanRequest> = {}): TravelPlanRequest => ({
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
  ...overrides,
});

describe('doorToDoorExplain', () => {
  it('explains public transport choice with weather and solo context', () => {
    const text = explainDoorToDoorPlan(plan(), request({ alone: true }));
    expect(text).toContain('travelling solo');
    expect(text).toContain('public transport');
    expect(text).toContain('Lowest emissions');
  });

  it('mentions cab trade-offs when route mode is cab', () => {
    const text = explainDoorToDoorPlan(
      plan({ routeMode: 'cab' }),
      request({ family: true, luggage: true }),
    );
    expect(text).toContain('family and luggage');
    expect(text).toContain('cab is fastest');
  });

  it('mentions pooling and blocked weather or AQI contexts', () => {
    const pooling = explainDoorToDoorPlan(plan({ routeMode: 'pooling' }), request());
    expect(pooling).toContain('pooling splits cost');

    const poorAir = explainDoorToDoorPlan(
      plan({ aqiSuitability: 'not_recommended' }),
      request({ alone: false, family: true }),
    );
    expect(poorAir).toContain('air quality limits');

    const rainy = explainDoorToDoorPlan(plan({ weatherSuitability: 'not_recommended' }), request());
    expect(rainy).toContain('heat or rain');
  });
});
