import { useEffect, useRef } from 'react';
import { ensureAnonymousAuth, getFirebaseDb, initFirebase } from '@/lib/firebase/client';
import { logStructured } from '@/lib/logging/logger';
import { saveProfileRemote } from '@/lib/firebase/storage';
import { generateActionCandidates, getBestFirstImprovement } from '@/lib/scoring/actionGraph';
import { rankActions, rankTodayActions } from '@/lib/scoring/recommendationScorer';
import { getAirQualityProvider, getWeatherProvider } from '@/lib/google/providerFactory';
import { mockAQISnapshot } from '@/lib/google/mocks/mockAqi';
import {
  defaultProfile,
  getCarbonState,
  setContextSnapshots,
  setRankedActions,
  subscribeCarbonState,
} from '@/stores/carbonStore';

const profileLocationKey = (profile: ReturnType<typeof defaultProfile>): string =>
  `${profile.city}|${profile.latitude}|${profile.longitude}`;

export const refreshRecommendations = async (): Promise<void> => {
  const state = getCarbonState();
  const profile = state.profile ?? defaultProfile();
  const weatherProvider = getWeatherProvider();
  const aqiProvider = getAirQualityProvider();
  try {
    const [weather, aqi] = await Promise.all([
      weatherProvider.getSnapshot(profile.latitude, profile.longitude),
      aqiProvider.getSnapshot(profile.latitude, profile.longitude),
    ]);
    setContextSnapshots(weather, aqi);
    const ctx = {
      weather,
      aqi,
      profile,
      preferenceWeights: state.preferenceWeights,
    };
    const candidates = generateActionCandidates(profile, ctx);
    setRankedActions(
      rankActions(candidates, state.preferenceWeights, 3),
      rankTodayActions(candidates, state.preferenceWeights),
    );
  } catch (error) {
    logStructured({
      level: 'warn',
      message: 'Partial context refresh — retrying weather and AQI separately',
      error: error instanceof Error ? error : new Error(String(error)),
    });
    const weather = await weatherProvider.getSnapshot(profile.latitude, profile.longitude);
    let resolvedAqi = state.aqi;
    if (!resolvedAqi) {
      try {
        resolvedAqi = await aqiProvider.getSnapshot(profile.latitude, profile.longitude);
      } catch (aqiError) {
        logStructured({
          level: 'warn',
          message: 'AQI fetch failed — using labeled demo snapshot',
          error: aqiError instanceof Error ? aqiError : new Error(String(aqiError)),
        });
        resolvedAqi = mockAQISnapshot();
      }
    }
    setContextSnapshots(weather, resolvedAqi);
    const ctx = { weather, aqi: resolvedAqi, profile, preferenceWeights: state.preferenceWeights };
    const candidates = generateActionCandidates(profile, ctx);
    setRankedActions(
      rankActions(candidates, state.preferenceWeights, 3),
      rankTodayActions(candidates, state.preferenceWeights),
    );
  }
};

export const useAppBootstrap = (): void => {
  const lastLocationKey = useRef('');

  useEffect(() => {
    initFirebase();
    void ensureAnonymousAuth();

    const unsubscribe = subscribeCarbonState((state) => {
      const profile = state.profile ?? defaultProfile();
      const key = profileLocationKey(profile);
      if (key === lastLocationKey.current) return;
      lastLocationKey.current = key;
      void refreshRecommendations();
    });

    return unsubscribe;
  }, []);
};

export const persistProfile = async (profile: ReturnType<typeof defaultProfile>): Promise<void> => {
  const db = getFirebaseDb();
  // No remote DB (Firebase unconfigured / mock mode): skip auth + persistence cleanly.
  if (!db) return;
  const uid = await ensureAnonymousAuth();
  if (uid) {
    await saveProfileRemote(db, uid, profile);
  }
};

export { getBestFirstImprovement };
