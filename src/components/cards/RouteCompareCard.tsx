import { routeBadges } from '@/lib/demo/commuteSummary';
import type { RouteOption, RecommendationStatus } from '@/types';
import { Card } from '@/components/ui/Card';
import { EstimateBadge } from '@/components/ui/EstimateBadge';
import { Co2 } from '@/components/ui/Co2';

interface RouteCompareCardProps {
  option: RouteOption;
  allOptions?: RouteOption[];
}

const statusColor: Record<RouteOption['recommendationStatus'], string> = {
  recommended: 'text-confidence-high',
  acceptable: 'text-confidence-estimate',
  not_recommended: 'text-confidence-low',
};

const statusLabel = (status: RecommendationStatus): string => {
  if (status === 'recommended') return 'recommended';
  if (status === 'acceptable') return 'acceptable';
  return 'not recommended';
};

export const RouteCompareCard = ({ option, allOptions = [] }: RouteCompareCardProps) => {
  const badges = routeBadges(option, allOptions.length ? allOptions : [option]);
  const modeName = option.mode.replace(/_/g, ' ');
  return (
    <Card
      title={modeName.toUpperCase()}
      badge={option.isDemo ? 'Demo estimate' : undefined}
      ariaLabel={`Route option ${option.mode}`}
    >
      {badges.length > 0 ? (
        <div className="mb-2 flex flex-wrap gap-1">
          {badges.map((badge) => (
            <span
              key={badge}
              className="rounded-full bg-surface-container px-2 py-0.5 text-label-md text-on-surface-variant"
            >
              {badge}
            </span>
          ))}
        </div>
      ) : null}
      {!option.isDemo ? <EstimateBadge kind="high" /> : null}
      <ul className="mt-3 space-y-1 text-body-sm">
        <li>
          <span className="text-label-md text-on-surface-variant">Time </span>
          <span className="text-mono-data">{option.estimatedMinutes} min</span>
        </li>
        <li>
          <span className="text-label-md text-on-surface-variant">Cost </span>
          <span className="text-mono-data">₹{option.estimatedCostInr}</span>
        </li>
        <li>
          <span className="text-label-md text-on-surface-variant">
            <Co2 />{' '}
          </span>
          <span className="text-mono-data">{option.estimatedCo2Grams}g</span>
        </li>
        <li>Weather: {option.weatherSuitability}</li>
        <li>AQI fit: {option.aqiSuitability}</li>
        <li className={statusColor[option.recommendationStatus]}>
          Status: {statusLabel(option.recommendationStatus)}
        </li>
      </ul>
      <p className="mt-2 text-body-sm text-on-surface-variant">{option.notes}</p>
    </Card>
  );
};
