import { useEffect, useRef, useState } from 'react';
import type { PlaceSelection } from '@/types/doorToDoor';
import { MapCanvas } from './MapCanvas';
import { MapPickerControls } from './MapPickerControls';
import { MapPickerStatus } from './MapPickerStatus';
import { useCurrentLocation } from './useCurrentLocation';
import { useMarkerPositions } from './useDraggableMarkers';
import { useGoogleMapInstance } from './useGoogleMapInstance';
import { useRoutePolyline } from './useRoutePolyline';

interface MapPickerProps {
  origin: PlaceSelection;
  destination: PlaceSelection;
  onOriginChange: (place: PlaceSelection) => void;
  onDestinationChange: (place: PlaceSelection) => void;
  encodedPolyline?: string;
}

export const MapPicker = ({
  origin,
  destination,
  onOriginChange,
  onDestinationChange,
  encodedPolyline,
}: MapPickerProps) => {
  const [activePin, setActivePin] = useState<'origin' | 'destination'>('origin');
  const activePinRef = useRef<'origin' | 'destination'>('origin');
  useEffect(() => {
    activePinRef.current = activePin;
  }, [activePin]);

  const map = useGoogleMapInstance(onOriginChange, onDestinationChange, activePinRef);
  useMarkerPositions(
    map.mapInstance,
    map.originMarker,
    map.destinationMarker,
    origin,
    destination,
    map.mapReady,
  );
  useRoutePolyline(map.mapInstance, map.routeLine, encodedPolyline, map.mapReady);
  const location = useCurrentLocation(onOriginChange, map.accuracyCircle, map.mapInstance);

  return (
    <section aria-label="Map location picker" className="surface-card space-y-3 p-4 md:p-6">
      <MapPickerStatus
        origin={origin}
        destination={destination}
        mapsKeyMissing={map.mapsKeyMissing}
        mapError={map.mapError}
        statusText={location.statusText}
      />
      <MapPickerControls
        origin={origin}
        destination={destination}
        onOriginChange={onOriginChange}
        onDestinationChange={onDestinationChange}
        onCurrentLocation={() => void location.handleCurrentLocation()}
        onSetOriginPin={() => setActivePin('origin')}
        onSetDestinationPin={() => setActivePin('destination')}
      />
      <MapCanvas mapRef={map.mapRef} hidden={map.mapsKeyMissing} />
    </section>
  );
};
