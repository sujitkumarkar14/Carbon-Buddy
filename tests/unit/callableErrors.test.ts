import { describe, expect, it } from 'vitest';
import { mapCallableError, mapUserFacingError } from '@/lib/firebase/callableErrors';

describe('callableErrors', () => {
  it('maps rate limit to friendly copy', () => {
    expect(mapCallableError({ code: 'functions/resource-exhausted' })).toMatch(/wait a moment/i);
  });

  it('maps auth configuration errors', () => {
    expect(mapCallableError({ code: 'auth/configuration-not-found' })).toMatch(/Anonymous/i);
  });

  it('never surfaces internal firebase codes in default branch', () => {
    expect(mapCallableError({ code: 'functions/internal', message: 'internal' })).toBe(
      'Something went wrong. Please try again.',
    );
  });

  it('uses page fallback when error is generic', () => {
    expect(mapUserFacingError({ code: 'functions/internal' }, 'Custom fallback.')).toBe(
      'Custom fallback.',
    );
  });
});
