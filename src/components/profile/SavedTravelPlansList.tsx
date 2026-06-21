import { Link } from 'react-router-dom';
import type { SavedTravelPlan } from '@/types/doorToDoor';
import { Card } from '@/components/ui/Card';
import { dailyMessagePreview } from '@/lib/planners/doorToDoor/dailyMessagePreview';

interface SavedTravelPlansListProps {
  plans: SavedTravelPlan[];
}

export const SavedTravelPlansList = ({ plans }: SavedTravelPlansListProps) => (
  <Card title="Saved travel plans" ariaLabel="Saved travel plans">
    {plans.length === 0 ? (
      <p className="text-body-sm text-on-surface-variant">
        No saved plans yet.{' '}
        <Link to="/travel" className="font-medium text-primary underline">
          Plan a trip
        </Link>
      </p>
    ) : (
      <ul className="space-y-3">
        {plans.map((plan) => (
          <li key={plan.planId} className="surface-card p-4">
            <p className="text-title-md">{plan.label}</p>
            <p className="mt-1 text-body-sm text-on-surface-variant">
              {plan.origin} → {plan.destination} · {plan.selectedRouteMode.replace('_', ' ')}
            </p>
            <p className="mt-2 text-label-md text-on-surface-variant">
              {plan.recurrence === 'daily' ? 'Daily plan' : 'One-time'}
            </p>
            <p className="mt-2 text-body-sm text-on-surface-variant">{dailyMessagePreview(plan)}</p>
          </li>
        ))}
      </ul>
    )}
  </Card>
);
