import { mapUserFacingError } from '@/lib/firebase/callableErrors';
import { co2Text } from '@/lib/format/co2';
import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { RecommendationHero } from '@/components/ui/RecommendationHero';
import { AssumptionsPanel } from '@/components/ui/AssumptionsPanel';
import { loadDemoContext } from '@/lib/demo/demoContext';
import { fetchAIFootprintInsight } from '@/lib/ai/explainAIFootprint';
import {
  estimateDailyAIFootprint,
  getAIUsageAdvice,
} from '@/lib/ai-footprint/aiFootprintEstimator';
import { parseAIUsageLog } from '@/lib/validation/validators';
import { useCarbonStore } from '@/hooks/useCarbonStore';
import type { AIUsageLog, AIUseCategory } from '@/types';

const AI_ALTERNATIVES = [
  { task: 'Weather', use: 'Weather card in this app' },
  { task: 'Directions', use: 'Google Maps' },
  { task: 'Calculator', use: 'Phone calculator' },
  { task: 'Unit conversion', use: 'Converter app' },
  { task: 'Coding / debugging', use: 'AI is reasonable' },
  { task: 'Learning / explanation', use: 'AI is reasonable' },
  { task: 'Complex planning', use: 'AI is reasonable' },
];

export const AIFootprintPage = () => {
  const { profile } = useCarbonStore();
  const demoCtx = loadDemoContext();
  const [log, setLog] = useState<AIUsageLog>(() => ({
    date: new Date().toISOString().slice(0, 10),
    chatsCount: profile?.aiChatsPerDay ?? (demoCtx ? 20 : 5),
    avgQuestionWords: demoCtx?.aiAvgQuestionWords ?? 20,
    avgAnswerLength: 'medium',
    primaryUse: profile?.aiPrimaryUse ?? 'coding',
  }));
  const [insight, setInsight] = useState('');
  const [insightError, setInsightError] = useState('');
  const [loadingInsight, setLoadingInsight] = useState(false);
  const parsed = parseAIUsageLog(log);
  const estimate = parsed.success ? estimateDailyAIFootprint(parsed.data) : null;

  const loadInsight = async (): Promise<void> => {
    if (!parsed.success || !estimate) return;
    setLoadingInsight(true);
    setInsightError('');
    try {
      const text = await fetchAIFootprintInsight(parsed.data, estimate);
      setInsight(text);
    } catch (error) {
      setInsightError(
        mapUserFacingError(
          error,
          'Could not load Vertex AI coaching. Deterministic estimates are still shown.',
        ),
      );
    } finally {
      setLoadingInsight(false);
    }
  };

  useEffect(() => {
    if (!parsed.success || !estimate) return;
    const timer = window.setTimeout(() => {
      void loadInsight();
    }, 600);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- debounce live coaching on input changes
  }, [log.chatsCount, log.avgQuestionWords, log.avgAnswerLength, log.primaryUse]);

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-headline-lg">AI footprint meter</h1>
      {estimate ? (
        <RecommendationHero
          recommendation="Your AI usage impact is usually much smaller than commute, AC, flights, and food."
          why="AI is not the enemy. Wasteful AI is. Avoid AI for trivial live-data tasks."
          numbers={[
            `~${estimate.co2GramsMin}–${estimate.co2GramsMax} g ${co2Text()}/day`,
            `${estimate.electricityWhMin}–${estimate.electricityWhMax} Wh electricity`,
            `~${estimate.inputTokens} input / ~${estimate.outputTokens} output tokens`,
          ]}
          confidence="directional"
        />
      ) : null}
      <form className="grid gap-4 md:grid-cols-2">
        <Input
          id="chats"
          label="AI chats today"
          type="number"
          value={log.chatsCount}
          onChange={(e) => setLog({ ...log, chatsCount: Number(e.target.value) })}
        />
        <Input
          id="words"
          label="Average question length (words)"
          type="number"
          value={log.avgQuestionWords}
          onChange={(e) => setLog({ ...log, avgQuestionWords: Number(e.target.value) })}
        />
        <Select
          id="answer-length"
          label="Average answer length"
          value={log.avgAnswerLength}
          onChange={(e) =>
            setLog({ ...log, avgAnswerLength: e.target.value as AIUsageLog['avgAnswerLength'] })
          }
          options={[
            { value: 'short', label: 'Short' },
            { value: 'medium', label: 'Medium' },
            { value: 'long', label: 'Long' },
          ]}
        />
        <Select
          id="primary-use"
          label="Primary use"
          value={log.primaryUse}
          onChange={(e) => setLog({ ...log, primaryUse: e.target.value as AIUseCategory })}
          options={[
            { value: 'coding', label: 'Coding' },
            { value: 'learning', label: 'Learning' },
            { value: 'weather', label: 'Weather' },
            { value: 'search', label: 'Search' },
            { value: 'writing', label: 'Writing' },
            { value: 'work', label: 'Work' },
            { value: 'random', label: 'Random' },
          ]}
        />
      </form>
      {estimate ? (
        <>
          <Card title="Estimated daily AI footprint">
            <ul className="space-y-1 text-sm">
              <li>Chats: ~{log.chatsCount}</li>
              <li>
                Input: ~{estimate.inputWords} words / ~{estimate.inputTokens} tokens
              </li>
              <li>
                Output: ~{estimate.outputWords} words / ~{estimate.outputTokens} tokens
              </li>
              <li>
                Electricity: {estimate.electricityWhMin}–{estimate.electricityWhMax} Wh
              </li>
              <li>
                {co2Text()}: {estimate.co2GramsMin}–{estimate.co2GramsMax} g (India grid estimate)
              </li>
              <li>{estimate.advice}</li>
              <li>{getAIUsageAdvice(log.primaryUse)}</li>
            </ul>
          </Card>
          <Card title="Use direct tools instead">
            <ul className="space-y-1 text-sm">
              {AI_ALTERNATIVES.map((row) => (
                <li key={row.task}>
                  <span className="font-medium">{row.task}:</span> {row.use}
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Vertex AI coach">
            {loadingInsight ? (
              <p className="text-sm" role="status" aria-live="polite">
                Loading live coaching...
              </p>
            ) : null}
            {insight ? <p className="text-sm">{insight}</p> : null}
            {insightError ? (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {insightError}
              </p>
            ) : null}
            <Button
              variant="ghost"
              className="mt-3"
              onClick={() => void loadInsight()}
              disabled={loadingInsight}
            >
              Refresh coaching
            </Button>
          </Card>
        </>
      ) : null}
      <AssumptionsPanel
        items={[
          'Based on typical energy per chat and India’s electricity mix.',
          'Shown as a range — exact AI carbon cannot be pinned down.',
          'Use this to spot habits, not for formal reporting.',
        ]}
      />
    </div>
  );
};
