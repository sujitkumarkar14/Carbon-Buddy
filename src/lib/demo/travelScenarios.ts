import type { TravelPlanInput } from '@/types';

export interface TravelScenarioChip {
  id: string;
  label: string;
  patch: Partial<TravelPlanInput>;
  reasoning: string;
}

export const travelScenarioChips: TravelScenarioChip[] = [
  {
    id: 'solo',
    label: 'Solo',
    patch: { alone: true, family: false, luggage: false },
    reasoning: 'For solo daytime travel under 200 km, train or bus is usually recommended.',
  },
  {
    id: 'family',
    label: 'Family',
    patch: { alone: false, family: true, luggage: true },
    reasoning: 'For family travel with luggage, car may be practical even if emissions are higher.',
  },
  {
    id: 'luggage',
    label: 'Luggage',
    patch: { luggage: true },
    reasoning: 'Luggage makes metro/bus transfers harder — car or train berths may win.',
  },
  {
    id: 'late-night',
    label: 'Late night',
    patch: { dateTime: new Date(new Date().setHours(23, 0, 0, 0)).toISOString() },
    reasoning: 'Late-night trips favour safer door-to-door modes when transit is sparse.',
  },
  {
    id: 'budget',
    label: 'Budget priority',
    patch: { budgetPriority: 9, timePriority: 4, comfortPriority: 4 },
    reasoning: 'Bus and train usually beat cab/flight on cost for medium distances.',
  },
  {
    id: 'comfort',
    label: 'Comfort priority',
    patch: { comfortPriority: 9, timePriority: 5, budgetPriority: 3 },
    reasoning: 'Higher comfort may justify car or train AC class over crowded bus.',
  },
  {
    id: 'time',
    label: 'Time priority',
    patch: { timePriority: 9, budgetPriority: 4, comfortPriority: 6 },
    reasoning: 'When time matters most, cab or flight can beat bus — at higher carbon.',
  },
];

export const mergeTravelScenario = (
  base: TravelPlanInput,
  patch: Partial<TravelPlanInput>,
): TravelPlanInput => ({ ...base, ...patch });
