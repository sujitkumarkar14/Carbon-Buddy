export interface DemoPlannerContext {
  commuteOrigin: string;
  commuteDestination: string;
  commuteDistanceKm: number;
  travelFrom: string;
  travelTo: string;
  travelDistanceKm: number;
  aiAvgQuestionWords: number;
  homeAreaLabel: string;
  workDestinationLabel: string;
}

const STORAGE_KEY = 'carbon-autopilot-demo-context';

export const bengaluruPlannerContext = (): DemoPlannerContext => ({
  homeAreaLabel: 'HSR Layout',
  workDestinationLabel: 'MG Road',
  commuteOrigin: 'HSR Layout, Bengaluru',
  commuteDestination: 'MG Road, Bengaluru',
  commuteDistanceKm: 12,
  travelFrom: 'Bengaluru, India',
  travelTo: 'Mysuru, India',
  travelDistanceKm: 145,
  aiAvgQuestionWords: 50,
});

export const saveDemoContext = (ctx: DemoPlannerContext): void => {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(ctx));
};

export const loadDemoContext = (): DemoPlannerContext | null => {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DemoPlannerContext;
  } catch {
    return null;
  }
};

export const clearDemoContext = (): void => {
  sessionStorage.removeItem(STORAGE_KEY);
};
