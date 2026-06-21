import { Button } from '@/components/ui/Button';
import { PlacesSearchInput } from '@/components/maps/PlacesSearchInput';
import type { PlaceSelection } from '@/types/doorToDoor';

interface MapPickerControlsProps {
  origin: PlaceSelection;
  destination: PlaceSelection;
  onOriginChange: (place: PlaceSelection) => void;
  onDestinationChange: (place: PlaceSelection) => void;
  onCurrentLocation: () => void;
  onSetOriginPin: () => void;
  onSetDestinationPin: () => void;
}

export const MapPickerControls = ({
  origin,
  destination,
  onOriginChange,
  onDestinationChange,
  onCurrentLocation,
  onSetOriginPin,
  onSetDestinationPin,
}: MapPickerControlsProps) => (
  <>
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
      <Button type="button" variant="secondary" onClick={onCurrentLocation}>
        Use my current location
      </Button>
      <Button type="button" variant="ghost" onClick={onSetOriginPin}>
        Set origin pin on map
      </Button>
      <Button type="button" variant="ghost" onClick={onSetDestinationPin}>
        Set destination pin on map
      </Button>
    </div>
  </>
);
