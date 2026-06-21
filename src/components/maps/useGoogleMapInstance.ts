import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { config } from '@/lib/config/config';
import { loadGoogleMaps } from '@/lib/google/mapsLoader';
import { DEFAULT_MAP_CENTER } from './mapPickerConstants';

export const useGoogleMapInstance = (
  onOriginChange: (place: { label: string; lat: number; lng: number }) => void,
  onDestinationChange: (place: { label: string; lat: number; lng: number }) => void,
  activePinRef: MutableRefObject<'origin' | 'destination'>,
) => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const originMarker = useRef<google.maps.Marker | null>(null);
  const destinationMarker = useRef<google.maps.Marker | null>(null);
  const accuracyCircle = useRef<google.maps.Circle | null>(null);
  const routeLine = useRef<google.maps.Polyline | null>(null);
  const [mapError, setMapError] = useState('');
  const [mapReady, setMapReady] = useState(false);
  const mapsKeyMissing = !config.googleMapsApiKey;

  useEffect(() => {
    if (mapsKeyMissing) return;
    let cancelled = false;
    void loadGoogleMaps()
      .then(() => {
        if (cancelled || !mapRef.current || !window.google?.maps) return;
        const center = DEFAULT_MAP_CENTER;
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
        map.addListener('click', (event: google.maps.MapMouseEvent) => {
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
  }, [activePinRef, mapsKeyMissing, onDestinationChange, onOriginChange]);

  useEffect(() => {
    if (!mapRef.current || !mapInstance.current || !mapReady) return;
    const observer = new ResizeObserver(() => {
      if (mapInstance.current) google.maps.event.trigger(mapInstance.current, 'resize');
    });
    observer.observe(mapRef.current);
    return () => observer.disconnect();
  }, [mapReady]);

  return {
    mapRef,
    mapInstance,
    originMarker,
    destinationMarker,
    accuracyCircle,
    routeLine,
    mapError,
    mapReady,
    mapsKeyMissing,
  };
};
