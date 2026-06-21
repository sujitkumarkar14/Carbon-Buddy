import type { ComputeRouteResult } from './fetchComputeRoute';
import type { SerializedDoorToDoorPlan } from './buildPlansTypes';
import { buildSingleLegPlan } from './buildSingleLeg';

export const buildModePlan = (
  id: string,
  routeMode: string,
  title: string,
  summary: string,
  route: ComputeRouteResult,
  originLabel: string,
  destinationLabel: string,
): SerializedDoorToDoorPlan =>
  buildSingleLegPlan(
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
