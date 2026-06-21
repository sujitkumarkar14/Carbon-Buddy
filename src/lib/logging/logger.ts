export type LogLevel = 'info' | 'warn' | 'error';

export interface LogPayload {
  level: LogLevel;
  message: string;
  context?: Record<string, string | number | boolean>;
  error?: Error;
}

export const logStructured = (payload: LogPayload): void => {
  const entry = {
    timestamp: new Date().toISOString(),
    ...payload,
    errorMessage: payload.error?.message,
  };
  if (payload.level === 'error') {
    console.error(entry);
    return;
  }
  if (payload.level === 'warn') {
    console.warn(entry);
    return;
  }
  console.info(entry);
};

export {
  GENERIC_USER_ERROR,
  mapCallableError,
  mapUserFacingError,
} from '@/lib/firebase/callableErrors';

export const toSafeUserError = (message: string): string =>
  message || 'Something went wrong. Please try again.';
