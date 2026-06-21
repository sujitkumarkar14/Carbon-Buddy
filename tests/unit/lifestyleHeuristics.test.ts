import { describe, expect, it } from 'vitest';
import {
  extractCityFromLifestyleText,
  extractCommuteKmFromLifestyleText,
  heuristicLifestyleParse,
  sanitizeCityName,
} from '@shared/lifestyleHeuristics';

describe('lifestyleHeuristics', () => {
  it('extracts Bangalore from a natural sentence', () => {
    const text =
      'I live in Bangalore, commute 18km by car daily, vegetarian, use AI for coding about 10 times a day';
    expect(extractCityFromLifestyleText(text)).toBe('Bangalore');
    expect(extractCommuteKmFromLifestyleText(text)).toBe(18);
  });

  it('sanitizes sentence-like city values from Vertex', () => {
    const raw = 'I live in Bangalore, commute 18km by car';
    expect(sanitizeCityName(raw, raw)).toBe('Bangalore');
  });

  it('never returns the full lifestyle sentence as city', () => {
    const text = 'I live in Mumbai and take the metro 12km each way';
    const result = heuristicLifestyleParse(text, { city: 'Delhi', commuteDistanceKm: 10 });
    expect(result.city).toBe('Mumbai');
    expect(result.city).not.toMatch(/commute|metro/i);
    expect(result.commuteDistanceKm).toBe(12);
  });
});
