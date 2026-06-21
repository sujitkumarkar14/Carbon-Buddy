import {
  GoogleAuthProvider,
  linkWithPopup,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import { mapCallableError } from '@/lib/firebase/callableErrors';
import { syncLocalStateToFirestore } from '@/lib/firebase/authSync';
import { logStructured } from '@/lib/logging/logger';

const finishGoogleSignIn = async (user: User): Promise<User> => {
  await syncLocalStateToFirestore(user.uid);
  return user;
};

export const signInWithGoogleAccount = async (auth: Auth): Promise<User> => {
  const provider = new GoogleAuthProvider();
  if (!auth.currentUser?.isAnonymous) {
    const cred = await signInWithPopup(auth, provider);
    return finishGoogleSignIn(cred.user);
  }
  try {
    const cred = await linkWithPopup(auth.currentUser, provider);
    return finishGoogleSignIn(cred.user);
  } catch (error) {
    const code = (error as { code?: string }).code;
    logStructured({
      level: 'error',
      message: 'Google sign-in failed',
      error: error instanceof Error ? error : new Error('Google sign-in error'),
      context: { code: code ?? 'unknown' },
    });
    if (code !== 'auth/credential-already-in-use' && code !== 'auth/email-already-in-use') {
      throw new Error(mapCallableError(error), { cause: error });
    }
    await signOut(auth);
    const cred = await signInWithPopup(auth, provider);
    return finishGoogleSignIn(cred.user);
  }
};
