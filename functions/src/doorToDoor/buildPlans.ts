import {
  cabCo2Kg,
  cabCostInr,
  cycleCo2Kg,
  cycleCostInr,
  ownCarCo2Kg,
  ownCarCostInr,
  poolingCo2Kg,
  poolingCostInr,
  transitCo2Kg,
  transitCostInr,
  twoWheelerCo2Kg,
  twoWheelerCostInr,
  walkCo2Kg,
  walkCostInr,
} from '../shared/doorToDoorEmissions';
import { parseGoogleSteps, type GoogleRouteStep } from '../shared/doorToDoorParse';
import type { ComputeRouteResult } from './fetchComputeRoute';

export interface SerializedRouteLeg {
  id: string;
  mode: string;
  fromName: string;
  toName: string;
  distanceMeters: number;
  durationMinutes: number;
  co2eKg: number;
  costInr: number;
  instruction: string;
  isWeatherSafe: boolean;
  isAqiSafe: boolean;
  confidence: string;
  source: string;
  transit?: {
    stopName: string;
    routeShortName?: string;
    busNumber?: string;
    headsign?: string;
    agencyName?: string;
    departureTime?: string;
    arrivalTime?: string;
    isDemoRoute?: boolean;
  };
}

export interface SerializedDoorToDoorPlan {
  id: string;
  title: string;
  summary: string;
  originLabel: string;
  destinationLabel: string;
  routeMode: string;
  totalDistanceMeters: number;
  totalDurationMinutes: number;
  totalCo2eKg: number;
  totalCostInr: number;
  totalWalkMeters: number;
  legs: SerializedRouteLeg[];
  badges: string[];
  assumptions: string[];
  confidence: string;
  source: string;
  encodedPolyline?: string;
}

const legCo2Cost = (mode: string, meters: number): { co2: number; cost: number } => {
  if (mode === 'bus' || mode === 'transit')
    return { co2: transitCo2Kg(meters), cost: transitCostInr(meters) };
  if (mode === 'walk') return { co2: walkCo2Kg(), cost: walkCostInr() };
  return { co2: 0, cost: 0 };
};

const toSerializedLegs = (
  route: ComputeRouteResult,
  originLabel: string,
  destinationLabel: string,
): SerializedRouteLeg[] => {
  const parsed = parseGoogleSteps(route.steps as GoogleRouteStep[], originLabel, destinationLabel);
  return parsed.map((leg) => {
    const { co2, cost } = legCo2Cost(leg.mode, leg.distanceMeters);
    return {
      ...leg,
      co2eKg: co2,
      costInr: cost,
      isWeatherSafe: true,
      isAqiSafe: true,
      confidence: 'high',
      source: 'live',
      transit:
        leg.mode === 'bus'
          ? {
              stopName: leg.fromName,
              routeShortName: leg.busNumber ?? leg.transitLine,
              busNumber: leg.busNumber,
              headsign: leg.headsign,
              agencyName: leg.agencyName,
              departureTime: leg.departureTime,
              arrivalTime: leg.arrivalTime,
              isDemoRoute: false,
            }
          : undefined,
    };
  });
};

const sumTotals = (legs: SerializedRouteLeg[]) => {
  let totalDistanceMeters = 0;
  let totalDurationMinutes = 0;
  let totalCo2eKg = 0;
  let totalCostInr = 0;
  let totalWalkMeters = 0;
  for (const leg of legs) {
    totalDistanceMeters += leg.distanceMeters;
    totalDurationMinutes += leg.durationMinutes;
    totalCo2eKg += leg.co2eKg;
    totalCostInr += leg.costInr;
    if (leg.mode === 'walk') totalWalkMeters += leg.distanceMeters;
  }
  return {
    totalDistanceMeters,
    totalDurationMinutes,
    totalCo2eKg: Math.round(totalCo2eKg * 1000) / 1000,
    totalCostInr: Math.round(totalCostInr),
    totalWalkMeters,
  };
};

