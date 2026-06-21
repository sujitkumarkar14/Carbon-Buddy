import type {
  AQISnapshot,
  CarbonAction,
  CarbonProfile,
  PreferenceWeights,
  StoredActionRecord,
  WeatherSnapshot,
} from '@/types';
import { withResolvedCityCoordinates } from '@/lib/profile/locationProfile';
import { getDefaultPreferenceWeights } from '@/lib/scoring/rejectionLearning';
import {
  loadActionsLocal,
  loadProfileLocal,
  saveActionsLocal,
  saveProfileLocal,
} from '@/lib/firebase/storage';

export interface CarbonState {
  profile: CarbonProfile | null;
  weather: WeatherSnapshot | null;
  aqi: AQISnapshot | null;
  actions: CarbonAction[];
  todayActions: CarbonAction[];
  preferenceWeights: PreferenceWeights;
  actionRecords: StoredActionRecord[];
}

const listeners = new Set<(state: CarbonState) => void>();

let state: CarbonState = {
  profile: loadProfileLocal(),
  weather: null,
  aqi: null,
  actions: [],
  todayActions: [],
  preferenceWeights: getDefaultPreferenceWeights(),
  actionRecords: loadActionsLocal(),
};

export const getCarbonState = (): CarbonState => state;

export const subscribeCarbonState = (listener: (state: CarbonState) => void): (() => void) => {
  listeners.add(listener);
  listener(state);
  return () => listeners.delete(listener);
};

const emit = (): void => {
  for (const listener of listeners) listener(state);
};

export const setCarbonProfile = (profile: CarbonProfile): void => {
  const resolved = withResolvedCityCoordinates(profile);
  state = { ...state, profile: resolved };
  saveProfileLocal(resolved);
  emit();
};

export const setContextSnapshots = (weather: WeatherSnapshot, aqi: AQISnapshot): void => {
  state = { ...state, weather, aqi };
  emit();
};

export const setRankedActions = (actions: CarbonAction[], todayActions: CarbonAction[]): void => {
  state = { ...state, actions, todayActions };
  emit();
};

export const setPreferenceWeights = (weights: PreferenceWeights): void => {
  state = { ...state, preferenceWeights: weights };
  emit();
};

export const addActionRecord = (record: StoredActionRecord): void => {
  const actionRecords = [...state.actionRecords, record];
  state = { ...state, actionRecords };
  saveActionsLocal(actionRecords);
  emit();
};

export const setActionRecords = (actionRecords: StoredActionRecord[]): void => {
  state = { ...state, actionRecords };
  saveActionsLocal(actionRecords);
  emit();
};

export const defaultProfile = (): CarbonProfile => ({
  city: 'Delhi',
  latitude: 28.6139,
  longitude: 77.209,
  commuteDistanceKm: 12,
  commuteDaysPerWeek: 5,
  commuteMode: 'car',
  vehicle: { ownsVehicle: true, fuelType: 'petrol' },
  publicTransportComfort: 6,
  maxWalkingDistanceKm: 1.5,
  maxExtraCommuteMinutes: 20,
  cyclingComfort: 5,
  cyclingTemperatureLimitC: 34,
  aqiSensitivityLimit: 150,
  foodPattern: 'mixed',
  orderedMealsPerWeek: 3,
  homeElectricityKwhPerMonth: 250,
  travelTripsPerMonth: 1,
  aiChatsPerDay: 5,
  aiPrimaryUse: 'coding',
  lateNightSafetyEnabled: true,
});
