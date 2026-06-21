import { useEffect, useState } from 'react';
import { AccountSummary } from '@/components/auth/AccountSummary';
import { SignInPanel } from '@/components/auth/SignInPanel';
import { CarbonTwinSummary } from '@/components/profile/CarbonTwinSummary';
import { SavedTravelPlansList } from '@/components/profile/SavedTravelPlansList';
import { useAuth } from '@/hooks/useAuth';
import { useCarbonStore } from '@/hooks/useCarbonStore';
import {
  continueAsGuest,
  logoutUser,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '@/lib/firebase/auth';
import { getFirebaseDb } from '@/lib/firebase/client';
import { loadTravelPlansLocal, loadTravelPlansRemote } from '@/lib/firebase/storage';
import type { SavedTravelPlan } from '@/types/doorToDoor';

export const ProfilePage = () => {
  const { user, method, loading, signedIn } = useAuth();
  const { profile } = useCarbonStore();
  const [plans, setPlans] = useState<SavedTravelPlan[]>([]);
  const [logoutStatus, setLogoutStatus] = useState('');

  useEffect(() => {
    const load = async (): Promise<void> => {
      const local = loadTravelPlansLocal();
      if (!user) {
        setPlans(local);
        return;
      }
      const db = getFirebaseDb();
      const remote = db ? await loadTravelPlansRemote(db, user.uid) : [];
      const merged = remote.length ? remote : local;
      setPlans(merged);
    };
    void load();
  }, [user]);

  if (loading) {
    return (
      <p role="status" aria-live="polite" className="text-on-surface-variant">
        Loading your account...
      </p>
    );
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <div>
        <h1 className="text-headline-lg">Profile</h1>
        <p className="mt-1 text-body-sm text-on-surface-variant">
          Manage your account, Carbon Twin, and saved travel plans.
        </p>
      </div>

      {signedIn && user ? (
        <AccountSummary
          user={user}
          method={method}
          onLogout={() =>
            void logoutUser().then(() =>
              setLogoutStatus('Signed out. You are browsing as a guest again.'),
            )
          }
        />
      ) : (
        <SignInPanel
          onGuest={() => continueAsGuest()}
          onGoogle={() => signInWithGoogle()}
          onEmailSignUp={(email, password) => signUpWithEmail(email, password)}
          onEmailSignIn={(email, password) => signInWithEmail(email, password)}
        />
      )}

      {logoutStatus ? (
        <p role="status" className="text-body-sm text-on-surface-variant">
          {logoutStatus}
        </p>
      ) : null}

      <CarbonTwinSummary profile={profile} />
      <SavedTravelPlansList plans={plans} />
    </div>
  );
};
