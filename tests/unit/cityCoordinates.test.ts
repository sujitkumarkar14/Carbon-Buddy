import { describe, expect, it } from 'vitest';
import { applyCityCoordinates, lookupCityCoordinates } from '@shared/cityCoordinates';

describe('cityCoordinates', () => {
  it('resolves Bengaluru aliases', () => {
    const b = lookupCityCoordinates('Bangalore');
    expect(b?.latitude).toBeCloseTo(12.97, 1);
    expect(b?.label).toBe('Bengaluru');
  });

  it('updates profile coordinates when city changes', () => {
    const updated = applyCityCoordinates({
      city: 'Mumbai',
      latitude: 28.6,
      longitude: 77.2,
    });
    expect(updated.latitude).toBeCloseTo(19.076, 2);
    expect(updated.city).toBe('Mumbai');
  });

  it('leaves unknown cities unchanged', () => {
    const profile = { city: 'Smallville', latitude: 1, longitude: 2 };
    expect(applyCityCoordinates(profile)).toEqual(profile);
  });
});
