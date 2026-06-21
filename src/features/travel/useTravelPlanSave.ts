import { useCallback, useState } from 'react';
import { mapUserFacingError } from '@/lib/firebase/callableErrors';
import { stashPendingAuthSave, clearPendingAuthSave } from '@/lib/firebase/pendingAuthSave';
import {
  continueAsGuest,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '@/lib/firebase/auth';
import { useAuth } from '@/hooks/useAuth';
import { useTravelPlans } from '@/hooks/useTravelPlans';
import type { DoorToDoorPlan, TravelPlanRequest } from '@/types/doorToDoor';

export const useTravelPlanSave = (request: TravelPlanRequest, saveDaily: boolean) => {
  const { signedIn } = useAuth();
  const { persistPlan } = useTravelPlans();
  const [status, setStatus] = useState('');
  const [savePrompt, setSavePrompt] = useState(false);
  const [pendingPlan, setPendingPlan] = useState<DoorToDoorPlan | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signup' | 'signin' | null>(null);
  const [authError, setAuthError] = useState('');

  const planLabel = useCallback(
    (plan: DoorToDoorPlan) =>
      saveDaily ? `Daily: ${request.origin} → ${request.destination}` : plan.title,
    [request.destination, request.origin, saveDaily],
  );

  const stashPendingSave = useCallback(
    (plan: DoorToDoorPlan): void => {
      stashPendingAuthSave({ type: 'travel_plan', plan, request, label: planLabel(plan) });
    },
    [planLabel, request],
  );

  const completeSave = useCallback(async (): Promise<void> => {
    if (!pendingPlan) return;
    await persistPlan(pendingPlan, request, planLabel(pendingPlan));
    setStatus('Plan saved to your profile.');
    setSavePrompt(false);
    setPendingPlan(null);
    clearPendingAuthSave();
  }, [pendingPlan, persistPlan, planLabel, request]);

  const savePlan = useCallback(
    async (plan: DoorToDoorPlan): Promise<void> => {
      setPendingPlan(plan);
      setAuthError('');
      if (signedIn) {
        await persistPlan(plan, request, planLabel(plan));
        setStatus('Plan saved to your account.');
        clearPendingAuthSave();
        return;
      }
      stashPendingSave(plan);
      setSavePrompt(true);
    },
    [persistPlan, planLabel, request, signedIn, stashPendingSave],
  );

  const signInThenSave = useCallback(
    async (action: () => Promise<unknown>): Promise<void> => {
      if (pendingPlan) stashPendingSave(pendingPlan);
      setAuthError('');
      try {
        await action();
        await completeSave();
      } catch (err) {
        setAuthError(
          mapUserFacingError(err, 'Sign-in failed. Your route is still on screen — try again.'),
        );
      }
    },
    [completeSave, pendingPlan, stashPendingSave],
  );

  return {
    status,
    savePrompt,
    setSavePrompt,
    authMode,
    setAuthMode,
    authError,
    email,
    setEmail,
    password,
    setPassword,
    savePlan,
    completeSave,
    signInThenSave,
    onSaveGuest: () => void continueAsGuest().then(() => completeSave()),
    onGoogle: () => void signInThenSave(() => signInWithGoogle()),
    onEmailAuth: () =>
      void signInThenSave(() =>
        authMode === 'signup' ? signUpWithEmail(email, password) : signInWithEmail(email, password),
      ).then(() => setAuthMode(null)),
  };
};
