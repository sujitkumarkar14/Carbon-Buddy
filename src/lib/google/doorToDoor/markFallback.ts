import type { DoorToDoorPlan } from '@/types/doorToDoor';

const FALLBACK_LABEL = 'Fallback estimate';
const FALLBACK_ASSUMPTION = 'Live route unavailable. Showing an estimated comparison instead.';

export const markPlansAsFallback = (plans: DoorToDoorPlan[]): DoorToDoorPlan[] =>
  plans.map((plan) => ({
    ...plan,
    source: 'fallback',
    confidence: plan.confidence === 'demo' ? 'demo' : 'directional',
    badges: [...new Set([...plan.badges.filter((b) => b !== 'Live Google route'), FALLBACK_LABEL])],
    assumptions: [...new Set([FALLBACK_ASSUMPTION, ...plan.assumptions])],
    legs: plan.legs.map((leg) => ({
      ...leg,
      source: 'fallback',
      transit: leg.transit ? { ...leg.transit, isDemoRoute: true } : undefined,
    })),
  }));

export const fallbackUserMessage = FALLBACK_ASSUMPTION;
