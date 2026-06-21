import { co2Text } from '@/lib/format/co2';
import { Link } from 'react-router-dom';
import { LocalWeatherBar } from '@/components/dashboard/LocalWeatherBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProfileEmptyActions } from '@/components/demo/ProfileEmptyActions';
import { RecommendationHero } from '@/components/ui/RecommendationHero';
import { AssumptionsPanel } from '@/components/ui/AssumptionsPanel';
import { ActionCard } from '@/components/cards/ActionCard';
import { Card } from '@/components/ui/Card';
import { MetricCard } from '@/components/ui/MetricCard';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { calculateWeeklyFootprint } from '@/lib/carbon/carbonCalculator';
import { getBestFirstImprovement } from '@/lib/scoring/actionGraph';
import { isDemoMode } from '@/lib/google/providerFactory';
import { useCarbonStore } from '@/hooks/useCarbonStore';
import { useAuth } from '@/hooks/useAuth';
import { usePageWeather } from '@/hooks/usePageWeather';
import { defaultProfile } from '@/stores/carbonStore';

const categoryLabel = (cat: string): string => cat.replace('_', ' ');

export const DashboardPage = () => {
  const { profile, weather, aqi, actions } = useCarbonStore();
  const { displayName } = useAuth();
  const { location, loading: weatherLoading, reload: reloadWeather } = usePageWeather(true);
  const activeProfile = profile ?? defaultProfile();
  const footprint = calculateWeeklyFootprint(activeProfile);
  const bestImprovement = getBestFirstImprovement(actions);
  const demo = isDemoMode() || weather?.isDemo || aqi?.isDemo;
  const biggest = categoryLabel(footprint.biggestCategory);
  const weeklyKg = Math.round(footprint.totalWeeklyCo2Grams / 1000);
  const avoidableKg = Math.round(footprint.avoidableCo2Grams / 1000);

  if (!profile) {
    return (
      <EmptyState message="No profile yet. Load sample profile or build your Carbon Twin.">
        <ProfileEmptyActions showTodayLink />
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <RecommendationHero
        greeting={`Good morning, ${displayName !== 'Guest' ? displayName : 'there'}.`}
        subtitle={`Your biggest avoidable source this week is ${biggest}.`}
        recommendation={bestImprovement}
        why={`Weekly footprint ~${weeklyKg} kg ${co2Text()} with ~${avoidableKg} kg avoidable.`}
        alternatives="See Today's Autopilot for ranked actions with weather and AQI guardrails."
        actionLabel="View today's actions"
        actionTo="/today"
        confidence={demo ? 'demo' : 'high'}
      />

      <section className="grid grid-cols-1 gap-6 md:grid-cols-4" aria-label="Weekly metrics">
        <MetricCard
          label={`Weekly ${co2Text()}`}
          value={weeklyKg}
          unit="kg"
          confidence={demo ? 'estimate' : 'high'}
          progress={75}
          footer="This week's total"
        />
        <MetricCard
          label="Avoidable emissions"
          value={avoidableKg}
          unit="kg"
          accent
          footer="Potential savings identified"
        />
        <MetricCard
          label="Biggest category"
          value={biggest}
          icon="home"
          footer={`${Math.round((footprint.totalWeeklyCo2Grams * 0.48) / 1000)} kg ${co2Text()} est.`}
        />
        <MetricCard
          label="Today's focus"
          variant="cta"
          ctaTitle="Review ranked actions"
          ctaDescription="Weather and AQI guardrails applied to your top recommendations."
          ctaAction={
            <Link to="/today">
              <Button variant="secondary" size="sm">
                Open action list
                <Icon name="arrow_forward" size="sm" />
              </Button>
            </Link>
          }
        />
      </section>

      <LocalWeatherBar
        location={location}
        loading={weatherLoading}
        onUseLocation={() => void reloadWeather(true)}
      />

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2" aria-label="Local conditions">
        <Card title="Local weather" badge={weather?.isDemo ? 'Sample data' : undefined}>
          {weather ? (
            <div>
              <div className="flex items-center gap-2 text-foreground">
                <Icon name="cloud" size="sm" className="text-primary" />
                <span className="text-title-md font-semibold">{weather.temperatureC}°C</span>
              </div>
              <p className="mt-2 text-body-sm text-muted-foreground">
                Rain chance {weather.rainProbabilityPercent}% · feels like{' '}
                {weather.feelsLikeC ?? weather.temperatureC}°C
              </p>
              <p className="mt-1 text-body-sm text-muted-foreground">
                {location
                  ? `Live forecast for ${location.label}`
                  : 'Live forecast from your Carbon Twin coordinates'}
              </p>
            </div>
          ) : (
            <p role="status" aria-live="polite" className="text-muted-foreground">
              Loading weather…
            </p>
          )}
        </Card>
        <Card title="Air quality" badge={aqi?.isDemo ? 'Sample data' : undefined}>
          {aqi ? (
            <div>
              <div className="flex items-center gap-2 text-foreground">
                <Icon name="air" size="sm" className="text-accent" />
                <span className="text-title-md font-semibold">AQI {aqi.aqi}</span>
              </div>
              <p className="mt-2 text-body-sm text-muted-foreground">{aqi.category}</p>
              <p className="mt-1 text-body-sm text-muted-foreground">{aqi.commuteImpact}</p>
            </div>
          ) : (
            <p role="status" aria-live="polite" className="text-muted-foreground">
              Loading air quality…
            </p>
          )}
        </Card>
      </section>

      <section aria-label="Top recommended actions">
        <h2 className="text-headline-lg-mobile mb-4 md:text-headline-lg">
          Top recommended actions
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {actions.map((action) => (
            <ActionCard
              key={action.id}
              action={action}
              onAccept={() => undefined}
              onReject={() => undefined}
              onAlternative={() => undefined}
            />
          ))}
        </div>
      </section>

      <AssumptionsPanel
        items={[
          'Home electricity uses a typical India grid mix for your region.',
          'Commute figures use standard per-kilometre values for each transport mode.',
          'Weather and air quality influence which actions we suggest.',
        ]}
      />
    </div>
  );
};
