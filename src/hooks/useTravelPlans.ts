import { useCallback, useState } from 'react';
import { ensureAnonymousAuth, getFirebaseDb } from '@/lib/firebase/client';
import {
  loadTravelPlansLocal,
  saveTravelPlanRemote,
  saveTravelPlansLocal,
} from '@/lib/firebase/storage';
import type { DoorToDoorPlan } from '@/types/doorToDoor';
import type { SavedTravelPlan, TravelPlanRequest } from '@/types/doorToDoor';
import { parseSavedTravelPlan } from '@/lib/validation/validators';

export const useTravelPlans = () => {
  const [savedPlans, setSavedPlans] = useState<SavedTravelPlan[]>(() => loadTravelPlansLocal());

  const persistPlan = useCallback(
    async (plan: DoorToDoorPlan, request: TravelPlanRequest, label: string) => {
      const uid = await ensureAnonymousAuth();
      const now = new Date().toISOString();
      const saved: SavedTravelPlan = {
        planId: `plan-${Date.now()}`,
        userId: uid,
        label,
        origin: request.origin,
        destination: request.destination,
        departureTime: request.dateTime,
        recurrence: 'daily',
        selectedRouteMode: plan.routeMode,
        selectedPlan: plan,
        notificationPreference: 'preview_only',
        createdAt: now,
        updatedAt: now,
      };
      const validated = parseSavedTravelPlan(saved);
      if (!validated.success) throw new Error('Invalid plan snapshot');
      const data: SavedTravelPlan = { ...saved, ...validated.data, selectedPlan: plan };
      const next = [...savedPlans.filter((p) => p.planId !== data.planId), data];
      setSavedPlans(next);
      saveTravelPlansLocal(next);
      const db = getFirebaseDb();
      if (db) await saveTravelPlanRemote(db, uid, data);
      return data;
    },
    [savedPlans],
  );

  return { savedPlans, persistPlan };
};
