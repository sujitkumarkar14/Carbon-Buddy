import type { DoorToDoorPlan, TravelPlanRequest } from '@/types/doorToDoor';

export const defaultTravelRequest = (origin: string, destination: string): TravelPlanRequest => ({
  origin,
  destination,
  dateTime: new Date().toISOString(),
  alone: true,
  family: false,
  luggage: false,
  comfortPriority: 5,
  timePriority: 6,
  budgetPriority: 7,
  safetyConcern: false,
  maxWalkingDistanceMeters: 1000,
  maxExtraMinutes: 20,
});

export const travelSourceLabel = (plan: DoorToDoorPlan | null, demoMode: boolean): string => {
  if (!plan) return 'Estimate';
  if (plan.source === 'live') return 'Live Google route';
  if (plan.source === 'fallback') return 'Fallback estimate';
  if (demoMode || plan.source === 'demo') return 'Fallback estimate';
  return 'Estimate';
};

export const DEMO_ROUTE_PRESETS = [
  {
    label: 'Try Spectra Raaya → Google Ananta',
    origin: 'Spectra Raaya, Siddapura',
    destination: 'Google Ananta, Bellandur',
  },
  {
    label: 'Try Siddapura → Bellandur',
    origin: 'Siddapura, Bengaluru',
    destination: 'Bellandur, Bengaluru',
  },
  {
    label: 'Try Bengaluru → Mysuru',
    origin: 'Bengaluru, India',
    destination: 'Mysuru, India',
  },
] as const;
