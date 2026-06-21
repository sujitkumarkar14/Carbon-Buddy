import { co2Text } from '@/lib/format/co2';
import { mapUserFacingError } from '@/lib/firebase/callableErrors';
import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { NearbyTransitCard } from '@/components/cards/NearbyTransitCard';
import { RecommendationHero } from '@/components/ui/RecommendationHero';
import { AssumptionsPanel } from '@/components/ui/AssumptionsPanel';
import { fetchCommunityInsight } from '@/lib/ai/communityInsight';
import { communityImpactEstimate } from '@/lib/guardrails/aqiGuardrails';
import { useCarbonStore } from '@/hooks/useCarbonStore';
import { defaultProfile } from '@/stores/carbonStore';

export const AQIPage = () => {
  const { aqi, profile } = useCarbonStore();
  const [people, setPeople] = useState(500);
  const [rideKm, setRideKm] = useState(5);
  const [insight, setInsight] = useState('');
  const [insightError, setInsightError] = useState('');
  const city = profile?.city ?? defaultProfile().city;
  const impact = communityImpactEstimate(people, rideKm);

  useEffect(() => {
    if (!aqi) return;
    const load = async (): Promise<void> => {
      setInsightError('');
      try {
        const text = await fetchCommunityInsight({
          city,
          aqi: aqi.aqi,
          aqiCategory: aqi.category,
          people,
          rideKm,
          co2AvoidedKg: impact.co2AvoidedKg,
          fuelAvoidedLiters: impact.fuelAvoidedLiters,
        });
        setInsight(text);
      } catch (error) {
        setInsightError(
          mapUserFacingError(
            error,
            'Live community insight unavailable. Deterministic estimates are shown below.',
          ),
        );
        setInsight('');
      }
    };
    void load();
  }, [aqi, city, people, rideKm, impact.co2AvoidedKg, impact.fuelAvoidedLiters]);

  if (!aqi) {
    return (
      <p role="status" aria-live="polite" className="text-on-surface-variant">
        Loading AQI...
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-headline-lg">Air quality</h1>
      <RecommendationHero
        recommendation={
          aqi.aqi >= 150
            ? 'Limit outdoor exertion — favour metro + short auto'
            : 'Short walks to transit are acceptable'
        }
        why={aqi.commuteImpact}
        numbers={[`AQI ${aqi.aqi} — ${aqi.category}`, aqi.outdoorExertionAdvice]}
        alternatives="Cycling may be blocked when AQI exceeds your sensitivity threshold."
        confidence={aqi.isDemo ? 'demo' : 'high'}
      />
      <Card title="Current AQI" badge={aqi.isDemo ? 'Demo estimate' : undefined}>
        <p className="text-label-md text-on-surface-variant">AQI reading</p>
        <p className="font-display text-display-lg">{aqi.aqi}</p>
        <p>{aqi.category}</p>
      </Card>
      <NearbyTransitCard />
      <Card title="Community Impact Simulator">
        <p className="text-sm">
          If {people} people nearby replace one {rideKm} km solo petrol ride with public transport
          today...
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Input
            id="people"
            label="People in scenario"
            type="number"
            value={people}
            onChange={(e) => setPeople(Number(e.target.value))}
          />
          <Input
            id="ride-km"
            label="Ride length (km)"
            type="number"
            value={rideKm}
            onChange={(e) => setRideKm(Number(e.target.value))}
          />
        </div>
        <ul className="mt-3 space-y-1 text-sm">
          <li>
            Estimated {co2Text()} avoided: ~{impact.co2AvoidedKg} kg
          </li>
          <li>Estimated fuel avoided: ~{impact.fuelAvoidedLiters} L</li>
          <li>Local traffic emission pressure reduced</li>
        </ul>
        {insight ? (
          <p className="mt-3 rounded-lg border border-ai-sparkle/20 bg-ai-sparkle/5 p-3 text-body-sm">
            {insight}
          </p>
        ) : null}
        {insightError ? (
          <p role="status" className="mt-2 text-body-sm text-confidence-estimate">
            {insightError}
          </p>
        ) : null}
        <p className="mt-3 text-body-sm text-on-surface-variant">
          AQI change is not guaranteed. It depends on wind, rainfall, traffic density, temperature
          inversion, and pollutant dispersion.
        </p>
      </Card>
      <AssumptionsPanel
        items={[
          'Trip and fuel savings use standard emission factors.',
          'We do not promise a specific air-quality improvement from one action.',
          'Community scenarios are illustrative, not forecasts.',
        ]}
      />
    </div>
  );
};
