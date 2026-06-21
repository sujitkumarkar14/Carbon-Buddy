import type { User } from 'firebase/auth';
import { getFirebaseDb } from '@/lib/firebase/client';
import { persistProfile } from '@/hooks/useAppBootstrap';
import { logStructured } from '@/lib/logging/logger';
import {
  loadActionsLocal,
  loadProfileLocal,
  loadTravelPlansLocal,
  saveActionsLocal,
  saveProfileLocal,
  saveTravelPlanRemote,
  saveTravelPlansLocal,
  loadProfileRemote,
} from '@/lib/firebase/storage';
import { getCarbonState, setActionRecords, setCarbonProfile } from '@/stores/carbonStore';
import type { SavedTravelPlan } from '@/types/doorToDoor';

const reassignPlans = (plans: SavedTravelPlan[], uid: string): SavedTravelPlan[] =>
  plans.map((plan) => ({ ...plan, userId: uid, updatedAt: new Date().toISOString() }));

export const syncLocalStateToFirestore = async (uid: string): Promise<void> => {
  const localProfile = loadProfileLocal() ?? getCarbonState().profile;
  const localActions = loadActionsLocal().length
    ? loadActionsLocal()
    : getCarbonState().actionRecords;
  const localPlans = loadTravelPlansLocal();
  const db = getFirebaseDb();

  if (localProfile) {
    setCarbonProfile(localProfile);
    saveProfileLocal(localProfile);
    await persistProfile(localProfile);
  } else if (db) {
    const remote = await loadProfileRemote(db, uid);
    if (remote) {
      setCarbonProfile(remote);
      saveProfileLocal(remote);
    }
  }

  if (localActions.length) {
    setActionRecords(localActions);
    saveActionsLocal(localActions);
  }

  const plans = reassignPlans(localPlans, uid);
  if (plans.length) {
    saveTravelPlansLocal(plans);
    if (db) {
      await Promise.all(plans.map((plan) => saveTravelPlanRemote(db, uid, plan)));
    }
  }

  logStructured({
    level: 'info',
    message: 'Synced local state after auth',
    context: { userId: uid },
  });
};

export const userDisplayName = (user: User | null): string => {
  if (!user) return 'Guest';
  if (user.displayName) return user.displayName;
  if (user.email) return user.email.split('@')[0] ?? 'Account';
  return 'Your account';
};

export const isSignedInUser = (user: User | null): boolean => Boolean(user && !user.isAnonymous);
