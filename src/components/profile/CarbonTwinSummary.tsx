import { Link } from 'react-router-dom';
import type { CarbonProfile } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface CarbonTwinSummaryProps {
  profile: CarbonProfile | null;
}

export const CarbonTwinSummary = ({ profile }: CarbonTwinSummaryProps) => (
  <Card title="Carbon Twin" ariaLabel="Carbon Twin summary">
    {profile ? (
      <>
        <dl className="grid gap-3 text-body-sm md:grid-cols-2">
          <div>
            <dt className="text-label-md text-on-surface-variant">City</dt>
            <dd className="text-mono-data">{profile.city}</dd>
          </div>
          <div>
            <dt className="text-label-md text-on-surface-variant">Commute</dt>
            <dd className="capitalize">
              {profile.commuteMode} · {profile.commuteDistanceKm} km
            </dd>
          </div>
          <div>
            <dt className="text-label-md text-on-surface-variant">Food pattern</dt>
            <dd className="capitalize">{profile.foodPattern.replace('_', ' ')}</dd>
          </div>
          <div>
            <dt className="text-label-md text-on-surface-variant">AI chats / day</dt>
            <dd className="text-mono-data">{profile.aiChatsPerDay}</dd>
          </div>
        </dl>
        <Link to="/onboarding" className="mt-4 inline-block">
          <Button size="sm" variant="secondary">
            Edit Carbon Twin
          </Button>
        </Link>
      </>
    ) : (
      <p className="text-body-sm text-on-surface-variant">
        No Carbon Twin yet.{' '}
        <Link to="/onboarding" className="font-medium text-primary underline">
          Build one
        </Link>
      </p>
    )}
  </Card>
);
