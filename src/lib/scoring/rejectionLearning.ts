import type { PreferenceWeights, RejectionReason } from '@/types';

const DEFAULT_WEIGHTS: PreferenceWeights = {
  cycling: 5,
  walking: 5,
  publicTransit: 5,
  costSensitivity: 5,
  timeSensitivity: 5,
};

export const getDefaultPreferenceWeights = (): PreferenceWeights => ({ ...DEFAULT_WEIGHTS });

export const applyRejectionLearning = (
  weights: PreferenceWeights,
  reason: RejectionReason,
): PreferenceWeights => {
  const next = { ...weights };
  if (reason === 'too_hot') next.cycling = Math.max(0, next.cycling - 2);
  if (reason === 'aqi_too_poor') {
    next.cycling = Math.max(0, next.cycling - 2);
    next.walking = Math.max(0, next.walking - 1);
  }
  if (reason === 'too_much_walking') next.walking = Math.max(0, next.walking - 2);
  if (reason === 'too_expensive') next.costSensitivity = Math.min(10, next.costSensitivity + 1);
  if (reason === 'too_slow') next.timeSensitivity = Math.min(10, next.timeSensitivity + 1);
  if (reason === 'not_reliable') next.publicTransit = Math.max(0, next.publicTransit - 1);
  return next;
};
