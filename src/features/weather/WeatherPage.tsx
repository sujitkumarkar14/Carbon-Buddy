import { RecommendationHero } from '@/components/ui/RecommendationHero';
import { AssumptionsPanel } from '@/components/ui/AssumptionsPanel';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  commuteSuitabilityFromWeather,
  evaluateWeatherGuardrails,
} from '@/lib/guardrails/weatherGuardrails';
import { usePageWeather } from '@/hooks/usePageWeather';
import type { RecommendationStatus } from '@/types';

const suitabilityLabel = (status: RecommendationStatus): string => {
  if (status === 'recommended') return 'Recommended';
  if (status === 'acceptable') return 'Acceptable';
  return 'Not recommended';
};

export const WeatherPage = () => {
  const { weather, location, loading, error, reload } = usePageWeather(true);

  if (loading && !weather) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-headline-lg">Weather-aware carbon planning</h1>
        <p role="status" aria-live="polite" className="text-on-surface-variant">
          Requesting your location for local weather…
        </p>
        <p className="text-body-sm text-on-surface-variant">
          Your browser may ask for location permission. If you deny it, we use your Carbon Twin city
          or a default (Delhi) instead.
        </p>
        <Button size="sm" variant="secondary" onClick={() => void reload(false)}>
          Skip — use Carbon Twin city
        </Button>
      </div>
    );
  }

  if (!weather) {
    return (
      <EmptyState message={error || 'Weather is unavailable right now.'}>
        <Button onClick={() => void reload(true)}>Try my location again</Button>
        <Button variant="secondary" onClick={() => void reload(false)}>
          Use Carbon Twin city
        </Button>
      </EmptyState>
    );
  }

  const guard = evaluateWeatherGuardrails(weather);
  const suitability = commuteSuitabilityFromWeather(weather);
  const allowed: string[] = [];
  const blocked: string[] = [];
  if (guard.allowCycling) allowed.push('Cycling (short segments)');
  else blocked.push('Cycling — heat or rain');
  if (guard.allowShortWalking) allowed.push('Short walks to metro');
  else blocked.push('Long outdoor walks');
  if (suitability !== 'not_recommended') allowed.push('Metro + short auto');
  else blocked.push('Outdoor exertion');

  const advice =
    weather.temperatureC >= 34
      ? 'Avoid cycling after noon. Use metro + short auto during heat.'
      : guard.allowCycling
        ? 'Short walks to metro are okay before 10 AM. Cycling viable in cooler windows.'
        : 'Use metro + short auto during heat or poor conditions.';

  const locationSource =
    location?.source === 'device'
      ? 'Device GPS'
      : location?.source === 'profile'
        ? 'Carbon Twin'
        : 'Default city';

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-headline-lg">Weather-aware carbon planning</h1>
          <p className="mt-1 text-body-sm text-muted-foreground">
            Forecast for{' '}
            <span className="font-medium text-foreground">{location?.label ?? 'your area'}</span>
            {locationSource === 'Device GPS'
              ? ' · from your location'
              : locationSource === 'Carbon Twin'
                ? ' · from your Carbon Twin'
                : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => void reload(true)}>
            <Icon name="my_location" size="sm" />
            Refresh from my location
          </Button>
          <Button size="sm" variant="ghost" onClick={() => void reload(false)}>
            Use Carbon Twin city
          </Button>
        </div>
      </div>
      {error ? (
        <p role="status" className="text-body-sm text-confidence-estimate">
          {error}. Showing last available data.
        </p>
      ) : null}
      {location?.source === 'default' ? (
        <p className="text-body-sm text-on-surface-variant">
          No profile loaded and location was unavailable — showing default Delhi weather. Load a
          sample profile, set your city in onboarding, or allow location access.
        </p>
      ) : null}
      <RecommendationHero
        recommendation="Today’s mobility advice"
        why={advice}
        numbers={[
          `${weather.temperatureC}°C (feels ${weather.feelsLikeC}°C)`,
          `Rain chance ${weather.rainProbabilityPercent}%`,
          `Commute suitability: ${suitabilityLabel(suitability)}`,
        ]}
        alternatives={blocked.length ? `Blocked: ${blocked.join('; ')}` : undefined}
        confidence={weather.isDemo ? 'demo' : 'high'}
      />
      <Card title="Current weather" badge={weather.isDemo ? 'Demo estimate' : undefined}>
        <ul className="space-y-1 text-body-sm">
          <li>Temperature: {weather.temperatureC}°C</li>
          <li>Feels like: {weather.feelsLikeC}°C</li>
          <li>Rain probability: {weather.rainProbabilityPercent}%</li>
          <li>Wind: {weather.windSpeedKmh} km/h</li>
        </ul>
      </Card>
      <Card title="Best commute windows">
        {weather.forecastWindows.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">
            No forecast windows for this period.
          </p>
        ) : (
          <ul className="space-y-2">
            {weather.forecastWindows.map((window) => (
              <li key={window.label} className="surface-card p-3 text-body-sm">
                {window.label}: {window.temperatureC}°C, rain {window.rainProbabilityPercent}% —{' '}
                {window.commuteSuitability}
              </li>
            ))}
          </ul>
        )}
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Modes allowed today">
          <ul className="list-disc pl-5 text-body-sm">
            {allowed.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </Card>
        <Card title="Modes blocked today">
          <ul className="list-disc pl-5 text-body-sm">
            {blocked.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </Card>
      </div>
      <AssumptionsPanel
        items={[
          'Forecasts use your location, or your Carbon Twin city if GPS is off.',
          'Very hot or rainy days may rule out cycling or long walks.',
          'Refresh the page to pull the latest forecast.',
        ]}
      />
    </div>
  );
};
