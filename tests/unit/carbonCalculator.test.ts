import { describe, expect, it } from 'vitest';
import { estimateCommuteCo2 } from '@/lib/carbon/carbonCalculator';

describe('carbonCalculator', () => {
  it('walking commute produces zero tailpipe emissions', () => {
    expect(estimateCommuteCo2('walk', 5)).toBe(0);
  });

  it('cycling commute produces zero tailpipe emissions', () => {
    expect(estimateCommuteCo2('cycle', 8)).toBe(0);
  });
});
