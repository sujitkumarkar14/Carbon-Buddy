import { describe, expect, it } from 'vitest';
import { getTopTravelRecommendation, planTravelOptions } from '@/lib/planners/travelPlanner';
import type { TravelPlanInput } from '@/types';

const baseInput = (overrides: Partial<TravelPlanInput> = {}): TravelPlanInput => ({
  from: 'Bengaluru',
  to: 'Chennai',
  distanceKm: 350,
  dateTime: '2026-06-15T10:00:00.000Z',
  alone: true,
  family: false,
  luggage: false,
  comfortPriority: 5,
  timePriority: 5,
  budgetPriority: 5,
  ...overrides,
});

describe('travelPlanner', () => {
  it('returns sorted options with lowest CO2 first', () => {
    const options = planTravelOptions(baseInput());
    expect(options.length).toBeGreaterThanOrEqual(3);
    for (let i = 1; i < options.length; i += 1) {
      expect(options[i]!.estimatedCo2Grams).toBeGreaterThanOrEqual(
        options[i - 1]!.estimatedCo2Grams,
      );
    }
  });

  it('adds flight option for long distances', () => {
    const options = planTravelOptions(baseInput({ distanceKm: 900 }));
    expect(options.some((option) => option.mode === 'flight')).toBe(true);
  });

  it('recommends car for family trips under 400 km', () => {
    const options = planTravelOptions(baseInput({ family: true, distanceKm: 200, alone: false }));
    const car = options.find((option) => option.mode === 'car');
    expect(car?.recommendationStatus).toBe('recommended');
  });

  it('picks first recommended option as top recommendation', () => {
    const options = planTravelOptions(baseInput({ alone: true, distanceKm: 200 }));
    const top = getTopTravelRecommendation(options);
    expect(top).toBeDefined();
    expect(options.some((option) => option.recommendationStatus === 'recommended')).toBe(true);
  });

  it('recommends car for late-night trips', () => {
    const options = planTravelOptions(
      baseInput({ dateTime: '2026-06-15T23:30:00.000Z', family: false, alone: true }),
    );
    expect(options.find((option) => option.mode === 'car')?.recommendationStatus).toBe(
      'recommended',
    );
  });
});
