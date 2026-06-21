import { co2Text } from '@/lib/format/co2';
import { explainDoorToDoorPlan } from '@/lib/planners/doorToDoor/doorToDoorExplain';
import { MapPicker } from '@/components/maps/MapPicker';
import { DoorToDoorPlanCard } from '@/components/travel/DoorToDoorPlanCard';
import { RouteStepsPanel } from '@/components/travel/RouteStepsPanel';
import { RecommendationHero } from '@/components/ui/RecommendationHero';
import { AssumptionsPanel } from '@/components/ui/AssumptionsPanel';
import { TravelAuthSaveModal } from './TravelAuthSaveModal';
import { TravelPlannerForm } from './TravelPlannerForm';
import { TravelQuickRoutes } from './TravelQuickRoutes';
import { TravelStatusBanners } from './TravelStatusBanners';
import { travelSourceLabel } from './travelDefaults';
import { useTravelPlannerController } from './useTravelPlannerController';
import { useTravelPlanSave } from './useTravelPlanSave';

export const TravelPlannerPage = () => {
  const planner = useTravelPlannerController();
  const save = useTravelPlanSave(planner.request, planner.saveDaily);
  const explanation = planner.hero ? explainDoorToDoorPlan(planner.hero, planner.request) : '';

  return (
    <div className="space-y-6">
      <h1 className="text-headline-lg">Door-to-door travel planner</h1>
      {planner.hero ? (
        <RecommendationHero
          recommendation={`Recommended: ${planner.hero.title}`}
          why={explanation}
          numbers={[
            `~${planner.hero.co2eSavedComparedToCabKg} kg ${co2Text()} saved vs cab`,
            `~₹${planner.hero.moneyComparedToCabInr} saved vs cab`,
            `${planner.hero.timeComparedToCabMinutes >= 0 ? '+' : ''}${planner.hero.timeComparedToCabMinutes} min vs cab`,
            `Weather: ${planner.hero.weatherSuitability} · AQI: ${planner.hero.aqiSuitability}`,
            `Source: ${travelSourceLabel(planner.hero, planner.demo)}`,
          ]}
          alternatives={
            planner.hero.blockedReasons.join('; ') || 'Cab remains available door-to-door.'
          }
          confidence={
            planner.hero.source === 'live'
              ? 'live-ready'
              : planner.hero.source === 'fallback'
                ? 'directional'
                : 'demo'
          }
        />
      ) : (
        <RecommendationHero
          recommendation="Compare door-to-door routes"
          why="Enter origin and destination for multimodal plans with weather and AQI guardrails."
          confidence="directional"
        />
      )}
      <TravelStatusBanners
        demo={planner.demo}
        usingFallback={planner.usingFallback}
        usingLive={planner.usingLive}
      />
      <TravelQuickRoutes onSelect={planner.applyPreset} />
      <MapPicker
        origin={planner.originPlace}
        destination={planner.destinationPlace}
        onOriginChange={planner.syncOrigin}
        onDestinationChange={planner.syncDestination}
        encodedPolyline={planner.hero?.encodedPolyline}
      />
      <TravelPlannerForm
        request={planner.request}
        saveDaily={planner.saveDaily}
        loading={planner.loading}
        onRequestChange={planner.setRequest}
        onSaveDailyChange={planner.setSaveDaily}
        onPlan={() => void planner.runPlan(planner.request)}
      />
      {planner.error ? (
        <p role="alert" className="text-body-sm text-error">
          {planner.error}
        </p>
      ) : null}
      {save.status ? (
        <p role="status" className="text-body-sm text-confidence-high">
          {save.status}
        </p>
      ) : null}
      {planner.hero ? (
        <RouteStepsPanel
          legs={planner.hero.legs}
          title="Recommended route steps"
          liveSource={planner.hero.source}
        />
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        {planner.plans.map((plan) => (
          <DoorToDoorPlanCard
            key={plan.id}
            plan={plan}
            onSelect={() => planner.setSelected(plan)}
            onSave={(p) => void save.savePlan(p)}
          />
        ))}
      </div>
      <AssumptionsPanel
        items={[
          'Carbon figures use standard emission factors — not AI guesses.',
          'Fares and travel times are estimates unless marked as a live route.',
          'Bad weather or air quality may limit walking or two-wheeler legs.',
          'Drag the map pin if the pickup point looks wrong.',
        ]}
      />
      <TravelAuthSaveModal
        savePromptOpen={save.savePrompt}
        authMode={save.authMode}
        authError={save.authError}
        email={save.email}
        password={save.password}
        onClosePrompt={() => save.setSavePrompt(false)}
        onCloseAuth={() => save.setAuthMode(null)}
        onEmailChange={save.setEmail}
        onPasswordChange={save.setPassword}
        onSaveGuest={save.onSaveGuest}
        onSaveSignedIn={() => void save.completeSave()}
        onGoogle={save.onGoogle}
        onEmailSignUp={() => save.setAuthMode('signup')}
        onEmailSignIn={() => save.setAuthMode('signin')}
        onEmailAuth={save.onEmailAuth}
      />
    </div>
  );
};
