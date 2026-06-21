export type LogLevel = 'info' | 'warn' | 'error';

export interface LogPayload {
  level: LogLevel;
  message: string;
  context?: Record<string, string | number | boolean | undefined>;
  error?: Error;
}

/** Structured Cloud Functions logging — only module allowed to call console directly. */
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
