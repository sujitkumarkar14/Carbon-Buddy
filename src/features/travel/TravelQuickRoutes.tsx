import { Button } from '@/components/ui/Button';
import { DEMO_ROUTE_PRESETS } from './travelDefaults';

interface TravelQuickRoutesProps {
  onSelect: (origin: string, destination: string) => void;
}

export const TravelQuickRoutes = ({ onSelect }: TravelQuickRoutesProps) => (
  <div className="flex flex-wrap gap-2">
    {DEMO_ROUTE_PRESETS.map((preset) => (
      <Button
        key={preset.label}
        variant="ghost"
        onClick={() => onSelect(preset.origin, preset.destination)}
      >
        {preset.label}
      </Button>
    ))}
  </div>
);
