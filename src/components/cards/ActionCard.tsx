import { mapUserFacingError } from '@/lib/firebase/callableErrors';
import { useState } from 'react';
import type { CarbonAction } from '@/types';
import { fetchActionExplanation } from '@/lib/ai/explainRecommendation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { Co2 } from '@/components/ui/Co2';

interface ActionCardProps {
  action: CarbonAction;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  onAlternative: (id: string) => void;
}

export const ActionCard = ({ action, onAccept, onReject, onAlternative }: ActionCardProps) => {
  const [explanation, setExplanation] = useState('');
  const [explainError, setExplainError] = useState('');
  const [loadingExplain, setLoadingExplain] = useState(false);

  const loadExplanation = async (): Promise<void> => {
    setLoadingExplain(true);
    setExplainError('');
    try {
      const text = await fetchActionExplanation(action.title, action.co2SavedGrams);
      setExplanation(text);
    } catch (error) {
      setExplainError(
        mapUserFacingError(
          error,
          'Could not load AI explanation. The recommendation still uses deterministic scoring.',
        ),
      );
    } finally {
      setLoadingExplain(false);
    }
  };

  return (
    <Card
      title={action.title}
      badge={action.isDemo ? 'Demo estimate' : undefined}
      ariaLabel={`Action recommendation: ${action.title}`}
    >
      <dl className="grid grid-cols-2 gap-3 text-body-sm">
        <div>
          <dt className="text-body-sm font-medium text-muted-foreground">
            <Co2 /> saved
          </dt>
          <dd className="text-mono-data">{action.co2SavedGrams}g</dd>
        </div>
        <div>
          <dt className="text-body-sm font-medium text-muted-foreground">Money</dt>
          <dd className="text-mono-data">₹{action.moneySavedInr}</dd>
        </div>
        <div>
          <dt className="text-body-sm font-medium text-muted-foreground">Time</dt>
          <dd className="text-mono-data">{action.timeImpactMinutes} min</dd>
        </div>
        <div>
          <dt className="text-body-sm font-medium text-muted-foreground">Effort</dt>
          <dd className="capitalize">{action.effort}</dd>
        </div>
        <div>
          <dt className="text-body-sm font-medium text-muted-foreground">Confidence</dt>
          <dd className="text-mono-data">{Math.round(action.confidence * 100)}%</dd>
        </div>
      </dl>
      <p className="mt-3 text-body-sm font-medium text-muted-foreground">Why recommended</p>
      <p className="text-body-sm text-foreground/80">{action.whyRecommended}</p>
      {action.hardRejected ? (
        <p className="mt-2 flex items-start gap-2 text-body-sm text-confidence-estimate">
          <Icon name="block" size="sm" />
          Blocked right now — see alternative above or accept a transit option.
        </p>
      ) : null}
      {action.weatherReason ? (
        <p className="mt-1 text-body-sm text-confidence-estimate">{action.weatherReason}</p>
      ) : null}
      {action.aqiReason ? (
        <p className="mt-1 text-body-sm text-confidence-estimate">{action.aqiReason}</p>
      ) : null}
      {explanation ? (
        <p className="mt-2 rounded-lg border border-ai-sparkle/20 bg-ai-sparkle/5 p-3 text-body-sm">
          <span className="mb-1 flex items-center gap-1 text-label-md text-ai-sparkle">
            <Icon name="auto_awesome" size="sm" className="animate-sparkle" />
            AI insight
          </span>
          {explanation}
        </p>
      ) : null}
      {explainError ? (
        <p role="alert" className="mt-2 text-body-sm text-error">
          {explainError}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => onAccept(action.id)}>
          Accept
        </Button>
        <Button size="sm" variant="outline" onClick={() => onReject(action.id)}>
          Not practical
        </Button>
        <Button size="sm" variant="ghost" onClick={() => onAlternative(action.id)}>
          Show alternative
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => void loadExplanation()}
          disabled={loadingExplain}
        >
          {loadingExplain ? 'Loading...' : 'Why this?'}
        </Button>
      </div>
    </Card>
  );
};
