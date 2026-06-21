import { planDoorToDoorRoutes } from '@/lib/planners/doorToDoor/doorToDoorPlanner';
import type { DoorToDoorProvider } from '@/lib/google/types/providers';

export const mockDoorToDoorProvider: DoorToDoorProvider = {
  planRoutes: planDoorToDoorRoutes,
};
