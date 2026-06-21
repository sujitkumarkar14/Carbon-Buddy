import { getRoutesKey } from '../apiKeys';
import { shouldUseMock } from '../googleProxy';
import { buildWaypoint } from './buildWaypoint';
import { DOOR_TO_DOOR_MODES } from './constants';
import { fetchComputeRoute } from './fetchComputeRoute';
import {
  buildDrivePlans,
  buildModePlan,
  buildTransitPlan,
  type SerializedDoorToDoorPlan,
} from './buildPlans';
import type { DoorToDoorRequest } from './validators';

const MAX_WALK_METERS = 3000;

export const computeDoorToDoorRoutes = async (
  input: DoorToDoorRequest,
): Promise<{ plans: SerializedDoorToDoorPlan[]; liveAvailable: boolean }> => {
  if (shouldUseMock() || !getRoutesKey()) return { plans: [], liveAvailable: false };
  const origin = buildWaypoint(input.origin);
  const destination = buildWaypoint(input.destination);
  const departureTime = input.dateTime;
  const results = await Promise.all(
    DOOR_TO_DOOR_MODES.map(async (mode) => ({
      mode,
      route: await fetchComputeRoute(origin, destination, mode, departureTime),
    })),
  );
  const plans: SerializedDoorToDoorPlan[] = [];
  const { originLabel, destinationLabel } = input;
  for (const { mode, route } of results) {
    if (!route) continue;
    if (mode === 'TRANSIT' && route.steps.length > 0)
      plans.push(buildTransitPlan(route, originLabel, destinationLabel));
    if (mode === 'DRIVE') plans.push(...buildDrivePlans(route, originLabel, destinationLabel));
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
  }
  return { plans, liveAvailable: plans.length > 0 };
};
