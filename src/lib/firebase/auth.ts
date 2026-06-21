import { onAuthStateChanged, signInAnonymously, signOut, type User } from 'firebase/auth';
import { getFirebaseAuth, initFirebase } from '@/lib/firebase/client';
import { mapCallableError } from '@/lib/firebase/callableErrors';
import { signInWithEmailAccount, signUpWithEmailAccount } from '@/lib/firebase/authEmail';
import { signInWithGoogleAccount } from '@/lib/firebase/authGoogle';
import {
  isSignedInUser,
  syncLocalStateToFirestore,
  userDisplayName,
} from '@/lib/firebase/authSync';

export type AuthMethod = 'anonymous' | 'email' | 'google' | 'none';

export { isSignedInUser, syncLocalStateToFirestore, userDisplayName };

export const authMethodLabel = (user: User | null): AuthMethod => {
  if (!user) return 'none';
  if (user.isAnonymous) return 'anonymous';
  if (user.providerData.some((p) => p.providerId === 'google.com')) return 'google';
  return 'email';
};

export const subscribeAuth = (cb: (user: User | null) => void): (() => void) => {
  initFirebase();
  const auth = getFirebaseAuth();
  if (!auth) return () => undefined;
  return onAuthStateChanged(auth, cb);
};

export const continueAsGuest = async (): Promise<User> => {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase is not configured.');
  if (auth.currentUser) return auth.currentUser;
  const cred = await signInAnonymously(auth);
  return cred.user;
};

export const signUpWithEmail = async (email: string, password: string): Promise<User> => {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase is not configured.');
  return signUpWithEmailAccount(auth, email, password);
};

export const signInWithEmail = async (email: string, password: string): Promise<User> => {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase is not configured.');
  return signInWithEmailAccount(auth, email, password);
};

export const signInWithGoogle = async (): Promise<User> => {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase is not configured.');
  try {
    return await signInWithGoogleAccount(auth);
  } catch (error) {
    throw new Error(mapCallableError(error), { cause: error });
  }
};

export const logoutUser = async (): Promise<void> => {
  const auth = getFirebaseAuth();
  if (!auth) return;
  await signOut(auth);
  await signInAnonymously(auth);
};
