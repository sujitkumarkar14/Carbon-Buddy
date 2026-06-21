import type { RouteOption } from '@/types';
import { co2Text } from '@/lib/format/co2';

export interface CommuteRecommendationSummary {
  headline: string;
  why: string;
  numbers: string[];
  alternatives: string;
  recommendedMode: RouteOption | null;
}

const findBaseline = (options: RouteOption[]): RouteOption | undefined =>
  options.find((o) => o.mode === 'cab' || o.mode === 'car') ?? options[0];

const formatMode = (mode: string): string => mode.replace(/_/g, ' + ');

export const summarizeCommuteRecommendation = (
  options: RouteOption[],
): CommuteRecommendationSummary => {
  const recommended = options.find((o) => o.recommendationStatus === 'recommended') ?? null;
  const baseline = findBaseline(options);
  const blocked = options.filter((o) => o.recommendationStatus === 'not_recommended');

  if (!recommended || !baseline) {
    return {
      headline: 'Compare modes to see your best low-carbon commute',
      why: `Enter origin and destination, then compare time, cost, and ${co2Text()}.`,
      numbers: [],
      alternatives:
        'Metro, bus, scooter, walk+metro, and cab are evaluated against weather and AQI.',
      recommendedMode: null,
    };
  }

  const co2Saved = Math.max(0, baseline.estimatedCo2Grams - recommended.estimatedCo2Grams);
  const moneySaved = Math.max(0, baseline.estimatedCostInr - recommended.estimatedCostInr);
  const timeDiff = recommended.estimatedMinutes - baseline.estimatedMinutes;
  const modeLabel = formatMode(recommended.mode);
  const blockedNotes = blocked.map((o) => `${formatMode(o.mode)} (${o.notes})`).join('; ');

  return {
    headline: `Recommended: ${modeLabel.charAt(0).toUpperCase()}${modeLabel.slice(1)}`,
    why: `${recommended.notes} Weather and AQI guardrails applied.`,
    numbers: [
      `~${co2Saved}g ${co2Text()} saved vs cab`,
      moneySaved > 0 ? `~₹${moneySaved} saved vs cab` : 'Similar cost to cab',
      timeDiff > 0
        ? `~${timeDiff} min longer than cab`
        : `~${Math.abs(timeDiff)} min faster than cab`,
    ],
    alternatives: blockedNotes || 'Cab remains available if you need door-to-door speed.',
    recommendedMode: recommended,
  };
};

export const routeBadges = (option: RouteOption, options: RouteOption[]): string[] => {
  const badges: string[] = [];
  if (option.recommendationStatus === 'recommended') badges.push('Recommended');
  if (option.recommendationStatus === 'not_recommended') {
    if (
      option.notes.toLowerCase().includes('heat') ||
      option.weatherSuitability === 'not_recommended'
    ) {
      badges.push('Blocked by weather');
    } else if (option.aqiSuitability === 'not_recommended') {
      badges.push('Blocked by AQI');
    } else {
      badges.push('Blocked');
    }
  }
  const minCo2 = Math.min(...options.map((o) => o.estimatedCo2Grams));
  const minTime = Math.min(...options.map((o) => o.estimatedMinutes));
  if (option.estimatedCo2Grams === minCo2) badges.push('Lowest carbon');
  if (option.estimatedMinutes === minTime) badges.push('Fastest');
  if (option.isDemo) badges.push('Demo estimate');
  return badges;
};
