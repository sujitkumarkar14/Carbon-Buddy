import type { SavedTravelPlan } from '@/types/doorToDoor';

export const dailyMessagePreview = (plan: SavedTravelPlan): string => {
  const hour = new Date(plan.departureTime).getHours() || 8;
  const minute = new Date(plan.departureTime).getMinutes() || 30;
  const mode = plan.selectedPlan.title;
  return `Tomorrow at ${hour}:${minute.toString().padStart(2, '0')}, your best route is likely ${mode}. Avoid cycling if AQI crosses 150 or temperature is above 34°C.`;
};
