import { describe, expect, it } from 'vitest';
import {
  cabCo2Kg,
  cabCostInr,
  cycleCo2Kg,
  metersToKm,
  poolingCo2Kg,
  transitCo2Kg,
  walkCo2Kg,
} from '@shared/doorToDoorEmissions';

describe('doorToDoorEmissions', () => {
  it('converts meters to kilometers with two decimal places', () => {
    expect(metersToKm(1500)).toBe(1.5);
  });

  it('returns zero emissions for walk and cycle', () => {
    expect(walkCo2Kg()).toBe(0);
    expect(cycleCo2Kg()).toBe(0);
  });

  it('scales cab and pooling emissions deterministically', () => {
    const meters = 10_000;
    expect(cabCo2Kg(meters)).toBeGreaterThan(0);
    expect(poolingCo2Kg(meters)).toBeLessThan(cabCo2Kg(meters));
    expect(transitCo2Kg(meters)).toBeLessThan(cabCo2Kg(meters));
    expect(cabCostInr(meters)).toBeGreaterThan(0);
  });
});
