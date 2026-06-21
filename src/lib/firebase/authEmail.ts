import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  linkWithCredential,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import { mapCallableError } from '@/lib/firebase/callableErrors';
import { syncLocalStateToFirestore } from '@/lib/firebase/authSync';

const finishEmailAuth = async (user: User): Promise<User> => {
  await syncLocalStateToFirestore(user.uid);
  return user;
};

export const signUpWithEmailAccount = async (
  auth: Auth,
  email: string,
  password: string,
): Promise<User> => {
  try {
    if (auth.currentUser?.isAnonymous) {
      const credential = EmailAuthProvider.credential(email, password);
      const cred = await linkWithCredential(auth.currentUser, credential);
      return finishEmailAuth(cred.user);
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    return finishEmailAuth(cred.user);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'auth/email-already-in-use' && auth.currentUser?.isAnonymous) {
      await signOut(auth);
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return finishEmailAuth(cred.user);
    }
    throw new Error(mapCallableError(error), { cause: error });
  }
};

export const signInWithEmailAccount = async (
  auth: Auth,
  email: string,
  password: string,
): Promise<User> => {
  try {
    if (auth.currentUser?.isAnonymous) {
      await signOut(auth);
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return finishEmailAuth(cred.user);
  } catch (error) {
    throw new Error(mapCallableError(error), { cause: error });
  }
};
