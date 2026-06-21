import { collection, doc, getDoc, getDocs, setDoc, type Firestore } from 'firebase/firestore';
import type { CarbonProfile, StoredActionRecord } from '@/types';
import type { DoorToDoorPlan, SavedTravelPlan } from '@/types/doorToDoor';
import { parseCarbonProfile, parseSavedTravelPlan } from '@/lib/validation/validators';
import { logStructured } from '@/lib/logging/logger';

const profileKey = 'carbon-autopilot-profile';
const actionsKey = 'carbon-autopilot-actions';
const travelPlansKey = 'carbon-autopilot-travel-plans';

const parseProfileSafe = (raw: string): CarbonProfile | null => {
  try {
    const parsed = parseCarbonProfile(JSON.parse(raw) as unknown);
    return parsed.success ? parsed.data : null;
  } catch {
    // Corrupt or tampered localStorage — fall back to defaults without alarming the user.
    return null;
  }
};

const parseActionsSafe = (raw: string): StoredActionRecord[] => {
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data.filter(
      (item): item is StoredActionRecord =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as StoredActionRecord).actionId === 'string' &&
        typeof (item as StoredActionRecord).status === 'string' &&
        typeof (item as StoredActionRecord).timestamp === 'string',
    );
  } catch {
    // Malformed action history in localStorage — start fresh.
    return [];
  }
};

export const saveProfileLocal = (profile: CarbonProfile): void => {
  localStorage.setItem(profileKey, JSON.stringify(profile));
};

export const loadProfileLocal = (): CarbonProfile | null => {
  const raw = localStorage.getItem(profileKey);
  if (!raw) return null;
  return parseProfileSafe(raw);
};

export const saveActionsLocal = (records: StoredActionRecord[]): void => {
  localStorage.setItem(actionsKey, JSON.stringify(records));
};

export const loadActionsLocal = (): StoredActionRecord[] => {
  const raw = localStorage.getItem(actionsKey);
  if (!raw) return [];
  return parseActionsSafe(raw);
};

export const saveProfileRemote = async (
  db: Firestore,
  uid: string,
  profile: CarbonProfile,
): Promise<void> => {
  const validated = parseCarbonProfile(profile);
  if (!validated.success) {
    throw new Error('Invalid profile data.');
  }
  await setDoc(doc(db, 'users', uid, 'profile', 'main'), validated.data);
};

export const loadProfileRemote = async (
  db: Firestore,
  uid: string,
): Promise<CarbonProfile | null> => {
  const snap = await getDoc(doc(db, 'users', uid, 'profile', 'main'));
  if (!snap.exists()) return null;
  const parsed = parseCarbonProfile(snap.data());
  return parsed.success ? parsed.data : null;
};

export const saveRejectionRemote = async (
  db: Firestore,
  uid: string,
  record: StoredActionRecord,
): Promise<void> => {
  try {
    await setDoc(doc(collection(db, 'users', uid, 'rejections')), record);
  } catch (error) {
    logStructured({
      level: 'error',
      message: 'Failed to save rejection',
      error: error instanceof Error ? error : new Error('Firestore error'),
    });
  }
};

export const saveTravelPlansLocal = (plans: SavedTravelPlan[]): void => {
  localStorage.setItem(travelPlansKey, JSON.stringify(plans));
};

export const loadTravelPlansLocal = (): SavedTravelPlan[] => {
  const raw = localStorage.getItem(travelPlansKey);
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data.filter((item) => parseSavedTravelPlan(item).success) as SavedTravelPlan[];
  } catch {
    return [];
  }
};

export const saveTravelPlanRemote = async (
  db: Firestore,
  uid: string,
  plan: SavedTravelPlan,
): Promise<void> => {
  const validated = parseSavedTravelPlan(plan);
  if (!validated.success) throw new Error('Invalid travel plan data.');
  const payload: SavedTravelPlan = {
    ...plan,
    ...validated.data,
    selectedPlan: plan.selectedPlan,
  };
  await setDoc(doc(db, 'users', uid, 'travelPlans', plan.planId), payload);
};

export const loadTravelPlansRemote = async (
  db: Firestore,
  uid: string,
): Promise<SavedTravelPlan[]> => {
  const docs = await getDocs(collection(db, 'users', uid, 'travelPlans'));
  const plans: SavedTravelPlan[] = [];
  for (const item of docs.docs) {
    const parsed = parseSavedTravelPlan(item.data());
    if (parsed.success) {
      plans.push({
        ...parsed.data,
        selectedPlan: parsed.data.selectedPlan as unknown as DoorToDoorPlan,
      });
    }
  }
  return plans;
};
