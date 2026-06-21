import type { DoorToDoorPlan, TravelPlanRequest } from '@/types/doorToDoor';

const PENDING_KEY = 'carbon-autopilot-pending-auth-save';

export interface PendingTravelPlanSave {
  type: 'travel_plan';
  plan: DoorToDoorPlan;
  request: TravelPlanRequest;
  label: string;
}

export type PendingAuthSave = PendingTravelPlanSave;

export const stashPendingAuthSave = (payload: PendingAuthSave): void => {
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(payload));
};

export const peekPendingAuthSave = (): PendingAuthSave | null => {
  const raw = sessionStorage.getItem(PENDING_KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as PendingAuthSave;
    return data.type === 'travel_plan' ? data : null;
  } catch {
    return null;
  }
};

export const clearPendingAuthSave = (): void => {
  sessionStorage.removeItem(PENDING_KEY);
};
