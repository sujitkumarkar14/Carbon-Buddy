import {
  fetchLiveDoorToDoorPlans,
  LiveRouteFetchError,
} from '@/lib/google/doorToDoor/fetchLiveRoutes';
import { enrichLiveDoorToDoorPlans } from '@/lib/google/doorToDoor/enrichLivePlans';
import { markPlansAsFallback } from '@/lib/google/doorToDoor/markFallback';
import { planDoorToDoorRoutes } from '@/lib/planners/doorToDoor/doorToDoorPlanner';
import { rankDoorToDoorPlans } from '@/lib/planners/doorToDoor/doorToDoorRanker';
import type { DoorToDoorProvider } from '@/lib/google/types/providers';

export const liveDoorToDoorProvider: DoorToDoorProvider = {
  planRoutes: async (request, ctx) => {
    let errorCategory: LiveRouteFetchError['category'] | undefined;
    try {
      const livePlans = await fetchLiveDoorToDoorPlans(request);
      const enriched = enrichLiveDoorToDoorPlans(livePlans, request, ctx);
      return rankDoorToDoorPlans(enriched, request);
    } catch (error) {
      if (error instanceof LiveRouteFetchError) {
        errorCategory = error.category;
      }
    }
    const fallback = await planDoorToDoorRoutes(request, ctx);
    return rankDoorToDoorPlans(markPlansAsFallback(fallback, errorCategory), request);
  },
};
