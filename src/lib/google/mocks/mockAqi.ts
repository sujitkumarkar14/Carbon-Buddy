import type { AQISnapshot } from '@/types';

export const mockAQISnapshot = (): AQISnapshot => ({
  aqi: 156,
  category: 'Unhealthy for sensitive groups',
  commuteImpact: "Wear a mask if you're waiting outside a long time.",
  outdoorExertionAdvice: 'Short walks are fine; skip hard cycling.',
  isDemo: true,
  fetchedAt: new Date().toISOString(),
});

export const mockAQIProvider = {
  getSnapshot: async (): Promise<AQISnapshot> => mockAQISnapshot(),
};

export const mockHighAQI = (): AQISnapshot => ({
  ...mockAQISnapshot(),
  aqi: 220,
  category: 'Very poor',
  commuteImpact: 'Stay inside when you can.',
  outdoorExertionAdvice: 'Skip outdoor exercise today.',
});
