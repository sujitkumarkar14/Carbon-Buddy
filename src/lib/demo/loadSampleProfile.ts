import { persistProfile, refreshRecommendations } from '@/hooks/useAppBootstrap';
import { bengaluruPlannerContext, saveDemoContext } from '@/lib/demo/demoContext';
import {
  bengaluruSampleProfile,
  sampleDemoActionRecords,
  SAMPLE_PROFILE_FLAG,
} from '@/lib/demo/sampleProfile';
import {
  getCarbonState,
  setActionRecords,
  setCarbonProfile,
  subscribeCarbonState,
} from '@/stores/carbonStore';

const waitForRankedActions = (): Promise<void> =>
  new Promise((resolve) => {
    if (getCarbonState().todayActions.length > 0) {
      resolve();
      return;
    }
    const unsub = subscribeCarbonState((state) => {
      if (state.todayActions.length > 0) {
        unsub();
        resolve();
      }
    });
    window.setTimeout(() => {
      unsub();
      resolve();
    }, 5000);
  });

/** Loads Bengaluru demo profile, planner defaults, sample report data, and refreshes rankings. */
export const loadSampleProfile = async (): Promise<void> => {
  const profile = bengaluruSampleProfile();
  saveDemoContext(bengaluruPlannerContext());
  sessionStorage.setItem(SAMPLE_PROFILE_FLAG, 'true');
  setActionRecords(sampleDemoActionRecords());
  setCarbonProfile(profile);
  await persistProfile(profile);
  await refreshRecommendations();
  await waitForRankedActions();
};

export const isSampleProfileLoaded = (): boolean =>
  sessionStorage.getItem(SAMPLE_PROFILE_FLAG) === 'true';
