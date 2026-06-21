import { describe, expect, it } from 'vitest';
import {
  estimateDailyAIFootprint,
  isReasonableAIUse,
} from '@/lib/ai-footprint/aiFootprintEstimator';

describe('aiFootprintEstimator', () => {
  it('coding AI use is marked reasonable', () => {
    expect(isReasonableAIUse('coding')).toBe(true);
  });

  it('AI weather query gets direct weather tool recommendation', () => {
    const estimate = estimateDailyAIFootprint({
      date: '2026-06-21',
      chatsCount: 3,
      avgQuestionWords: 10,
      avgAnswerLength: 'short',
      primaryUse: 'weather',
    });
    expect(estimate.isReasonableUse).toBe(false);
    expect(estimate.advice).toContain('direct tools');
  });
});
