import { markPlansAsFallback } from '@/lib/google/doorToDoor/markFallback';
import { routeErrorUserMessage } from '@/lib/google/doorToDoor/routeErrorMessages';
import type { RouteErrorCategory } from '@shared/routeErrorCategories';

export const fallbackMessageForCategory = (category?: RouteErrorCategory): string =>
  routeErrorUserMessage(category);

export const applyFallbackWithReason = <
  T extends {
    source: string;
    confidence: string;
    badges: string[];
    assumptions: string[];
    legs: Array<{ source: string; transit?: { isDemoRoute?: boolean } }>;
  },
>(
  plans: T[],
  category?: RouteErrorCategory,
): T[] => markPlansAsFallback(plans, category);
