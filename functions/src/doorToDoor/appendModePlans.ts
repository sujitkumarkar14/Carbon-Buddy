import type { SerializedDoorToDoorPlan } from './buildPlansTypes';
import { buildDrivePlans, buildModePlan, buildTransitPlan } from './buildPlans';
import type { ComputeRouteResult } from './fetchComputeRoute';

const MAX_WALK_METERS = 3000;

export const appendModePlans = (
  plans: SerializedDoorToDoorPlan[],
  mode: string,
  route: ComputeRouteResult,
  originLabel: string,
  destinationLabel: string,
): void => {
  if (mode === 'TRANSIT' && route.steps.length > 0) {
    plans.push(buildTransitPlan(route, originLabel, destinationLabel));
    return;
  }
  if (mode === 'DRIVE') {
    plans.push(...buildDrivePlans(route, originLabel, destinationLabel));
    return;
  }
  if (mode === 'TWO_WHEELER') {
    plans.push(
      buildModePlan(
        'two_wheeler',
        'two_wheeler',
        'Two-wheeler',
        'Faster than bus with moderate emissions',
        route,
        originLabel,
        destinationLabel,
      ),
    );
    return;
  }
  if (mode === 'WALK' && route.distanceMeters <= MAX_WALK_METERS) {
    plans.push(
      buildModePlan(
        'walk',
        'walk',
        'Walk',
        'Zero-emission if distance is short',
        route,
        originLabel,
        destinationLabel,
      ),
    );
    return;
  }
  if (mode === 'BICYCLE') {
    plans.push(
      buildModePlan(
        'cycle',
        'cycle',
        'Cycle',
        'Low-carbon if path quality allows',
        route,
        originLabel,
        destinationLabel,
      ),
    );
  }
};
