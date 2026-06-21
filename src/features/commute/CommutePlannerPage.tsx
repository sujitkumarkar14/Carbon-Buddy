import { useState } from 'react';
import { mapUserFacingError } from '@/lib/firebase/callableErrors';
import { RouteCompareCard } from '@/components/cards/RouteCompareCard';
import { NearbyTransitCard } from '@/components/cards/NearbyTransitCard';
import { PlacesSearchInput } from '@/components/maps/PlacesSearchInput';
import { RecommendationHero } from '@/components/ui/RecommendationHero';
import { AssumptionsPanel } from '@/components/ui/AssumptionsPanel';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { loadDemoContext } from '@/lib/demo/demoContext';
import { summarizeCommuteRecommendation } from '@/lib/demo/commuteSummary';
import { getRoutesProvider, isDemoMode } from '@/lib/google/providerFactory';
import { fetchCommuteDistanceKm } from '@/lib/google/fetchCommuteDistance';
import { parseCommutePlan } from '@/lib/validation/validators';
import type { RouteOption } from '@/types';

const defaultOrigin = 'Connaught Place, Delhi';
const defaultDestination = 'Cyber City, Gurgaon';

export const CommutePlannerPage = () => {
  const demoCtx = loadDemoContext();
  const [origin, setOrigin] = useState(demoCtx?.commuteOrigin ?? defaultOrigin);
  const [destination, setDestination] = useState(demoCtx?.commuteDestination ?? defaultDestination);
  const [distanceKm, setDistanceKm] = useState(demoCtx?.commuteDistanceKm ?? 25);
  const [options, setOptions] = useState<RouteOption[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const compare = async (): Promise<void> => {
    if (!origin.trim() || !destination.trim()) {
      setError('Enter origin and destination.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      let effectiveDistance = distanceKm;
      if (!isDemoMode()) {
        const liveDistance = await fetchCommuteDistanceKm(origin, destination);
        if (liveDistance) {
          effectiveDistance = liveDistance;
          setDistanceKm(liveDistance);
        }
      }
      const parsed = parseCommutePlan({
        origin,
        destination,
        distanceKm: effectiveDistance,
        dateTime: new Date().toISOString(),
        alone: true,
        family: false,
        luggage: false,
        timePriority: 5,
        budgetPriority: 5,
      });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? 'Invalid input');
        return;
      }
      const provider = getRoutesProvider();
      const routes = await provider.compareRoutes(parsed.data);
      setOptions(routes);
    } catch (err) {
      setError(
        mapUserFacingError(err, 'Route comparison failed. Use full addresses and try again.'),
      );
    } finally {
      setLoading(false);
    }
  };

  const summary = summarizeCommuteRecommendation(options);
  const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving`;
  const demo = isDemoMode() || options.some((o) => o.isDemo);

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-headline-lg">Commute planner</h1>
      <RecommendationHero
        recommendation={summary.headline}
        why={summary.why}
        numbers={summary.numbers}
        alternatives={summary.alternatives}
        confidence={demo ? 'demo' : 'live-ready'}
      />
      {demo ? (
        <p className="text-body-sm text-confidence-estimate" role="status">
          Sample route data for this comparison.
        </p>
      ) : (
        <p className="text-body-sm text-confidence-high" role="status">
          Distances and travel times update from your addresses when available.
        </p>
      )}
      <form
        className="grid gap-4 md:grid-cols-3"
        onSubmit={(event) => {
          event.preventDefault();
          void compare();
        }}
      >
        <PlacesSearchInput
          label="Origin"
          defaultValue={origin}
          onPlaceSelected={(place) => setOrigin(place.label)}
        />
        <PlacesSearchInput
          label="Destination"
          defaultValue={destination}
          onPlaceSelected={(place) => setDestination(place.label)}
        />
        <Input
          id="distance"
          label="Distance (km)"
          type="number"
          value={distanceKm}
          onChange={(e) => setDistanceKm(Number(e.target.value))}
        />
        <Button type="submit" disabled={loading}>
          {loading ? 'Comparing...' : 'Compare routes'}
        </Button>
        {demoCtx && options.length === 0 ? (
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={() => void compare()}
          >
            Run demo comparison (HSR → MG Road)
          </Button>
        ) : null}
      </form>
      {error ? (
        <p role="alert" className="text-body-sm text-error">
          {error}
        </p>
      ) : null}
      <a
        href={mapsDirectionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center rounded-full border border-primary/20 bg-primary-container/10 px-4 py-2 text-body-sm font-medium text-primary hover:bg-primary-container/20"
      >
        Open route in Google Maps
      </a>
      <NearbyTransitCard />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {options.map((option) => (
          <RouteCompareCard key={option.mode} option={option} allOptions={options} />
        ))}
      </div>
      <AssumptionsPanel
        items={[
          'Carbon compares typical emissions for each mode on your route.',
          'Heat, rain, or poor air quality may rule out cycling or long walks.',
          'Times and costs are estimates until you run a comparison.',
        ]}
      />
    </div>
  );
};
