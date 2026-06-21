import type { ComputeRouteResult } from './fetchComputeRoute';
import type { SerializedDoorToDoorPlan } from './buildPlansTypes';
import { toSerializedLegs } from './buildSerializedLegs';
import { sumPlanTotals } from './planTotals';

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
    ...sumPlanTotals(legs),
    legs,
    badges: ['Live Google route'],
    assumptions: ['Transit fare estimated; Google may not return fares.'],
    confidence: 'high',
    source: 'live',
    encodedPolyline: route.encodedPolyline,
  };
};
