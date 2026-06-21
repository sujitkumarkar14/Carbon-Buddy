import { describe, expect, it } from 'vitest';
import { parseCarbonProfile, parseSavedTravelPlan } from '@/lib/validation/validators';
// Vite raw import for rules contract verification
import rulesSource from '../../firestore.rules?raw';

const validProfile = {
  city: 'Bengaluru',
  latitude: 12.97,
  longitude: 77.59,
  commuteDistanceKm: 8,
  commuteDaysPerWeek: 5,
  commuteMode: 'metro',
  vehicle: { ownsVehicle: true, fuelType: 'petrol' },
  publicTransportComfort: 7,
  maxWalkingDistanceKm: 1,
  maxExtraCommuteMinutes: 20,
  cyclingComfort: 5,
  cyclingTemperatureLimitC: 32,
  aqiSensitivityLimit: 150,
  foodPattern: 'mixed',
  orderedMealsPerWeek: 3,
  homeElectricityKwhPerMonth: 180,
  travelTripsPerMonth: 2,
  aiChatsPerDay: 10,
  aiPrimaryUse: 'coding',
  lateNightSafetyEnabled: true,
};

const validTravelPlan = {
  planId: 'plan-1',
  userId: 'user-a',
  label: 'Daily commute',
  origin: 'HSR Layout',
  destination: 'MG Road',
  departureTime: new Date().toISOString(),
  recurrence: 'daily' as const,
  selectedRouteMode: 'public_transport' as const,
  selectedPlan: { id: 'public_transport', title: 'Metro' },
  notificationPreference: 'preview_only' as const,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('firestore.rules contract', () => {
  it('rules file denies client access to rateLimits', () => {
    expect(rulesSource).toContain('match /rateLimits/{docId}');
    expect(rulesSource).toContain('allow read, write: if false');
  });

  it('rules file keeps rejections create-only', () => {
    expect(rulesSource).toContain('allow create: if isOwner(userId) && validRejection');
    expect(rulesSource).toContain('allow update, delete: if false');
  });

  it('rules file validates route mode enum', () => {
    expect(rulesSource).toContain("'walk_public_transport'");
    expect(rulesSource).toContain('validRouteMode');
  });

  it('client profile fixture matches Zod schema used before remote write', () => {
    expect(parseCarbonProfile(validProfile).success).toBe(true);
  });

  it('client travel plan fixture matches Zod schema used before remote write', () => {
    expect(parseSavedTravelPlan(validTravelPlan).success).toBe(true);
  });

  it('rejects travel plan with same origin and destination in Zod layer', () => {
    const invalid = { ...validTravelPlan, destination: validTravelPlan.origin };
    expect(parseSavedTravelPlan(invalid).success).toBe(false);
  });

  it('rejects invalid route mode in Zod layer', () => {
    const invalid = { ...validTravelPlan, selectedRouteMode: 'helicopter' };
    expect(parseSavedTravelPlan(invalid).success).toBe(false);
  });
});
