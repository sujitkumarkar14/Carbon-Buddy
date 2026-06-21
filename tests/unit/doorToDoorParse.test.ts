import { describe, expect, it } from 'vitest';
import { parseGoogleStepToLeg, parseGoogleSteps } from '@shared/doorToDoorParse';

const transitResponse = [
  {
    travelMode: 'WALK',
    distanceMeters: 450,
    staticDuration: '360s',
    navigationInstruction: { instructions: 'Walk to Marathahalli Bridge Bus Stop' },
  },
  {
    travelMode: 'TRANSIT',
    distanceMeters: 6200,
    staticDuration: '1680s',
    transitDetails: {
      headsign: 'Bellandur',
      transitLine: { nameShort: '335E', agencies: [{ name: 'BMTC' }] },
      departureStop: { name: 'Marathahalli Bridge Bus Stop' },
      arrivalStop: { name: 'Bellandur Central Stop' },
    },
  },
  {
    travelMode: 'WALK',
    distanceMeters: 350,
    staticDuration: '300s',
    navigationInstruction: { instructions: 'Walk to Google Ananta' },
  },
];

describe('doorToDoorParse', () => {
  it('parses walk → transit → walk shape from Google response', () => {
    const legs = parseGoogleSteps(transitResponse, 'Origin', 'Destination');
    expect(legs).toHaveLength(3);
    expect(legs[0]?.mode).toBe('walk');
    expect(legs[1]?.mode).toBe('bus');
    expect(legs[2]?.mode).toBe('walk');
    expect(legs[1]?.instruction).toContain('335E');
  });

  it('does not invent bus number when provider omits line short name', () => {
    const leg = parseGoogleStepToLeg(
      {
        travelMode: 'TRANSIT',
        distanceMeters: 1000,
        staticDuration: '600s',
        transitDetails: {
          headsign: 'City',
          departureStop: { name: 'A' },
          arrivalStop: { name: 'B' },
        },
      },
      0,
      'Origin',
      'Destination',
    );
    expect(leg.busNumber).toBeUndefined();
    expect(leg.instruction).toContain('transit');
  });

  it('replaces non-Latin stop names with English fallbacks', () => {
    const leg = parseGoogleStepToLeg(
      {
        travelMode: 'WALK',
        distanceMeters: 200,
        staticDuration: '180s',
        navigationInstruction: { instructions: 'Walk to মারাঠাহাল্লি' },
      },
      0,
      'Origin',
      'Destination',
    );
    expect(leg.instruction).toBe('Walk 200 m to Destination');
  });
});
