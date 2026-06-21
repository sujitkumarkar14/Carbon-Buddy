import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MapPickerStatus } from '@/components/maps/MapPickerStatus';

describe('MapPickerStatus', () => {
  it('shows fallback copy when the Maps API key is missing', () => {
    render(
      <MapPickerStatus
        origin={{ label: 'Origin' }}
        destination={{ label: 'Destination' }}
        mapsKeyMissing
        mapError=""
        statusText=""
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Interactive map unavailable');
  });

  it('alerts when origin and destination are the same place', () => {
    render(
      <MapPickerStatus
        origin={{ label: 'MG Road', lat: 12.97, lng: 77.6 }}
        destination={{ label: 'mg road', lat: 12.97, lng: 77.6 }}
        mapsKeyMissing={false}
        mapError=""
        statusText=""
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('must be different');
  });
});
