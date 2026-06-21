import { useState } from 'react';
import {
  geolocationStatusMessage,
  requestHighAccuracyLocation,
  type GeolocationStatus,
} from '@/lib/maps/geolocation';

export const useCurrentLocation = (
  onOriginChange: (place: { label: string; lat: number; lng: number }) => void,
  accuracyCircle: React.RefObject<google.maps.Circle | null>,
  mapInstance: React.RefObject<google.maps.Map | null>,
) => {
  const [geoStatus, setGeoStatus] = useState<GeolocationStatus>('idle');
  const [accuracyMeters, setAccuracyMeters] = useState<number | null>(null);

  const handleCurrentLocation = async (): Promise<void> => {
    setGeoStatus('loading');
    try {
      const result = await requestHighAccuracyLocation();
      const place = {
        label: `${result.lat.toFixed(5)}, ${result.lng.toFixed(5)}`,
        lat: result.lat,
        lng: result.lng,
      };
      onOriginChange(place);
      setAccuracyMeters(result.accuracyMeters);
      setGeoStatus('success');
      if (accuracyCircle.current && mapInstance.current) {
        accuracyCircle.current.setCenter({ lat: result.lat, lng: result.lng });
        accuracyCircle.current.setRadius(result.accuracyMeters);
        accuracyCircle.current.setMap(mapInstance.current);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unavailable';
      setGeoStatus(message === 'denied' ? 'denied' : 'unavailable');
      setAccuracyMeters(null);
      accuracyCircle.current?.setMap(null);
    }
  };

  const statusText =
    geoStatus === 'success' && accuracyMeters !== null
      ? `Location ~${accuracyMeters}m accuracy. Adjust pin if needed.`
      : geolocationStatusMessage(geoStatus);

  return { handleCurrentLocation, statusText };
};
