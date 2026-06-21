import type { AppContext } from '@/types';
import type { DoorToDoorPlan, TravelPlanRequest } from '@/types/doorToDoor';
import { buildMockDoorToDoorPlans } from '@/lib/google/mocks/mockDoorToDoorRoutes';
import {
  rankDoorToDoorPlans,
  getTopDoorToDoorPlan,
} from '@/lib/planners/doorToDoor/doorToDoorRanker';

export const planDoorToDoorRoutes = async (
  request: TravelPlanRequest,
  ctx: AppContext,
): Promise<DoorToDoorPlan[]> => {
  const plans = buildMockDoorToDoorPlans(request, ctx);
  return rankDoorToDoorPlans(plans, request);
};

export { getTopDoorToDoorPlan };
