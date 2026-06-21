const readEnv = (key: keyof ImportMetaEnv, fallback = ''): string => {
  switch (key) {
    case 'VITE_FIREBASE_API_KEY':
      return import.meta.env.VITE_FIREBASE_API_KEY || fallback;
    case 'VITE_FIREBASE_AUTH_DOMAIN':
      return import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || fallback;
    case 'VITE_FIREBASE_PROJECT_ID':
      return import.meta.env.VITE_FIREBASE_PROJECT_ID || fallback;
    case 'VITE_FIREBASE_STORAGE_BUCKET':
      return import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || fallback;
    case 'VITE_FIREBASE_MESSAGING_SENDER_ID':
      return import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || fallback;
    case 'VITE_FIREBASE_APP_ID':
      return import.meta.env.VITE_FIREBASE_APP_ID || fallback;
    case 'VITE_GOOGLE_MAPS_API_KEY':
      return import.meta.env.VITE_GOOGLE_MAPS_API_KEY || fallback;
    case 'VITE_USE_MOCK_PROVIDERS':
      return import.meta.env.VITE_USE_MOCK_PROVIDERS || fallback;
    case 'VITE_FUNCTIONS_EMULATOR':
      return import.meta.env.VITE_FUNCTIONS_EMULATOR || fallback;
    case 'VITE_RECAPTCHA_SITE_KEY':
      return import.meta.env.VITE_RECAPTCHA_SITE_KEY || fallback;
    case 'VITE_APP_CHECK_DEBUG_TOKEN':
      return import.meta.env.VITE_APP_CHECK_DEBUG_TOKEN || fallback;
    default:
      return fallback;
  }
};

const readBool = (key: keyof ImportMetaEnv, fallback: boolean): boolean => {
  const value = readEnv(key);
  if (value === '') return fallback;
  return value === 'true';
};

export const config = {
  firebase: {
    apiKey: readEnv('VITE_FIREBASE_API_KEY'),
    authDomain: readEnv('VITE_FIREBASE_AUTH_DOMAIN'),
    projectId: readEnv('VITE_FIREBASE_PROJECT_ID'),
    storageBucket: readEnv('VITE_FIREBASE_STORAGE_BUCKET'),
    messagingSenderId: readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
    appId: readEnv('VITE_FIREBASE_APP_ID'),
  },
  googleMapsApiKey: readEnv('VITE_GOOGLE_MAPS_API_KEY'),
  recaptchaSiteKey: readEnv('VITE_RECAPTCHA_SITE_KEY'),
  appCheckDebugToken: readEnv('VITE_APP_CHECK_DEBUG_TOKEN'),
  useMockProviders: readBool('VITE_USE_MOCK_PROVIDERS', true),
  functionsEmulator: readBool('VITE_FUNCTIONS_EMULATOR', false),
  isFirebaseConfigured(): boolean {
    return Boolean(this.firebase.apiKey && this.firebase.projectId);
  },
} as const;

export type AppConfig = typeof config;
