import type { RouteLeg } from '@/types/doorToDoor';

const walkLeg = (
  id: string,
  from: string,
  to: string,
  meters: number,
  mins: number,
  weatherSafe: boolean,
  aqiSafe: boolean,
): RouteLeg => ({
  id,
  mode: 'walk',
  fromName: from,
  toName: to,
  distanceMeters: meters,
  durationMinutes: mins,
  co2eKg: 0,
  costInr: 0,
  instruction: `Walk ${meters}m to ${to}`,
  isWeatherSafe: weatherSafe,
  isAqiSafe: aqiSafe,
  confidence: 'demo',
  source: 'demo',
});

const busLeg = (
  id: string,
  from: string,
  to: string,
  meters: number,
  mins: number,
  co2eKg: number,
  costInr: number,
  busNumber: string,
  headsign: string,
): RouteLeg => ({
  id,
  mode: 'bus',
  fromName: from,
  toName: to,
  distanceMeters: meters,
  durationMinutes: mins,
  co2eKg,
  costInr,
  instruction: `Take demo bus ${busNumber} toward ${headsign}`,
  isWeatherSafe: true,
  isAqiSafe: true,
  confidence: 'demo',
  source: 'demo',
  transit: {
    stopName: from,
    busNumber,
    routeShortName: busNumber,
    headsign,
    agencyName: 'BMTC (demo)',
    isDemoRoute: true,
    numberOfStops: 12,
  },
});

const vehicleLeg = (
  id: string,
  mode: RouteLeg['mode'],
  from: string,
  to: string,
  meters: number,
  mins: number,
  co2eKg: number,
  costInr: number,
  label: string,
  weatherSafe = true,
  aqiSafe = true,
): RouteLeg => ({
  id,
  mode,
  fromName: from,
  toName: to,
  distanceMeters: meters,
  durationMinutes: mins,
  co2eKg,
  costInr,
  instruction: label,
  isWeatherSafe: weatherSafe,
  isAqiSafe: aqiSafe,
  confidence: 'demo',
  source: 'demo',
});

export const buildUrbanTransitLegs = (
  origin: string,
  destination: string,
  weatherSafe: boolean,
  aqiSafe: boolean,
): RouteLeg[] => [
  walkLeg('w1', origin, 'Marathahalli Bridge Bus Stop', 450, 6, weatherSafe, aqiSafe),
  busLeg(
    'b1',
    'Marathahalli Bridge Bus Stop',
    'Bellandur Central Stop',
    6200,
    28,
    0.42,
    24,
    '335E',
    'Bellandur',
  ),
  walkLeg('w2', 'Bellandur Central Stop', destination, 350, 5, weatherSafe, aqiSafe),
];

export const buildSiddapuraTransitLegs = (
  origin: string,
  destination: string,
  weatherSafe: boolean,
  aqiSafe: boolean,
): RouteLeg[] => [
  walkLeg('w1', origin, 'Siddapura Main Road Stop', 380, 5, weatherSafe, aqiSafe),
  busLeg(
    'b1',
    'Siddapura Main Road Stop',
    'Bellandur Junction',
    5400,
    24,
    0.37,
    20,
    '500K',
    'Bellandur',
  ),
  walkLeg('w2', 'Bellandur Junction', destination, 420, 6, weatherSafe, aqiSafe),
];

export const buildCabLegs = (origin: string, destination: string, meters: number): RouteLeg[] => [
  vehicleLeg(
    'cab1',
    'cab',
    origin,
    destination,
    meters,
    Math.round(meters / 350),
    (meters / 1000) * 0.21,
    Math.round((meters / 1000) * 18),
    'Door-to-door cab',
  ),
];

export const buildOwnCarLegs = (
  origin: string,
  destination: string,
  meters: number,
): RouteLeg[] => [
  vehicleLeg(
    'car1',
    'own_car',
    origin,
    destination,
    meters,
    Math.round(meters / 400),
    (meters / 1000) * 0.192,
    Math.round((meters / 1000) * 12),
    'Drive your own car (parking assumed)',
  ),
];

export const buildPoolingLegs = (
  origin: string,
  destination: string,
  meters: number,
): RouteLeg[] => [
  vehicleLeg(
    'pool1',
    'pooling',
    origin,
    destination,
    meters,
    Math.round(meters / 320),
    (meters / 1000) * 0.105,
    Math.round((meters / 1000) * 9),
    'Shared ride pooling estimate',
  ),
];

export const buildTwoWheelerLegs = (
  origin: string,
  destination: string,
  meters: number,
  weatherSafe: boolean,
  aqiSafe: boolean,
): RouteLeg[] => [
  vehicleLeg(
    'bike1',
    'two_wheeler',
    origin,
    destination,
    meters,
    Math.round(meters / 280),
    (meters / 1000) * 0.08,
    Math.round((meters / 1000) * 5),
    'Two-wheeler door-to-door',
    weatherSafe,
    aqiSafe,
  ),
];

export const buildIntercityTrainLegs = (origin: string, destination: string): RouteLeg[] => [
  vehicleLeg(
    't1',
    'cab',
    origin,
    `${origin} railway station`,
    8000,
    25,
    1.68,
    140,
    'Cab/auto to station (demo)',
  ),
  busLeg(
    'train1',
    `${origin} railway station`,
    `${destination} railway station`,
    140000,
    150,
    5.74,
    280,
    'Train',
    destination,
  ),
  vehicleLeg(
    't2',
    'cab',
    `${destination} railway station`,
    destination,
    6000,
    20,
    1.26,
    110,
    'Last-mile cab/auto (demo)',
  ),
];
