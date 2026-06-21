import type { ComputeRouteResult } from './fetchComputeRoute';
import type { SerializedDoorToDoorPlan } from './buildPlansTypes';
import { buildSingleLegPlan } from './buildSingleLeg';

export const buildDrivePlans = (
  route: ComputeRouteResult,
  originLabel: string,
  destinationLabel: string,
): SerializedDoorToDoorPlan[] => [
  buildSingleLegPlan(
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
  buildSingleLegPlan(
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
  buildSingleLegPlan(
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
