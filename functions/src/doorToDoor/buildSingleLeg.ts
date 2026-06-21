import type { ComputeRouteResult } from './fetchComputeRoute';
import type { SerializedDoorToDoorPlan, SerializedRouteLeg } from './buildPlansTypes';
import { singleModeCo2Cost } from './modeCostCo2';
import { sumPlanTotals } from './planTotals';

export const buildSingleLegPlan = (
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
  const { co2, cost } = singleModeCo2Cost(routeMode, meters);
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
    ...sumPlanTotals(legs),
    legs,
    badges,
    assumptions,
    confidence: 'high',
    source: 'live',
    encodedPolyline: route.encodedPolyline,
  };
};
