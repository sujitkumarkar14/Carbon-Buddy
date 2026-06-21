import type { RouteErrorCategory } from '@shared/routeErrorCategories';
import { routeErrorUserMessage } from './routeErrorMessages';

const FALLBACK_LABEL = 'Fallback estimate';

export const markPlansAsFallback = <
  T extends {
    source: string;
    confidence: string;
    badges: string[];
    assumptions: string[];
    legs: Array<{ source: string; transit?: { isDemoRoute?: boolean } }>;
  },
>(
  plans: T[],
  errorCategory?: RouteErrorCategory,
): T[] => {
  const reason = routeErrorUserMessage(errorCategory);
  return plans.map((plan) => ({
    ...plan,
    source: 'fallback' as const,
    confidence: plan.confidence === 'demo' ? 'demo' : 'directional',
    badges: [...new Set([...plan.badges.filter((b) => b !== 'Live Google route'), FALLBACK_LABEL])],
    assumptions: [...new Set([reason, ...plan.assumptions])],
    legs: plan.legs.map((leg) => ({
      ...leg,
      source: 'fallback',
      transit: leg.transit ? { ...leg.transit, isDemoRoute: true } : undefined,
    })),
  }));
};

export const fallbackUserMessage = routeErrorUserMessage();
