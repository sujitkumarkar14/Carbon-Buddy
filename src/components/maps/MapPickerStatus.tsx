import type { PlaceSelection } from '@/types/doorToDoor';
import { samePlace } from './mapPickerConstants';

interface MapPickerStatusProps {
  origin: PlaceSelection;
  destination: PlaceSelection;
  mapsKeyMissing: boolean;
  mapError: string;
  statusText: string;
}

export const MapPickerStatus = ({
  origin,
  destination,
  mapsKeyMissing,
  mapError,
  statusText,
}: MapPickerStatusProps) => {
  const placeError = samePlace(origin, destination)
    ? 'Origin and destination must be different.'
    : '';

  return (
    <>
      <p className="text-body-sm text-muted-foreground">
        High-accuracy location requested. Accuracy depends on your device, browser, and OS. You can
        adjust the pin manually.
      </p>
      <p className="text-body-sm text-muted-foreground">
        Your current location is used only for this route unless you save the plan.
      </p>
      {mapsKeyMissing ? (
        <p role="status" className="text-body-sm text-confidence-estimate">
          Interactive map unavailable. You can still search addresses above.
        </p>
      ) : null}
      <p className="text-sm" aria-live="polite">
        {statusText}
      </p>
      <p className="text-body-sm text-muted-foreground">
        Origin: {origin.label}
        {origin.lat !== undefined ? ` (${origin.lat.toFixed(5)}, ${origin.lng?.toFixed(5)})` : ''}
      </p>
      <p className="text-body-sm text-muted-foreground">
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
    </>
  );
};
