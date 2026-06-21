import { fetchLiveDoorToDoorPlans } from '@/lib/google/doorToDoor/fetchLiveRoutes';
import { enrichLiveDoorToDoorPlans } from '@/lib/google/doorToDoor/enrichLivePlans';
import { markPlansAsFallback } from '@/lib/google/doorToDoor/markFallback';
import { planDoorToDoorRoutes } from '@/lib/planners/doorToDoor/doorToDoorPlanner';
import { rankDoorToDoorPlans } from '@/lib/planners/doorToDoor/doorToDoorRanker';
import type { DoorToDoorProvider } from '@/lib/google/types/providers';

export const liveDoorToDoorProvider: DoorToDoorProvider = {
  planRoutes: async (request, ctx) => {
    try {
      const livePlans = await fetchLiveDoorToDoorPlans(request);
      const enriched = enrichLiveDoorToDoorPlans(livePlans, request, ctx);
      return rankDoorToDoorPlans(enriched, request);
    } catch (error) {
      console.warn(
        'Live door-to-door routes unavailable; using fallback estimates.',
        error instanceof Error ? error.message : error,
      );
    }
    const fallback = await planDoorToDoorRoutes(request, ctx);
    return rankDoorToDoorPlans(markPlansAsFallback(fallback), request);
  },
};
