import { beforeEach, describe, expect, it, vi } from 'vitest';
import { planTravelOptionsLive } from '@/lib/planners/travelPlannerLive';
import type { TravelPlanInput } from '@/types';

vi.mock('@/lib/config/config', () => ({
  config: {
    isFirebaseConfigured: vi.fn(() => true),
    useMockProviders: false,
  },
}));

vi.mock('@/lib/firebase/callable', () => ({
  callFunction: vi.fn(),
}));

import { callFunction } from '@/lib/firebase/callable';
import { config } from '@/lib/config/config';

const input = (): TravelPlanInput => ({
  from: 'Bengaluru',
  to: 'Mysuru',
  distanceKm: 150,
  dateTime: '2026-06-15T10:00:00.000Z',
  alone: true,
  family: false,
  luggage: false,
  comfortPriority: 5,
  timePriority: 5,
  budgetPriority: 5,
});

describe('travelPlannerLive', () => {
  beforeEach(() => {
    vi.mocked(callFunction).mockReset();
    Object.defineProperty(config, 'useMockProviders', { value: false, configurable: true });
  });

  it('returns deterministic demo options when mock providers are enabled', async () => {
    Object.defineProperty(config, 'useMockProviders', { value: true, configurable: true });
    const options = await planTravelOptionsLive(input());
    expect(options.every((option) => option.isDemo)).toBe(true);
    expect(callFunction).not.toHaveBeenCalled();
  });

  it('merges live minutes when callable returns non-demo routes', async () => {
    vi.mocked(callFunction).mockResolvedValue({
      isDemo: false,
      routes: [{ mode: 'car', estimatedMinutes: 95, distanceKm: 150 }],
    });
    const options = await planTravelOptionsLive(input());
    const car = options.find((option) => option.mode === 'car');
    expect(car?.estimatedMinutes).toBe(95);
    expect(car?.isDemo).toBe(false);
    expect(car?.notes).toContain('Google Maps');
  });

  it('falls back to deterministic options when callable throws', async () => {
    vi.mocked(callFunction).mockRejectedValue(new Error('network'));
    const options = await planTravelOptionsLive(input());
    expect(options.length).toBeGreaterThan(0);
    expect(options.every((option) => option.isDemo)).toBe(true);
  });
});
