import { describe, expect, it, vi, afterEach } from 'vitest';
import { geolocationStatusMessage, requestHighAccuracyLocation } from '@/lib/maps/geolocation';
import { parseTravelPlanRequest } from '@/lib/validation/validators';

describe('geolocation', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns safe message when permission denied', async () => {
    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: (_ok: PositionCallback, err: PositionErrorCallback) =>
          err({
            code: 1,
            message: 'denied',
            PERMISSION_DENIED: 1,
            POSITION_UNAVAILABLE: 2,
            TIMEOUT: 3,
          }),
      },
    });
    await expect(requestHighAccuracyLocation()).rejects.toThrow('denied');
    expect(geolocationStatusMessage('denied')).toContain('permission denied');
  });

  it('treats unavailable hardware as unavailable', async () => {
    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: (_ok: PositionCallback, err: PositionErrorCallback) =>
          err({
            code: 2,
            message: 'unavailable',
            PERMISSION_DENIED: 1,
            POSITION_UNAVAILABLE: 2,
            TIMEOUT: 3,
          }),
      },
    });
    await expect(requestHighAccuracyLocation()).rejects.toThrow('unavailable');
    expect(geolocationStatusMessage('unavailable')).toContain('unavailable');
  });

  it('rejects when geolocation is not supported', async () => {
    vi.stubGlobal('navigator', {});
    await expect(requestHighAccuracyLocation()).rejects.toThrow('unavailable');
  });

  it('validates origin and destination must differ', () => {
    const parsed = parseTravelPlanRequest({
      origin: 'Same Place',
      destination: 'same place',
      dateTime: new Date().toISOString(),
      alone: true,
      family: false,
      luggage: false,
      comfortPriority: 5,
      timePriority: 5,
      budgetPriority: 5,
      safetyConcern: false,
      maxWalkingDistanceMeters: 800,
      maxExtraMinutes: 20,
    });
    expect(parsed.success).toBe(false);
  });
});
