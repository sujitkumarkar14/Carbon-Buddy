import { useEffect } from 'react';

export const useMarkerPositions = (
  mapInstance: React.RefObject<google.maps.Map | null>,
  originMarker: React.RefObject<google.maps.Marker | null>,
  destinationMarker: React.RefObject<google.maps.Marker | null>,
  origin: { lat?: number; lng?: number },
  destination: { lat?: number; lng?: number },
  mapReady: boolean,
): void => {
  useEffect(() => {
    if (!originMarker.current || origin.lat === undefined || origin.lng === undefined) return;
    originMarker.current.setPosition({ lat: origin.lat, lng: origin.lng });
    mapInstance.current?.setCenter({ lat: origin.lat, lng: origin.lng });
  }, [mapInstance, origin.lat, origin.lng, originMarker]);

  useEffect(() => {
    if (
      !destinationMarker.current ||
      destination.lat === undefined ||
      destination.lng === undefined
    )
      return;
    destinationMarker.current.setPosition({ lat: destination.lat, lng: destination.lng });
  }, [destination.lat, destination.lng, destinationMarker, mapReady]);
};
