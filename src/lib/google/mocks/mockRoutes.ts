import { compareCommuteOptions } from '@/lib/planners/commuteComparator';
import type { CommutePlanInput, RouteOption } from '@/types';
import type { RoutesProvider } from '../types/providers';
import { mockAQISnapshot } from './mockAqi';
import { mockWeatherSnapshot } from './mockWeather';

export const mockRoutesProvider: RoutesProvider = {
  compareRoutes: async (input: CommutePlanInput): Promise<RouteOption[]> =>
    compareCommuteOptions(input, {
      weather: mockWeatherSnapshot(28.6, 77.2),
      aqi: mockAQISnapshot(),
      profile: {
        city: 'Delhi',
        latitude: 28.6,
        longitude: 77.2,
        commuteDistanceKm: input.distanceKm,
        commuteDaysPerWeek: 5,
        commuteMode: 'car',
        vehicle: { ownsVehicle: true, fuelType: 'petrol' },
        publicTransportComfort: 6,
        maxWalkingDistanceKm: 1.5,
        maxExtraCommuteMinutes: 20,
        cyclingComfort: 5,
        cyclingTemperatureLimitC: 34,
        aqiSensitivityLimit: 150,
        foodPattern: 'mixed',
        orderedMealsPerWeek: 3,
        homeElectricityKwhPerMonth: 250,
        travelTripsPerMonth: 1,
        aiChatsPerDay: 5,
        aiPrimaryUse: 'coding',
        lateNightSafetyEnabled: true,
      },
      preferenceWeights: {
        cycling: 5,
        walking: 5,
        publicTransit: 6,
        costSensitivity: 5,
        timeSensitivity: 5,
      },
    }),
};

export const mockPlacesProvider = {
  getNearbyTransit: async (): Promise<string[]> => [
    'Metro Station - 450m',
    'Bus Stop - 200m',
    'EV Charging - 1.2km',
    'Cycle lane - 300m',
  ],
};
