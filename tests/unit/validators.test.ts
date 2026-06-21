import { describe, expect, it } from 'vitest';
import { parseCarbonProfile } from '@/lib/validation/validators';

describe('validators', () => {
  it('invalid profile input is rejected', () => {
    const result = parseCarbonProfile({ city: 'X' });
    expect(result.success).toBe(false);
  });
});
