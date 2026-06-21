import { mapUserFacingError } from '@/lib/firebase/callableErrors';
import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { fetchNearbyTransitLive } from '@/lib/google/adapters/liveTransit';
import { isDemoMode } from '@/lib/google/providerFactory';
import { useCarbonStore } from '@/hooks/useCarbonStore';
import { defaultProfile } from '@/stores/carbonStore';

export const NearbyTransitCard = () => {
  const { profile } = useCarbonStore();
  const [places, setPlaces] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const active = profile ?? defaultProfile();
    void fetchNearbyTransitLive(active.latitude, active.longitude)
      .then(setPlaces)
      .catch((error: unknown) =>
        setError(mapUserFacingError(error, 'Could not load nearby transit.')),
      );
  }, [profile]);

  return (
    <Card
      title="Nearby low-carbon access"
      badge={isDemoMode() ? 'Demo estimate' : undefined}
      ariaLabel="Nearby transit access points"
    >
      {error ? (
        <p role="alert" className="text-body-sm text-error">
          {error}
        </p>
      ) : null}
      {places.length > 0 ? (
        <ul className="list-disc space-y-1 pl-5 text-body-sm">
          {places.map((place) => (
            <li key={place}>{place}</li>
          ))}
        </ul>
      ) : (
        !error && (
          <p className="text-body-sm text-on-surface-variant" role="status" aria-live="polite">
            Loading nearby transit...
          </p>
        )
      )}
    </Card>
  );
};
