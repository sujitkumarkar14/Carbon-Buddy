import { co2Text } from '@/lib/format/co2';
import { useState } from 'react';
import { ActionCard } from '@/components/cards/ActionCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProfileEmptyActions } from '@/components/demo/ProfileEmptyActions';
import { LoadSampleProfileButton } from '@/components/demo/LoadSampleProfileButton';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { RecommendationHero } from '@/components/ui/RecommendationHero';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { getFirebaseDb, ensureAnonymousAuth } from '@/lib/firebase/client';
import { saveRejectionRemote } from '@/lib/firebase/storage';
import { applyRejectionLearning } from '@/lib/scoring/rejectionLearning';
import { refreshRecommendations } from '@/hooks/useAppBootstrap';
import { useCarbonStore } from '@/hooks/useCarbonStore';
import { addActionRecord, setPreferenceWeights } from '@/stores/carbonStore';
import type { RejectionReason } from '@/types';

const rejectionOptions: Array<{ value: RejectionReason; label: string }> = [
  { value: 'too_slow', label: 'Too slow' },
  { value: 'too_expensive', label: 'Too expensive' },
  { value: 'unsafe', label: 'Unsafe' },
  { value: 'too_much_walking', label: 'Too much walking' },
  { value: 'too_hot', label: 'Too hot' },
  { value: 'aqi_too_poor', label: 'AQI too poor' },
  { value: 'carrying_luggage', label: 'Carrying luggage' },
  { value: 'not_reliable', label: 'Not reliable' },
  { value: 'not_interested', label: 'Not interested' },
];

export const TodayActionsPage = () => {
  const { todayActions, preferenceWeights, profile } = useCarbonStore();
  const [status, setStatus] = useState('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState<RejectionReason>('not_interested');

  const top = todayActions.find((a) => !a.hardRejected) ?? todayActions[0];

  const handleAccept = (actionId: string): void => {
    addActionRecord({ actionId, status: 'accepted', timestamp: new Date().toISOString() });
    setStatus(`Accepted action ${actionId}`);
  };

  const submitRejection = async (): Promise<void> => {
    if (!rejectingId) return;
    const record = {
      actionId: rejectingId,
      status: 'rejected' as const,
      rejectionReason: reason,
      timestamp: new Date().toISOString(),
    };
    addActionRecord(record);
    setPreferenceWeights(applyRejectionLearning(preferenceWeights, reason));
    const db = getFirebaseDb();
    const uid = await ensureAnonymousAuth();
    if (db && uid) await saveRejectionRemote(db, uid, record);
    await refreshRecommendations();
    setRejectingId(null);
    setStatus("Got it — we'll rank things differently next time.");
  };

  if (!profile) {
    return (
      <EmptyState message="No profile yet. Load sample profile or build your Carbon Twin.">
        <ProfileEmptyActions />
      </EmptyState>
    );
  }

  if (todayActions.length === 0) {
    return (
      <EmptyState message="No actions ranked yet. Refresh from dashboard or load sample profile.">
        <LoadSampleProfileButton />
        <Link to="/dashboard">
          <Button variant="ghost">View dashboard</Button>
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-headline-lg">Today&apos;s Autopilot Actions</h1>
      {top ? (
        <RecommendationHero
          recommendation={top.title}
          why={top.whyRecommended}
          numbers={[
            `~${top.co2SavedGrams}g ${co2Text()} saved`,
            `₹${top.moneySavedInr} money impact`,
            `${top.timeImpactMinutes} min time impact · ${top.effort} effort · ${Math.round(top.confidence * 100)}% confidence`,
          ]}
          alternatives={
            top.weatherReason ??
            top.aqiReason ??
            'Reject with a reason to personalize future rankings.'
          }
          confidence={top.isDemo ? 'demo' : 'high'}
        />
      ) : null}
      <p className="text-body-md text-muted-foreground">
        Decision assistant ranked for your city, weather, air quality, and constraints.
      </p>
      <div aria-live="polite" className="sr-only">
        {status}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {todayActions.map((action) => (
          <ActionCard
            key={action.id}
            action={action}
            onAccept={handleAccept}
            onReject={(id) => setRejectingId(id)}
            onAlternative={(id) =>
              addActionRecord({
                actionId: id,
                status: 'alternative',
                timestamp: new Date().toISOString(),
              })
            }
          />
        ))}
      </div>
      {rejectingId ? (
        <Modal
          open
          title="Why isn't this practical?"
          titleId="reject-reason-title"
          onClose={() => setRejectingId(null)}
        >
          <Select
            id="reject-reason"
            label="Reason"
            value={reason}
            onChange={(event) => setReason(event.target.value as RejectionReason)}
            options={rejectionOptions}
          />
          <div className="mt-4 flex gap-2">
            <Button size="sm" onClick={() => void submitRejection()}>
              Submit
            </Button>
            <Button size="sm" variant="outline" onClick={() => setRejectingId(null)}>
              Cancel
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
};
