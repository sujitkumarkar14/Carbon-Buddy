import type { RouteDataSource, RouteLeg } from '@/types/doorToDoor';
import { Card } from '@/components/ui/Card';

interface RouteStepsPanelProps {
  legs: RouteLeg[];
  title?: string;
  liveSource?: RouteDataSource;
}

const sourceNote = (source?: RouteDataSource): string => {
  if (source === 'live') return 'Live Google route steps';
  if (source === 'fallback' || source === 'demo')
    return 'Fallback estimate, not live transit data.';
  return '';
};

export const RouteStepsPanel = ({
  legs,
  title = 'Step-by-step route',
  liveSource,
}: RouteStepsPanelProps) => (
  <Card title={title} ariaLabel="Route steps">
    {sourceNote(liveSource) ? (
      <p className="mb-2 text-body-sm text-muted-foreground">{sourceNote(liveSource)}</p>
    ) : null}
    <ol className="list-decimal space-y-3 pl-5 text-body-sm text-foreground">
      {legs.map((leg, index) => (
        <li key={leg.id}>
          <span className="font-medium">
            Step {index + 1}: {leg.instruction}
          </span>
          <div className="mt-1 text-muted-foreground">
            {leg.distanceMeters}m · {leg.durationMinutes} min
            {leg.transit?.busNumber ? ` · Line ${leg.transit.busNumber}` : ''}
            {leg.transit && !leg.transit.busNumber
              ? ' · Transit line unavailable from provider'
              : ''}
            {leg.transit?.isDemoRoute ? ' · Fallback transit estimate' : ''}
            {leg.source === 'fallback' ? ' · Fallback estimate' : ''}
            {!leg.isWeatherSafe ? ' · Weather caution' : ''}
            {!leg.isAqiSafe ? ' · AQI caution' : ''}
          </div>
        </li>
      ))}
    </ol>
  </Card>
);
