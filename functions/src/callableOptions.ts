const enforceAppCheck = process.env.ENFORCE_APP_CHECK === 'true';

export const callableOptions = {
  cors: true,
  region: 'us-central1' as const,
  invoker: 'public' as const,
  enforceAppCheck,
};
