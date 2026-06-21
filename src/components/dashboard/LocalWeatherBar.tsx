import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import type { WeatherLocation } from '@/lib/weather/loadWeather';

interface LocalWeatherBarProps {
  location: WeatherLocation | null;
  loading?: boolean;
  onUseLocation: () => void;
}

const sourceLabel = (source: WeatherLocation['source']): string => {
  if (source === 'device') return 'from your location';
  if (source === 'profile') return 'from your Carbon Twin';
  return 'from default city';
};

export const LocalWeatherBar = ({ location, loading, onUseLocation }: LocalWeatherBarProps) => (
  <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon name="cloud" size="sm" />
      </div>
      <div>
        <p className="text-body-sm font-medium text-foreground">Live local weather</p>
        <p className="text-body-sm text-muted-foreground">
          {location ? (
            <>
              Forecast for <span className="font-medium text-foreground">{location.label}</span>
              {' · '}
              {sourceLabel(location.source)}
            </>
          ) : (
            'Fetching forecast for your area…'
          )}
        </p>
      </div>
    </div>
    <Button
      size="sm"
      variant="secondary"
      className="shrink-0"
      disabled={loading}
      onClick={onUseLocation}
    >
      <Icon name="my_location" size="sm" />
      {loading ? 'Updating…' : 'Use my location'}
    </Button>
  </div>
);
