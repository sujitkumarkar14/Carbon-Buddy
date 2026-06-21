import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { TravelPlanRequest } from '@/types/doorToDoor';

interface TravelPlannerFormProps {
  request: TravelPlanRequest;
  saveDaily: boolean;
  loading: boolean;
  onRequestChange: (next: TravelPlanRequest) => void;
  onSaveDailyChange: (checked: boolean) => void;
  onPlan: () => void;
}

export const TravelPlannerForm = ({
  request,
  saveDaily,
  loading,
  onRequestChange,
  onSaveDailyChange,
  onPlan,
}: TravelPlannerFormProps) => (
  <>
    <div className="grid gap-4 md:grid-cols-2">
      <Input
        id="datetime"
        label="Date/time"
        type="datetime-local"
        value={request.dateTime.slice(0, 16)}
        onChange={(e) =>
          onRequestChange({ ...request, dateTime: new Date(e.target.value).toISOString() })
        }
      />
      <Input
        id="max-walk"
        label="Max walking (m)"
        type="number"
        value={request.maxWalkingDistanceMeters}
        onChange={(e) =>
          onRequestChange({ ...request, maxWalkingDistanceMeters: Number(e.target.value) })
        }
      />
      <Select
        id="family"
        label="Travelling"
        value={request.family ? 'family' : 'solo'}
        onChange={(e) =>
          onRequestChange({
            ...request,
            family: e.target.value === 'family',
            alone: e.target.value === 'solo',
          })
        }
        options={[
          { value: 'solo', label: 'Solo' },
          { value: 'family', label: 'Family' },
        ]}
      />
      <Select
        id="luggage"
        label="Luggage"
        value={request.luggage ? 'yes' : 'no'}
        onChange={(e) => onRequestChange({ ...request, luggage: e.target.value === 'yes' })}
        options={[
          { value: 'no', label: 'No' },
          { value: 'yes', label: 'Yes' },
        ]}
      />
      <Select
        id="safety"
        label="Safety concern at night"
        value={request.safetyConcern ? 'yes' : 'no'}
        onChange={(e) => onRequestChange({ ...request, safetyConcern: e.target.value === 'yes' })}
        options={[
          { value: 'no', label: 'No' },
          { value: 'yes', label: 'Yes' },
        ]}
      />
      <Input
        id="max-extra"
        label="Max extra minutes vs cab"
        type="number"
        value={request.maxExtraMinutes}
        onChange={(e) => onRequestChange({ ...request, maxExtraMinutes: Number(e.target.value) })}
      />
    </div>
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={saveDaily}
        onChange={(e) => onSaveDailyChange(e.target.checked)}
      />
      Save as daily plan after comparison
    </label>
    <Button onClick={onPlan} disabled={loading}>
      {loading ? 'Planning...' : 'Plan route'}
    </Button>
  </>
);
