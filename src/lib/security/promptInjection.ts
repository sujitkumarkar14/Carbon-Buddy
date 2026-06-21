import { INJECTION_PATTERNS } from '@shared/promptInjectionPatterns';

export interface PromptGuardResult {
  safe: boolean;
  reason?: string;
}

export const detectPromptInjection = (input: string): PromptGuardResult => {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return { safe: false, reason: 'Input cannot be empty.' };
  }
  if (trimmed.length > 2000) {
    return { safe: false, reason: 'Input is too long.' };
  }
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(trimmed)) {
      return { safe: false, reason: 'Input contains disallowed instruction patterns.' };
    }
  }
  return { safe: true };
};

export const sanitizeNaturalLanguage = (input: string): string =>
  input
    .replace(/[\p{Cc}]/gu, '')
    .trim()
    .slice(0, 2000);