const singleLegPlan = (
  id: string,
  routeMode: string,
  title: string,
  summary: string,
  originLabel: string,
  destinationLabel: string,
  route: ComputeRouteResult,
  badges: string[],
  assumptions: string[],
): SerializedDoorToDoorPlan => {
  const meters = route.distanceMeters;
  const co2 =
    routeMode === 'cab'
      ? cabCo2Kg(meters)
      : routeMode === 'own_car'
        ? ownCarCo2Kg(meters)
        : routeMode === 'pooling'
          ? poolingCo2Kg(meters)
          : routeMode === 'two_wheeler'
            ? twoWheelerCo2Kg(meters)
            : routeMode === 'cycle'
              ? cycleCo2Kg()
              : walkCo2Kg();
  const cost =
    routeMode === 'cab'
      ? cabCostInr(meters)
      : routeMode === 'own_car'
        ? ownCarCostInr(meters)
        : routeMode === 'pooling'
          ? poolingCostInr(meters)
          : routeMode === 'two_wheeler'
            ? twoWheelerCostInr(meters)
            : routeMode === 'cycle'
              ? cycleCostInr()
              : walkCostInr();
  const instruction =
    routeMode === 'pooling'
      ? 'Pooling estimate based on drive route.'
      : `Estimated ${title.toLowerCase()} door-to-door`;
  const legs: SerializedRouteLeg[] = [
    {
      id: `${id}-leg`,
      mode: routeMode,
      fromName: originLabel,
      toName: destinationLabel,
      distanceMeters: meters,
      durationMinutes: route.durationMinutes,
      co2eKg: co2,
      costInr: cost,
      instruction,
      isWeatherSafe: true,
      isAqiSafe: true,
      confidence: 'high',
      source: 'live',
    },
  ];
  return {
    id,
    title,
    summary,
    originLabel,
    destinationLabel,
    routeMode,
    ...sumTotals(legs),
    legs,
    badges,
    assumptions,
    confidence: 'high',
    source: 'live',
    encodedPolyline: route.encodedPolyline,
  };
};

export const buildTransitPlan = (
  route: ComputeRouteResult,
  originLabel: string,
  destinationLabel: string,
): SerializedDoorToDoorPlan => {
  const legs = toSerializedLegs(route, originLabel, destinationLabel);
  return {
    id: 'public_transport',
    title: 'Public transport + walks',
    summary: 'Walk → transit → walk from Google Routes',
    originLabel,
    destinationLabel,
    routeMode: 'walk_public_transport',
    ...sumTotals(legs),
    legs,
    badges: ['Live Google route'],
    assumptions: ['Transit fare estimated; Google may not return fares.'],
    confidence: 'high',
    source: 'live',
    encodedPolyline: route.encodedPolyline,
  };
};

export const buildDrivePlans = (
  route: ComputeRouteResult,
  originLabel: string,
  destinationLabel: string,
): SerializedDoorToDoorPlan[] => [
  singleLegPlan(
    'cab',
    'cab',
    'Cab door-to-door',
    'Fastest door-to-door option',
    originLabel,
    destinationLabel,
    route,
    ['Live Google route', 'Fastest'],
    ['Cab fare estimated from distance.'],
  ),
  singleLegPlan(
    'own_car',
    'own_car',
    'Own car',
    'Drive with parking assumption',
    originLabel,
    destinationLabel,
    route,
    ['Live Google route'],
    ['Fuel and parking estimated.'],
  ),
  singleLegPlan(
    'pooling',
    'pooling',
    'Ride pooling',
    'Shared ride lowers per-person cost',
    originLabel,
    destinationLabel,
    route,
    ['Pooling estimate', 'Live Google route'],
    ['Pooling estimate based on drive route.'],
  ),
];

export const buildModePlan = (
  id: string,
  routeMode: string,
  title: string,
  summary: string,
  route: ComputeRouteResult,
  originLabel: string,
  destinationLabel: string,
): SerializedDoorToDoorPlan =>
  singleLegPlan(
    id,
    routeMode,
    title,
    summary,
    originLabel,
    destinationLabel,
    route,
    ['Live Google route'],
    [],
  );
