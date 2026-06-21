import { describe, expect, it } from 'vitest';
import {
  applyRejectionLearning,
  getDefaultPreferenceWeights,
} from '@/lib/scoring/rejectionLearning';

describe('rejectionLearning', () => {
  it('too hot lowers cycling score weight', () => {
    const next = applyRejectionLearning(getDefaultPreferenceWeights(), 'too_hot');
    expect(next.cycling).toBeLessThan(getDefaultPreferenceWeights().cycling);
  });

  it('adjusts weights for each rejection reason', () => {
    const base = getDefaultPreferenceWeights();
    expect(applyRejectionLearning(base, 'aqi_too_poor').walking).toBe(base.walking - 1);
    expect(applyRejectionLearning(base, 'too_much_walking').walking).toBe(base.walking - 2);
    expect(applyRejectionLearning(base, 'too_expensive').costSensitivity).toBe(
      base.costSensitivity + 1,
    );
    expect(applyRejectionLearning(base, 'too_slow').timeSensitivity).toBe(base.timeSensitivity + 1);
    expect(applyRejectionLearning(base, 'not_reliable').publicTransit).toBe(base.publicTransit - 1);
  });
});
