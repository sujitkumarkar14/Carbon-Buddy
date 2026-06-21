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
});
