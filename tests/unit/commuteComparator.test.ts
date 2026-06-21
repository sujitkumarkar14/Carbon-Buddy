import { describe, expect, it } from 'vitest';
import { compareCommuteOptions } from '@/lib/planners/commuteComparator';
import { mockAQISnapshot } from '@/lib/google/mocks/mockAqi';
import { mockWeatherSnapshot } from '@/lib/google/mocks/mockWeather';
import { defaultProfile } from '@/stores/carbonStore';

describe('commuteComparator', () => {
  it('orders low-carbon modes with lower CO2e', () => {
    const profile = defaultProfile();
    const ctx = {
      weather: mockWeatherSnapshot(profile.latitude, profile.longitude),
      aqi: mockAQISnapshot(),
      profile,
      preferenceWeights: {
        cycling: 5,
        walking: 5,
        publicTransit: 6,
        costSensitivity: 5,
        timeSensitivity: 5,
      },
    };
    const options = compareCommuteOptions(
      {
        origin: 'Home',
        destination: 'Office',
        distanceKm: 10,
        dateTime: new Date().toISOString(),
        alone: true,
        family: false,
        luggage: false,
        timePriority: 5,
        budgetPriority: 5,
      },
      ctx,
    );
    const cycle = options.find((o) => o.mode === 'cycle');
    const car = options.find((o) => o.mode === 'car');
    expect(cycle?.estimatedCo2Grams).toBeLessThan(car?.estimatedCo2Grams ?? 9999);
  });

  it('blocks transit when travelling with family and luggage', () => {
    const profile = defaultProfile();
    const ctx = {
      weather: mockWeatherSnapshot(profile.latitude, profile.longitude),
      aqi: mockAQISnapshot(),
      profile,
      preferenceWeights: {
        cycling: 5,
        walking: 5,
        publicTransit: 6,
        costSensitivity: 5,
        timeSensitivity: 5,
      },
    };
    const options = compareCommuteOptions(
      {
        origin: 'Home',
        destination: 'Office',
        distanceKm: 10,
        dateTime: new Date().toISOString(),
        alone: false,
        family: true,
        luggage: true,
        timePriority: 5,
        budgetPriority: 5,
      },
      ctx,
    );
    expect(options.find((option) => option.mode === 'metro')?.recommendationStatus).toBe(
      'not_recommended',
    );
  });

  it('blocks outdoor modes in extreme heat and poor air', () => {
    const profile = defaultProfile();
    const ctx = {
      weather: { ...mockWeatherSnapshot(profile.latitude, profile.longitude), temperatureC: 40 },
      aqi: { ...mockAQISnapshot(), aqi: 220 },
      profile,
      preferenceWeights: {
        cycling: 5,
        walking: 5,
        publicTransit: 6,
        costSensitivity: 5,
        timeSensitivity: 5,
      },
    };
    const options = compareCommuteOptions(
      {
        origin: 'Home',
        destination: 'Office',
        distanceKm: 10,
        dateTime: new Date().toISOString(),
        alone: true,
        family: false,
        luggage: false,
        timePriority: 5,
        budgetPriority: 5,
      },
      ctx,
    );
    expect(options.find((option) => option.mode === 'cycle')?.recommendationStatus).toBe(
      'not_recommended',
    );
    expect(options.find((option) => option.mode === 'two_wheeler')?.recommendationStatus).toBe(
      'not_recommended',
    );
    expect(options.find((option) => option.mode === 'walk_metro')?.recommendationStatus).toBe(
      'not_recommended',
    );
    expect(options.find((option) => option.mode === 'bike_metro')?.recommendationStatus).toBe(
      'not_recommended',
    );
  });
});
