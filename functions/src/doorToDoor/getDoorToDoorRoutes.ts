import { getRoutesKey } from '../apiKeys';
import { shouldUseMock } from '../googleProxy';
import { buildWaypoint } from './buildWaypoint';
import { DOOR_TO_DOOR_MODES } from './constants';
import { fetchComputeRoute } from './fetchComputeRoute';
import { appendModePlans } from './appendModePlans';
import { type SerializedDoorToDoorPlan } from './buildPlans';
import type { DoorToDoorRequest } from './validators';
import type { RouteErrorCategory } from '../shared/routeErrorCategories';

export const computeDoorToDoorRoutes = async (
  input: DoorToDoorRequest,
  requestId?: string,
): Promise<{
  plans: SerializedDoorToDoorPlan[];
  liveAvailable: boolean;
  errorCategory?: RouteErrorCategory;
}> => {
  if (shouldUseMock() || !getRoutesKey()) {
    return { plans: [], liveAvailable: false, errorCategory: 'ROUTES_KEY_MISSING' };
  }

  const origin = buildWaypoint(input.origin);
  const destination = buildWaypoint(input.destination);
  const { originLabel, destinationLabel } = input;
  const plans: SerializedDoorToDoorPlan[] = [];
  let lastCategory: RouteErrorCategory | undefined;

  for (const mode of DOOR_TO_DOOR_MODES) {
    const result = await fetchComputeRoute(origin, destination, mode, input.dateTime, requestId);
    if (!result.ok) {
      lastCategory = result.category;
      continue;
    }
    appendModePlans(plans, mode, result.route, originLabel, destinationLabel);
  }

  return {
    plans,
    liveAvailable: plans.length > 0,
    errorCategory: plans.length > 0 ? undefined : (lastCategory ?? 'ROUTES_NO_ROUTE'),
  };
};
