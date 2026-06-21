import { initializeApp, type FirebaseApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import { getAuth, signInAnonymously, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator, type Functions } from 'firebase/functions';
import { config } from '@/lib/config/config';
import { mapCallableError } from '@/lib/firebase/callableErrors';
import { logStructured } from '@/lib/logging/logger';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let functions: Functions | null = null;

const initAppCheck = (firebaseApp: FirebaseApp): void => {
  // App Check uses reCAPTCHA v3; skipped when VITE_RECAPTCHA_SITE_KEY is unset (local mock mode).
  if (!config.recaptchaSiteKey) return;
  // Debug token lets local dev bypass attestation — set VITE_APP_CHECK_DEBUG_TOKEN only in .env.local.
  if (import.meta.env.DEV && config.appCheckDebugToken) {
    (
      globalThis as typeof globalThis & { FIREBASE_APPCHECK_DEBUG_TOKEN?: string }
    ).FIREBASE_APPCHECK_DEBUG_TOKEN = config.appCheckDebugToken;
  }
  initializeAppCheck(firebaseApp, {
    provider: new ReCaptchaV3Provider(config.recaptchaSiteKey),
    isTokenAutoRefreshEnabled: true,
  });
};

export const initFirebase = (): boolean => {
  if (!config.isFirebaseConfigured()) return false;
  if (app) return true;
  app = initializeApp(config.firebase);
  initAppCheck(app);
  auth = getAuth(app);
  db = getFirestore(app);
  functions = getFunctions(app, 'us-central1');
  if (config.functionsEmulator) {
    connectFunctionsEmulator(functions, 'localhost', 5001);
  }
  return true;
};

export const getFirebaseAuth = (): Auth | null => auth;
export const getFirebaseDb = (): Firestore | null => db;
export const getFirebaseFunctions = (): Functions | null => functions;

export const ensureAnonymousAuth = async (): Promise<string> => {
  if (!auth) {
    throw new Error('Firebase is not configured.');
  }
  if (auth.currentUser) return auth.currentUser.uid;
  try {
    const credential = await signInAnonymously(auth);
    return credential.user.uid;
  } catch (error) {
    logStructured({
      level: 'error',
      message: 'Anonymous auth failed',
      error: error instanceof Error ? error : new Error('Auth error'),
    });
    throw new Error(mapCallableError(error), { cause: error });
  }
};
