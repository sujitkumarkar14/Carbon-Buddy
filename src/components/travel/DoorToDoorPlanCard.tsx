import { useState } from 'react';
import type { DoorToDoorPlan } from '@/types/doorToDoor';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EstimateBadge } from '@/components/ui/EstimateBadge';
import { RouteStepsPanel } from '@/components/travel/RouteStepsPanel';
import { Co2 } from '@/components/ui/Co2';

interface DoorToDoorPlanCardProps {
  plan: DoorToDoorPlan;
  onSave?: (plan: DoorToDoorPlan) => void;
  onSelect?: (plan: DoorToDoorPlan) => void;
  saveDisabled?: boolean;
}

const sourceBadgeKind = (
  source: DoorToDoorPlan['source'],
): 'live' | 'fallback' | 'demo' | 'directional' => {
  if (source === 'live') return 'live';
  if (source === 'fallback') return 'fallback';
  if (source === 'demo') return 'demo';
  return 'directional';
};

export const DoorToDoorPlanCard = ({
  plan,
  onSave,
  onSelect,
  saveDisabled,
}: DoorToDoorPlanCardProps) => {
  const [showSteps, setShowSteps] = useState(false);
  const sourceKind = sourceBadgeKind(plan.source);
  return (
    <Card
      title={plan.title}
      badge={
        sourceKind === 'live'
          ? 'Live Google route'
          : sourceKind === 'fallback'
            ? 'Fallback estimate'
            : undefined
      }
      ariaLabel={`Route plan ${plan.title}`}
    >
      <div className="mb-2 flex flex-wrap gap-1">
        {plan.badges.map((badge) => (
          <span
            key={badge}
            className="rounded-full bg-surface-container px-2 py-0.5 text-label-md text-on-surface-variant"
          >
            {badge}
          </span>
        ))}
        <EstimateBadge kind={plan.confidence === 'demo' ? 'demo' : sourceKind} />
      </div>
      <p className="text-body-sm text-on-surface-variant">{plan.summary}</p>
      <ul className="mt-2 space-y-1 text-body-sm">
        <li>
          Time: <span className="text-mono-data">{plan.totalDurationMinutes} min</span>
        </li>
        <li>
          Cost: <span className="text-mono-data">₹{plan.totalCostInr}</span>
        </li>
        <li>
          <Co2 />: <span className="text-mono-data">{plan.totalCo2eKg} kg</span>
        </li>
        <li>
          Walking: <span className="text-mono-data">{plan.totalWalkMeters}m</span>
        </li>
        <li>
          vs cab: <span className="text-mono-data">{plan.co2eSavedComparedToCabKg} kg</span> <Co2 />{' '}
          saved, ₹{plan.moneyComparedToCabInr} saved
        </li>
      </ul>
      {plan.blockedReasons.length > 0 ? (
        <p className="mt-2 text-body-sm text-confidence-estimate">
          {plan.blockedReasons.join('; ')}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {onSelect ? (
          <Button size="sm" variant="ghost" onClick={() => onSelect(plan)}>
            View on map
          </Button>
        ) : null}
        <Button size="sm" variant="ghost" onClick={() => setShowSteps((v) => !v)}>
          {showSteps ? 'Hide steps' : 'View steps'}
        </Button>
        {onSave ? (
          <Button
            size="sm"
            variant="secondary"
            disabled={saveDisabled}
            onClick={() => onSave(plan)}
          >
            Save plan
          </Button>
        ) : null}
      </div>
      {showSteps ? (
        <div className="mt-3">
          <RouteStepsPanel legs={plan.legs} liveSource={plan.source} />
        </div>
      ) : null}
    </Card>
  );
};
