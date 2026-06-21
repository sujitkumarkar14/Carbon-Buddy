import { describe, expect, it } from 'vitest';
import { toCallablePlace } from '@/lib/google/doorToDoor/callableTypes';

describe('callableTypes', () => {
  it('prefers lat/lng when place coordinates exist', () => {
    expect(toCallablePlace('Home', { label: 'Home', lat: 12.97, lng: 77.59 })).toEqual({
      latLng: { lat: 12.97, lng: 77.59 },
      text: 'Home',
    });
  });

  it('uses placeId when coordinates are missing', () => {
    expect(toCallablePlace('Office', { label: 'Office', placeId: 'abc123' })).toEqual({
      placeId: 'abc123',
      text: 'Office',
    });
  });

  it('falls back to label text only', () => {
    expect(toCallablePlace('MG Road')).toEqual({ text: 'MG Road' });
  });
});
