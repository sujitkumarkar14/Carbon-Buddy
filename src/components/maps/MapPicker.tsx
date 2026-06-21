import { useEffect, useRef, useState } from 'react';
import { config } from '@/lib/config/config';
import { loadGoogleMaps } from '@/lib/google/mapsLoader';
import {
  geolocationStatusMessage,
  requestHighAccuracyLocation,
  type GeolocationStatus,
} from '@/lib/maps/geolocation';
import type { PlaceSelection } from '@/types/doorToDoor';
import { PlacesSearchInput } from '@/components/maps/PlacesSearchInput';
import { Button } from '@/components/ui/Button';

interface MapPickerProps {
  origin: PlaceSelection;
  destination: PlaceSelection;
  onOriginChange: (place: PlaceSelection) => void;
  onDestinationChange: (place: PlaceSelection) => void;
  encodedPolyline?: string;
}

const DEFAULT_CENTER = { lat: 12.9716, lng: 77.5946 };

const samePlace = (a: PlaceSelection, b: PlaceSelection): boolean =>
  a.label.trim().toLowerCase() === b.label.trim().toLowerCase() &&
  a.lat === b.lat &&
  a.lng === b.lng;

export const MapPicker = ({
  origin,
  destination,
  onOriginChange,
  onDestinationChange,
  encodedPolyline,
}: MapPickerProps) => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const originMarker = useRef<google.maps.Marker | null>(null);
  const destinationMarker = useRef<google.maps.Marker | null>(null);
  const accuracyCircle = useRef<google.maps.Circle | null>(null);
  const routeLine = useRef<google.maps.Polyline | null>(null);
  const [activePin, setActivePin] = useState<'origin' | 'destination'>('origin');
  const activePinRef = useRef<'origin' | 'destination'>('origin');
  useEffect(() => {
    activePinRef.current = activePin;
  }, [activePin]);
  const [geoStatus, setGeoStatus] = useState<GeolocationStatus>('idle');
  const [accuracyMeters, setAccuracyMeters] = useState<number | null>(null);
  const [mapError, setMapError] = useState('');
  const [mapReady, setMapReady] = useState(false);
  const placeError = samePlace(origin, destination)
    ? 'Origin and destination must be different.'
    : '';
  const mapsKeyMissing = !config.googleMapsApiKey;

  useEffect(() => {
    if (mapsKeyMissing) return;
    let cancelled = false;
    void loadGoogleMaps()
      .then(() => {
        if (cancelled || !mapRef.current || !window.google?.maps) return;
        const center = DEFAULT_CENTER;
        const map = new google.maps.Map(mapRef.current, {
          center,
          zoom: 13,
          disableDefaultUI: false,
        });
        mapInstance.current = map;
        const originMarkerInstance = new google.maps.Marker({
          map,
          position: center,
          draggable: true,
          label: 'A',
          title: 'Origin',
        });
        const destinationMarkerInstance = new google.maps.Marker({
          map,
          position: { lat: center.lat + 0.01, lng: center.lng + 0.01 },
          draggable: true,
          label: 'B',
          title: 'Destination',
        });
        originMarker.current = originMarkerInstance;
        destinationMarker.current = destinationMarkerInstance;
        accuracyCircle.current = new google.maps.Circle({
          map,
          center,
          radius: 50,
          fillColor: '#2563eb',
          fillOpacity: 0.15,
          strokeOpacity: 0,
        });
        accuracyCircle.current.setMap(null);
        originMarkerInstance.addListener('dragend', () => {
          const pos = originMarkerInstance.getPosition();
          if (!pos) return;
          onOriginChange({
            label: `${pos.lat().toFixed(5)}, ${pos.lng().toFixed(5)}`,
            lat: pos.lat(),
            lng: pos.lng(),
          });
        });
        destinationMarkerInstance.addListener('dragend', () => {
          const pos = destinationMarkerInstance.getPosition();
          if (!pos) return;
          onDestinationChange({
            label: `${pos.lat().toFixed(5)}, ${pos.lng().toFixed(5)}`,
            lat: pos.lat(),
            lng: pos.lng(),
          });
        });
        map.addListener('click', (event) => {
          const lat = event.latLng?.lat();
          const lng = event.latLng?.lng();
          if (lat === undefined || lng === undefined) return;
          const place = { label: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, lat, lng };
          if (activePinRef.current === 'origin') onOriginChange(place);
          else onDestinationChange(place);
        });
        setMapReady(true);
        window.setTimeout(() => {
          if (mapInstance.current) google.maps.event.trigger(mapInstance.current, 'resize');
        }, 100);
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error
            ? error.message
            : 'Google Maps could not load. Use search fields instead.';
        setMapError(message);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- map initializes once
  }, [mapsKeyMissing]);

  useEffect(() => {
    if (!mapRef.current || !mapInstance.current || !mapReady) return;
    const observer = new ResizeObserver(() => {
      if (mapInstance.current) google.maps.event.trigger(mapInstance.current, 'resize');
    });
    observer.observe(mapRef.current);
    return () => observer.disconnect();
  }, [mapReady]);

  useEffect(() => {
    if (!originMarker.current || origin.lat === undefined || origin.lng === undefined) return;
    originMarker.current.setPosition({ lat: origin.lat, lng: origin.lng });
    mapInstance.current?.setCenter({ lat: origin.lat, lng: origin.lng });
  }, [origin.lat, origin.lng]);

  useEffect(() => {
    if (
      !destinationMarker.current ||
      destination.lat === undefined ||
      destination.lng === undefined
    )
      return;
    destinationMarker.current.setPosition({ lat: destination.lat, lng: destination.lng });
  }, [destination.lat, destination.lng]);

  useEffect(() => {
    if (!window.google?.maps) return;
    if (!routeLine.current)
      routeLine.current = new google.maps.Polyline({ strokeColor: '#16a34a', strokeWeight: 4 });
    if (!encodedPolyline || !mapInstance.current || !window.google.maps.geometry?.encoding) {
      routeLine.current.setMap(null);
      return;
    }
    const path = google.maps.geometry.encoding.decodePath(encodedPolyline);
    routeLine.current.setPath(path);
    routeLine.current.setMap(mapInstance.current);
  }, [encodedPolyline, mapReady]);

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

  return (
    <section aria-label="Map location picker" className="surface-card space-y-3 p-4 md:p-6">
      <p className="text-body-sm text-on-surface-variant">
        High-accuracy location requested. Accuracy depends on your device, browser, and OS. You can
        adjust the pin manually.
      </p>
      <p className="text-body-sm text-on-surface-variant">
        Your current location is used only for this route unless you save the plan.
      </p>
      {mapsKeyMissing ? (
        <p role="status" className="text-body-sm text-confidence-estimate">
          Interactive map unavailable. You can still search addresses above.
        </p>
      ) : null}
      <div className="grid gap-3 md:grid-cols-2">
        <PlacesSearchInput
          label="Origin search"
          defaultValue={origin.label}
          onPlaceSelected={onOriginChange}
        />
        <PlacesSearchInput
          label="Destination search"
          defaultValue={destination.label}
          onPlaceSelected={onDestinationChange}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" onClick={() => void handleCurrentLocation()}>
          Use my current location
        </Button>
        <Button type="button" variant="ghost" onClick={() => setActivePin('origin')}>
          Set origin pin on map
        </Button>
        <Button type="button" variant="ghost" onClick={() => setActivePin('destination')}>
          Set destination pin on map
        </Button>
      </div>
      <p className="text-sm" aria-live="polite">
        {geoStatus === 'success' && accuracyMeters !== null
          ? `Location ~${accuracyMeters}m accuracy. Adjust pin if needed.`
          : geolocationStatusMessage(geoStatus)}
      </p>
      <p className="text-body-sm text-on-surface-variant">
        Origin: {origin.label}
        {origin.lat !== undefined ? ` (${origin.lat.toFixed(5)}, ${origin.lng?.toFixed(5)})` : ''}
      </p>
      <p className="text-body-sm text-on-surface-variant">
        Destination: {destination.label}
        {destination.lat !== undefined
          ? ` (${destination.lat.toFixed(5)}, ${destination.lng?.toFixed(5)})`
          : ''}
      </p>
      {placeError ? (
        <p role="alert" className="text-body-sm text-error">
          {placeError}
        </p>
      ) : null}
      {mapError ? (
        <p role="alert" className="text-body-sm text-confidence-estimate">
          {mapError}
        </p>
      ) : null}
      {!mapsKeyMissing ? (
        <div ref={mapRef} className="h-72 w-full rounded-lg bg-surface-container" />
      ) : null}
    </section>
  );
};
