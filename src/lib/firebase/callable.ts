import { httpsCallable } from 'firebase/functions';
import { ensureAnonymousAuth, getFirebaseFunctions } from '@/lib/firebase/client';
import { mapCallableError } from '@/lib/firebase/callableErrors';
import { logStructured, toSafeUserError } from '@/lib/logging/logger';

export const callFunction = async <TRequest, TResponse>(
  name: string,
  data: TRequest,
): Promise<TResponse> => {
  await ensureAnonymousAuth();
  const functions = getFirebaseFunctions();
  if (!functions) {
    throw new Error(toSafeUserError('Firebase is not configured.'));
  }
  const callable = httpsCallable<TRequest, TResponse>(functions, name);
  try {
    const result = await callable(data);
    return result.data;
  } catch (error) {
    logStructured({
      level: 'error',
      message: `Callable ${name} failed`,
      error: error instanceof Error ? error : new Error(String(error)),
    });
    throw new Error(mapCallableError(error), { cause: error });
  }
};
