import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useTravelPlanSave } from '@/features/travel/useTravelPlanSave';
import type { DoorToDoorPlan, TravelPlanRequest } from '@/types/doorToDoor';

vi.mock('@/hooks/useAuth', () => ({
  useAuth: vi.fn(() => ({ signedIn: false })),
}));

vi.mock('@/hooks/useTravelPlans', () => ({
  useTravelPlans: vi.fn(() => ({ persistPlan: vi.fn(() => Promise.resolve()) })),
}));

vi.mock('@/lib/firebase/auth', () => ({
  continueAsGuest: vi.fn(() => Promise.resolve()),
  signInWithGoogle: vi.fn(() => Promise.reject(new Error('popup closed'))),
  signInWithEmail: vi.fn(),
  signUpWithEmail: vi.fn(),
}));

import { useAuth } from '@/hooks/useAuth';
import { signInWithGoogle } from '@/lib/firebase/auth';

const request = (): TravelPlanRequest => ({
  origin: 'A',
  destination: 'B',
  dateTime: new Date().toISOString(),
  alone: true,
  family: false,
  luggage: false,
  comfortPriority: 5,
  timePriority: 5,
  budgetPriority: 5,
  safetyConcern: false,
  maxWalkingDistanceMeters: 1000,
  maxExtraMinutes: 20,
});

const plan = (): DoorToDoorPlan => ({
  id: 'public_transport',
  title: 'Metro',
  summary: 'Transit',
  originLabel: 'A',
  destinationLabel: 'B',
  routeMode: 'public_transport',
  totalDistanceMeters: 5000,
  totalDurationMinutes: 30,
  totalCo2eKg: 0.3,
  totalCostInr: 30,
  totalWalkMeters: 400,
  moneyComparedToCabInr: 0,
  co2eSavedComparedToCabKg: 0,
  timeComparedToCabMinutes: 0,
  legs: [],
  badges: [],
  recommendationReason: '',
  blockedReasons: [],
  assumptions: [],
  confidence: 'high',
  source: 'fallback',
  weatherSuitability: 'acceptable',
  aqiSuitability: 'acceptable',
  recommendationStatus: 'acceptable',
  createdAt: new Date().toISOString(),
});

describe('useTravelPlanSave', () => {
  beforeEach(() => {
    vi.mocked(useAuth).mockReturnValue({ signedIn: false } as never);
    vi.mocked(signInWithGoogle).mockRejectedValue(
      Object.assign(new Error('auth'), { code: 'auth/popup-closed-by-user' }),
    );
  });

  it('surfaces auth failure without clearing the pending plan', async () => {
    const { result } = renderHook(() => useTravelPlanSave(request(), false));
    await act(async () => {
      await result.current.savePlan(plan());
    });
    expect(result.current.savePrompt).toBe(true);
    await act(async () => {
      result.current.onGoogle();
    });
    await waitFor(() => {
      expect(result.current.authError).toMatch(/cancelled/i);
    });
    expect(result.current.savePrompt).toBe(true);
  });
});
