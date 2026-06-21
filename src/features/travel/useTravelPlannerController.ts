import { useCallback, useState } from 'react';
import { ensurePlaceCoordinates } from '@/lib/maps/placesAutocomplete';
import { mapUserFacingError } from '@/lib/firebase/callableErrors';
import { loadDemoContext } from '@/lib/demo/demoContext';
import { getTopDoorToDoorPlan } from '@/lib/planners/doorToDoor/doorToDoorPlanner';
import {
  getDoorToDoorProvider,
  getAirQualityProvider,
  getWeatherProvider,
  isDemoMode,
} from '@/lib/google/providerFactory';
import { parseTravelPlanRequest } from '@/lib/validation/validators';
import { useCarbonStore } from '@/hooks/useCarbonStore';
import type { DoorToDoorPlan, PlaceSelection, TravelPlanRequest } from '@/types/doorToDoor';
import { defaultProfile } from '@/stores/carbonStore';
import { defaultTravelRequest } from './travelDefaults';

export const useTravelPlannerController = () => {
  const demoCtx = loadDemoContext();
  const { profile, weather, aqi, preferenceWeights } = useCarbonStore();
  const initialOrigin = demoCtx?.commuteOrigin ?? 'Spectra Raaya, Siddapura, Bengaluru';
  const initialDestination = demoCtx?.workDestinationLabel
    ? `${demoCtx.workDestinationLabel}, Bengaluru`
    : 'Google Ananta, Bellandur';

  const [request, setRequest] = useState<TravelPlanRequest>(
    defaultTravelRequest(initialOrigin, initialDestination),
  );
  const [originPlace, setOriginPlace] = useState<PlaceSelection>({ label: initialOrigin });
  const [destinationPlace, setDestinationPlace] = useState<PlaceSelection>({
    label: initialDestination,
  });
  const [plans, setPlans] = useState<DoorToDoorPlan[]>([]);
  const [selected, setSelected] = useState<DoorToDoorPlan | null>(null);
  const [saveDaily, setSaveDaily] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const syncOrigin = useCallback((place: PlaceSelection) => {
    setOriginPlace(place);
    setRequest((prev) => ({ ...prev, origin: place.label, originPlace: place }));
  }, []);

  const syncDestination = useCallback((place: PlaceSelection) => {
    setDestinationPlace(place);
    setRequest((prev) => ({ ...prev, destination: place.label, destinationPlace: place }));
  }, []);

  const runPlan = useCallback(
    async (input: TravelPlanRequest): Promise<void> => {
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
        setSelected(getTopDoorToDoorPlan(result));
        setRequest(parsed.data);
      } catch (err) {
        setError(mapUserFacingError(err, 'Route planning failed. Check addresses and try again.'));
      } finally {
        setLoading(false);
      }
    },
    [aqi, preferenceWeights, profile, syncDestination, syncOrigin, weather],
  );

  const applyPreset = useCallback(
    (origin: string, destination: string) => {
      const next = defaultTravelRequest(origin, destination);
      syncOrigin({ label: next.origin });
      syncDestination({ label: next.destination });
      void runPlan(next);
    },
    [runPlan, syncDestination, syncOrigin],
  );

  const top = getTopDoorToDoorPlan(plans);
  const hero = selected ?? top;
  const demo = isDemoMode();
  const usingFallback = plans.some((plan) => plan.source === 'fallback' || plan.source === 'demo');
  const usingLive = plans.some((plan) => plan.source === 'live');

  return {
    request,
    setRequest,
    originPlace,
    destinationPlace,
    syncOrigin,
    syncDestination,
    plans,
    selected,
    setSelected,
    saveDaily,
    setSaveDaily,
    error,
    loading,
    runPlan,
    applyPreset,
    hero,
    top,
    demo,
    usingFallback,
    usingLive,
  };
};
