import { ensurePlaceCoordinates } from '@/lib/maps/placesAutocomplete';
import { co2Text } from '@/lib/format/co2';
import { mapUserFacingError } from '@/lib/firebase/callableErrors';
import { useCallback, useState } from 'react';
import { DoorToDoorPlanCard } from '@/components/travel/DoorToDoorPlanCard';
import { MapPicker } from '@/components/maps/MapPicker';
import { RouteStepsPanel } from '@/components/travel/RouteStepsPanel';
import { SavePlanPrompt } from '@/components/auth/SavePlanPrompt';
import { RecommendationHero } from '@/components/ui/RecommendationHero';
import { AssumptionsPanel } from '@/components/ui/AssumptionsPanel';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { loadDemoContext } from '@/lib/demo/demoContext';
import { fallbackUserMessage } from '@/lib/google/doorToDoor/markFallback';
import { explainDoorToDoorPlan } from '@/lib/planners/doorToDoor/doorToDoorExplain';
import { getTopDoorToDoorPlan } from '@/lib/planners/doorToDoor/doorToDoorPlanner';
import {
  getDoorToDoorProvider,
  getAirQualityProvider,
  getWeatherProvider,
  isDemoMode,
} from '@/lib/google/providerFactory';
import { stashPendingAuthSave, clearPendingAuthSave } from '@/lib/firebase/pendingAuthSave';
import { useAuth } from '@/hooks/useAuth';
import { parseTravelPlanRequest } from '@/lib/validation/validators';
import { useCarbonStore } from '@/hooks/useCarbonStore';
import { useTravelPlans } from '@/hooks/useTravelPlans';
import type { DoorToDoorPlan, PlaceSelection, TravelPlanRequest } from '@/types/doorToDoor';
import {
  continueAsGuest,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '@/lib/firebase/auth';
import { defaultProfile } from '@/stores/carbonStore';

const defaultRequest = (origin: string, destination: string): TravelPlanRequest => ({
  origin,
  destination,
  dateTime: new Date().toISOString(),
  alone: true,
  family: false,
  luggage: false,
  comfortPriority: 5,
  timePriority: 6,
  budgetPriority: 7,
  safetyConcern: false,
  maxWalkingDistanceMeters: 1000,
  maxExtraMinutes: 20,
});

const sourceLabel = (plan: DoorToDoorPlan | null, demoMode: boolean): string => {
  if (!plan) return 'Estimate';
  if (plan.source === 'live') return 'Live Google route';
  if (plan.source === 'fallback') return 'Fallback estimate';
  if (demoMode || plan.source === 'demo') return 'Fallback estimate';
  return 'Estimate';
};

export const TravelPlannerPage = () => {
  const { signedIn } = useAuth();
  const demoCtx = loadDemoContext();
  const { profile, weather, aqi, preferenceWeights } = useCarbonStore();
  const { persistPlan } = useTravelPlans();
  const initialOrigin = demoCtx?.commuteOrigin ?? 'Spectra Raaya, Siddapura, Bengaluru';
  const initialDestination = demoCtx?.workDestinationLabel
    ? `${demoCtx.workDestinationLabel}, Bengaluru`
    : 'Google Ananta, Bellandur';
  const [request, setRequest] = useState<TravelPlanRequest>(
    defaultRequest(initialOrigin, initialDestination),
  );
  const [originPlace, setOriginPlace] = useState<PlaceSelection>({ label: initialOrigin });
  const [destinationPlace, setDestinationPlace] = useState<PlaceSelection>({
    label: initialDestination,
  });
  const [plans, setPlans] = useState<DoorToDoorPlan[]>([]);
  const [selected, setSelected] = useState<DoorToDoorPlan | null>(null);
  const [saveDaily, setSaveDaily] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [savePrompt, setSavePrompt] = useState(false);
  const [pendingPlan, setPendingPlan] = useState<DoorToDoorPlan | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signup' | 'signin' | null>(null);

  const syncOrigin = useCallback((place: PlaceSelection) => {
    setOriginPlace(place);
    setRequest((prev) => ({ ...prev, origin: place.label, originPlace: place }));
  }, []);

  const syncDestination = useCallback((place: PlaceSelection) => {
    setDestinationPlace(place);
    setRequest((prev) => ({ ...prev, destination: place.label, destinationPlace: place }));
  }, []);

  const runPlan = async (input: TravelPlanRequest): Promise<void> => {
    setLoading(true);
    setError('');
    const resolvedOrigin = await ensurePlaceCoordinates(
      input.originPlace ?? { label: input.origin },
    );
    const resolvedDestination = await ensurePlaceCoordinates(
      input.destinationPlace ?? { label: input.destination },
    );
    const enrichedInput: TravelPlanRequest = {
      ...input,
      origin: resolvedOrigin.label,
      destination: resolvedDestination.label,
      originPlace: resolvedOrigin,
      destinationPlace: resolvedDestination,
    };
    syncOrigin(resolvedOrigin);
    syncDestination(resolvedDestination);
    const parsed = parseTravelPlanRequest(enrichedInput);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid travel input');
      setLoading(false);
      return;
    }
    try {
      const activeProfile = profile ?? defaultProfile();
      const weatherProvider = getWeatherProvider();
      const aqiProvider = getAirQualityProvider();
      const ctx = {
        profile: activeProfile,
        weather:
          weather ??
          (await weatherProvider.getSnapshot(activeProfile.latitude, activeProfile.longitude)),
        aqi:
          aqi ?? (await aqiProvider.getSnapshot(activeProfile.latitude, activeProfile.longitude)),
        preferenceWeights,
      };
      const result = await getDoorToDoorProvider().planRoutes(parsed.data, ctx);
      setPlans(result);
      const top = getTopDoorToDoorPlan(result);
      setSelected(top);
      setRequest(parsed.data);
    } catch (err) {
      setError(mapUserFacingError(err, 'Route planning failed. Check addresses and try again.'));
    } finally {
      setLoading(false);
    }
  };

  const top = getTopDoorToDoorPlan(plans);
  const hero = selected ?? top;
  const explanation = hero ? explainDoorToDoorPlan(hero, request) : '';
  const demo = isDemoMode();
  const usingFallback = plans.some((plan) => plan.source === 'fallback' || plan.source === 'demo');
  const usingLive = plans.some((plan) => plan.source === 'live');

  const [authError, setAuthError] = useState('');

  const stashPendingSave = useCallback(
    (plan: DoorToDoorPlan): void => {
      const label = saveDaily ? `Daily: ${request.origin} → ${request.destination}` : plan.title;
      stashPendingAuthSave({ type: 'travel_plan', plan, request, label });
    },
    [request, saveDaily],
  );

  const savePlan = async (plan: DoorToDoorPlan): Promise<void> => {
    setPendingPlan(plan);
    setAuthError('');
    if (signedIn) {
      const label = saveDaily ? `Daily: ${request.origin} → ${request.destination}` : plan.title;
      await persistPlan(plan, request, label);
      setStatus('Plan saved to your account.');
      clearPendingAuthSave();
      return;
    }
    stashPendingSave(plan);
    setSavePrompt(true);
  };

  const completeSave = async (): Promise<void> => {
    if (!pendingPlan) return;
    const label = saveDaily
      ? `Daily: ${request.origin} → ${request.destination}`
      : pendingPlan.title;
    await persistPlan(pendingPlan, request, label);
    setStatus('Plan saved to your profile.');
    setSavePrompt(false);
    setPendingPlan(null);
    clearPendingAuthSave();
  };

  const signInThenSave = async (action: () => Promise<unknown>): Promise<void> => {
    if (pendingPlan) stashPendingSave(pendingPlan);
    setAuthError('');
    try {
      await action();
      await completeSave();
    } catch (err) {
      setAuthError(
        mapUserFacingError(err, 'Sign-in failed. Your route is still on screen — try again.'),
      );
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-headline-lg">Door-to-door travel planner</h1>
      {hero ? (
        <RecommendationHero
          recommendation={`Recommended: ${hero.title}`}
          why={explanation}
          numbers={[
            `~${hero.co2eSavedComparedToCabKg} kg ${co2Text()} saved vs cab`,
            `~₹${hero.moneyComparedToCabInr} saved vs cab`,
            `${hero.timeComparedToCabMinutes >= 0 ? '+' : ''}${hero.timeComparedToCabMinutes} min vs cab`,
            `Weather: ${hero.weatherSuitability} · AQI: ${hero.aqiSuitability}`,
            `Source: ${sourceLabel(hero, demo)}`,
          ]}
          alternatives={hero.blockedReasons.join('; ') || 'Cab remains available door-to-door.'}
          confidence={
            hero.source === 'live'
              ? 'live-ready'
              : hero.source === 'fallback'
                ? 'directional'
                : 'demo'
          }
        />
      ) : (
        <RecommendationHero
          recommendation="Compare door-to-door routes"
          why="Enter origin and destination for multimodal plans with weather and AQI guardrails."
          confidence="directional"
        />
      )}
      {usingFallback && !demo ? (
        <p className="text-body-sm text-confidence-estimate" role="status">
          {fallbackUserMessage}
        </p>
      ) : null}
      {demo ? (
        <p className="text-body-sm text-confidence-estimate" role="status">
          Sample route data for this comparison.
        </p>
      ) : null}
      {usingLive ? (
        <p className="text-body-sm text-confidence-high" role="status">
          Live route data loaded for this comparison.
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="ghost"
          onClick={() => {
            const next = defaultRequest('Spectra Raaya, Siddapura', 'Google Ananta, Bellandur');
            syncOrigin({ label: next.origin });
            syncDestination({ label: next.destination });
            void runPlan(next);
          }}
        >
          Try Spectra Raaya → Google Ananta
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            const next = defaultRequest('Siddapura, Bengaluru', 'Bellandur, Bengaluru');
            syncOrigin({ label: next.origin });
            syncDestination({ label: next.destination });
            void runPlan(next);
          }}
        >
          Try Siddapura → Bellandur
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            const next = defaultRequest('Bengaluru, India', 'Mysuru, India');
            syncOrigin({ label: next.origin });
            syncDestination({ label: next.destination });
            void runPlan(next);
          }}
        >
          Try Bengaluru → Mysuru
        </Button>
      </div>
      <MapPicker
        origin={originPlace}
        destination={destinationPlace}
        onOriginChange={syncOrigin}
        onDestinationChange={syncDestination}
        encodedPolyline={hero?.encodedPolyline}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Input
          id="datetime"
          label="Date/time"
          type="datetime-local"
          value={request.dateTime.slice(0, 16)}
          onChange={(e) =>
            setRequest({ ...request, dateTime: new Date(e.target.value).toISOString() })
          }
        />
        <Input
          id="max-walk"
          label="Max walking (m)"
          type="number"
          value={request.maxWalkingDistanceMeters}
          onChange={(e) =>
            setRequest({ ...request, maxWalkingDistanceMeters: Number(e.target.value) })
          }
        />
        <Select
          id="family"
          label="Travelling"
          value={request.family ? 'family' : 'solo'}
          onChange={(e) =>
            setRequest({
              ...request,
              family: e.target.value === 'family',
              alone: e.target.value === 'solo',
            })
          }
          options={[
            { value: 'solo', label: 'Solo' },
            { value: 'family', label: 'Family' },
          ]}
        />
        <Select
          id="luggage"
          label="Luggage"
          value={request.luggage ? 'yes' : 'no'}
          onChange={(e) => setRequest({ ...request, luggage: e.target.value === 'yes' })}
          options={[
            { value: 'no', label: 'No' },
            { value: 'yes', label: 'Yes' },
          ]}
        />
        <Select
          id="safety"
          label="Safety concern at night"
          value={request.safetyConcern ? 'yes' : 'no'}
          onChange={(e) => setRequest({ ...request, safetyConcern: e.target.value === 'yes' })}
          options={[
            { value: 'no', label: 'No' },
            { value: 'yes', label: 'Yes' },
          ]}
        />
        <Input
          id="max-extra"
          label="Max extra minutes vs cab"
          type="number"
          value={request.maxExtraMinutes}
          onChange={(e) => setRequest({ ...request, maxExtraMinutes: Number(e.target.value) })}
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={saveDaily}
          onChange={(e) => setSaveDaily(e.target.checked)}
        />
        Save as daily plan after comparison
      </label>
      <Button onClick={() => void runPlan(request)} disabled={loading}>
        {loading ? 'Planning...' : 'Plan route'}
      </Button>
      {error ? (
        <p role="alert" className="text-body-sm text-error">
          {error}
        </p>
      ) : null}
      {status ? (
        <p role="status" className="text-body-sm text-confidence-high">
          {status}
        </p>
      ) : null}
      {hero ? (
        <RouteStepsPanel
          legs={hero.legs}
          title="Recommended route steps"
          liveSource={hero.source}
        />
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        {plans.map((plan) => (
          <DoorToDoorPlanCard
            key={plan.id}
            plan={plan}
            onSelect={() => setSelected(plan)}
            onSave={(p) => void savePlan(p)}
          />
        ))}
      </div>
      <AssumptionsPanel
        items={[
          'Carbon figures use standard emission factors — not AI guesses.',
          'Fares and travel times are estimates unless marked as a live route.',
          'Bad weather or air quality may limit walking or two-wheeler legs.',
          'Drag the map pin if the pickup point looks wrong.',
        ]}
      />
      <SavePlanPrompt
        open={savePrompt}
        onClose={() => setSavePrompt(false)}
        onSaveGuest={() => void continueAsGuest().then(() => completeSave())}
        onSaveSignedIn={() => void completeSave()}
        onGoogle={() => void signInThenSave(() => signInWithGoogle())}
        onEmailSignUp={() => setAuthMode('signup')}
        onEmailSignIn={() => setAuthMode('signin')}
      />
      {authError ? (
        <p role="alert" className="text-body-sm text-error">
          {authError}
        </p>
      ) : null}
      {authMode ? (
        <Modal
          open
          title={authMode === 'signup' ? 'Sign up with email' : 'Sign in with email'}
          titleId="travel-auth-title"
          onClose={() => setAuthMode(null)}
        >
          <div className="mt-4 grid gap-3">
            <Input
              id="auth-email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              id="auth-password"
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button
              onClick={() =>
                void signInThenSave(() =>
                  authMode === 'signup'
                    ? signUpWithEmail(email, password)
                    : signInWithEmail(email, password),
                ).then(() => setAuthMode(null))
              }
            >
              {authMode === 'signup' ? 'Create account and save' : 'Sign in and save'}
            </Button>
            <Button variant="ghost" onClick={() => setAuthMode(null)}>
              Cancel
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
};
