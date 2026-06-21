import type { CarbonProfile, StoredActionRecord, WeeklyReport } from '@/types';

/** Bengaluru demo profile for judge walkthrough — maps to existing CarbonProfile fields. */
export const bengaluruSampleProfile = (): CarbonProfile => ({
  city: 'Bengaluru',
  latitude: 12.9141,
  longitude: 77.6411,
  commuteDistanceKm: 12,
  commuteDaysPerWeek: 3,
  commuteMode: 'cab',
  vehicle: { ownsVehicle: true, fuelType: 'petrol' },
  publicTransportComfort: 7,
  maxWalkingDistanceKm: 1,
  maxExtraCommuteMinutes: 15,
  cyclingComfort: 8,
  cyclingTemperatureLimitC: 34,
  aqiSensitivityLimit: 150,
  foodPattern: 'mixed',
  orderedMealsPerWeek: 2,
  homeElectricityKwhPerMonth: 220,
  travelTripsPerMonth: 2,
  aiChatsPerDay: 20,
  aiPrimaryUse: 'work',
  lateNightSafetyEnabled: true,
});

export const sampleDemoActionRecords = (): StoredActionRecord[] => [
  {
    actionId: 'switch-metro',
    status: 'accepted',
    timestamp: new Date().toISOString(),
  },
  {
    actionId: 'walk-first-mile',
    status: 'accepted',
    timestamp: new Date().toISOString(),
  },
];

export const SAMPLE_PROFILE_FLAG = 'carbon-autopilot-sample-loaded';

export const demoWeeklyReportFallback = (): WeeklyReport => ({
  weekStart: new Date().toISOString().slice(0, 10),
  totalCo2AvoidedGrams: 4200,
  moneySavedInr: 360,
  extraTimeSpentMinutes: 18,
  aiComputeAvoidedWh: 1,
  bestDecisions: ['Replace two cab commutes with metro + short auto', 'Walk to nearest metro stop'],
  nextOpportunity:
    'Your biggest opportunity is still commute, not AI usage. Try two metro days next week.',
});
