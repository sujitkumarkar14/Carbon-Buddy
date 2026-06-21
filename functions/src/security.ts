import { HttpsError, type CallableRequest } from 'firebase-functions/v2/https';
import { INJECTION_PATTERNS } from './shared/promptInjectionPatterns';

export const requireAuth = (request: CallableRequest<unknown>): string => {
  const uid = request.auth?.uid;
  if (!uid) {
    throw new HttpsError(
      'unauthenticated',
      'Sign-in required. Enable Anonymous Auth in Firebase Console.',
    );
  }
  return uid;
};

export const sanitizePromptText = (value: string, maxLength: number): string => {
  const cleaned = value
    // eslint-disable-next-line no-control-regex -- strip ASCII control chars from user prompts
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(cleaned)) {
      throw new HttpsError('invalid-argument', 'Input contains disallowed instruction patterns.');
    }
  }
  return cleaned;
};

export const requireString = (
  value: unknown,
  field: string,
  maxLength: number,
  options?: { sanitizePrompt?: boolean },
): string => {
  if (typeof value !== 'string') {
    throw new HttpsError('invalid-argument', `${field} must be a string.`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new HttpsError('invalid-argument', `${field} is required.`);
  }
  if (options?.sanitizePrompt) {
    return sanitizePromptText(trimmed, maxLength);
  }
  if (trimmed.length > maxLength) {
    throw new HttpsError('invalid-argument', `${field} is too long.`);
  }
  return trimmed;
};

export const requireBoundedNumber = (
  value: unknown,
  field: string,
  min: number,
  max: number,
): number => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) {
    throw new HttpsError('invalid-argument', `${field} must be between ${min} and ${max}.`);
  }
  return num;
};

export const requireStringArray = (
  value: unknown,
  field: string,
  maxItems: number,
  maxItemLength: number,
): string[] => {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .slice(0, maxItems)
    .map((item) => sanitizePromptText(item, maxItemLength));
};

export const parseJsonSafely = <T>(raw: string): T | null => {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};
