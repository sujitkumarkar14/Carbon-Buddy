import { co2Text } from '@/lib/format/co2';
import { mapUserFacingError } from '@/lib/firebase/callableErrors';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { RecommendationHero } from '@/components/ui/RecommendationHero';
import { EstimateBadge } from '@/components/ui/EstimateBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProfileEmptyActions } from '@/components/demo/ProfileEmptyActions';
import { Button } from '@/components/ui/Button';
import { demoWeeklyReportFallback } from '@/lib/demo/sampleProfile';
import { generateWeeklyReport } from '@/lib/reports/weeklyReport';
import { fetchWeeklyNarrative } from '@/lib/ai/weeklyNarrative';
import { useCarbonStore } from '@/hooks/useCarbonStore';

export const WeeklyReportPage = () => {
  const { actionRecords, todayActions, actions, profile } = useCarbonStore();
  const [narrativeError, setNarrativeError] = useState('');
  const [liveNarrative, setLiveNarrative] = useState<{
    bestDecisions: string[];
    nextOpportunity: string;
  } | null>(null);
  const meta = [...todayActions, ...actions].reduce<
    Record<
      string,
      { co2SavedGrams: number; moneySavedInr: number; timeImpactMinutes: number; title: string }
    >
  >((acc, action) => {
    acc[action.id] = {
      co2SavedGrams: action.co2SavedGrams,
      moneySavedInr: action.moneySavedInr,
      timeImpactMinutes: action.timeImpactMinutes,
      title: action.title,
    };
    return acc;
  }, {});
  const liveReport = generateWeeklyReport(actionRecords, meta);
  const hasAccepted = liveReport.totalCo2AvoidedGrams > 0;
  const report = hasAccepted ? liveReport : demoWeeklyReportFallback();
  const showingSample = !hasAccepted;
  const acceptedTitles = report.bestDecisions;

  useEffect(() => {
    const load = async (): Promise<void> => {
      setNarrativeError('');
      try {
        const narrative = await fetchWeeklyNarrative(report, acceptedTitles);
        setLiveNarrative(narrative);
      } catch (error) {
        setNarrativeError(
          mapUserFacingError(
            error,
            'Could not load Vertex AI weekly narrative. Showing deterministic totals.',
          ),
        );
        setLiveNarrative(null);
      }
    };
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refresh when accepted actions change
  }, [report.totalCo2AvoidedGrams, report.moneySavedInr, acceptedTitles.join('|')]);

  const bestDecisions = liveNarrative?.bestDecisions.length
    ? liveNarrative.bestDecisions
    : report.bestDecisions;
  const nextOpportunity = liveNarrative?.nextOpportunity ?? report.nextOpportunity;

  if (!profile) {
    return (
      <EmptyState message="No profile yet. Load sample profile or build your Carbon Twin.">
        <ProfileEmptyActions showTodayLink />
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-headline-lg">Weekly proof report</h1>
      {showingSample ? (
        <p className="text-sm text-amber-800 dark:text-amber-200">
          <EstimateBadge kind="demo" /> Sample weekly report based on your demo profile. Accept
          actions on Today to build a live report.
        </p>
      ) : null}
      <RecommendationHero
        recommendation={nextOpportunity}
        why="Your biggest opportunity is still commute, not AI usage."
        numbers={[
          `${report.totalCo2AvoidedGrams} g ${co2Text()} avoided`,
          `₹${report.moneySavedInr} saved`,
          `${report.extraTimeSpentMinutes} min extra time invested`,
        ]}
        confidence={showingSample ? 'demo' : 'high'}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Card title={`${co2Text()} avoided`}>
          <p className="text-2xl font-bold">{report.totalCo2AvoidedGrams} g</p>
        </Card>
        <Card title="Money saved">
          <p className="text-2xl font-bold">₹{report.moneySavedInr}</p>
        </Card>
        <Card title="Extra time spent">
          <p className="text-2xl font-bold">{report.extraTimeSpentMinutes} min</p>
        </Card>
        <Card title="AI compute avoided">
          <p className="text-2xl font-bold">{report.aiComputeAvoidedWh} Wh</p>
        </Card>
      </div>
      <Card title="Best decisions">
        <ul className="list-disc pl-5 text-sm">
          {bestDecisions.length > 0 ? (
            bestDecisions.map((item) => <li key={item}>{item}</li>)
          ) : (
            <li>
              No accepted actions yet. Try today&apos;s recommended actions to generate your weekly
              report.
            </li>
          )}
        </ul>
        {showingSample ? (
          <Link to="/today" className="mt-3 inline-block">
            <Button variant="ghost">View today&apos;s actions</Button>
          </Link>
        ) : null}
      </Card>
      <Card title="Next week's highest-impact opportunity">
        <p>{nextOpportunity}</p>
        {narrativeError ? (
          <p role="status" className="mt-2 text-sm text-amber-700 dark:text-amber-300">
            {narrativeError}
          </p>
        ) : null}
      </Card>
    </div>
  );
};
