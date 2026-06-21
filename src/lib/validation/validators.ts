import { z } from 'zod';

export const commuteModeSchema = z.enum([
  'walk',
  'cycle',
  'metro',
  'bus',
  'car',
  'cab',
  'two_wheeler',
  'walk_metro',
  'bike_metro',
  'train',
  'flight',
]);

export const fuelTypeSchema = z.enum(['petrol', 'diesel', 'cng', 'ev', 'none']);
export const foodPatternSchema = z.enum(['vegetarian', 'mixed', 'non_vegetarian']);
export const aiUseCategorySchema = z.enum([
  'work',
  'coding',
  'learning',
  'writing',
  'weather',
  'search',
  'random',
]);
export const answerLengthSchema = z.enum(['short', 'medium', 'long']);
export const rejectionReasonSchema = z.enum([
  'too_slow',
  'too_expensive',
  'unsafe',
  'too_much_walking',
  'too_hot',
  'aqi_too_poor',
  'carrying_luggage',
  'not_reliable',
  'not_interested',
]);

export const vehicleProfileSchema = z.object({
  ownsVehicle: z.boolean(),
  fuelType: fuelTypeSchema,
});

export const carbonProfileSchema = z.object({
  city: z.string().min(2).max(100),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  commuteDistanceKm: z.number().min(0).max(200),
  commuteDaysPerWeek: z.number().int().min(0).max(7),
  commuteMode: commuteModeSchema,
  vehicle: vehicleProfileSchema,
  publicTransportComfort: z.number().min(0).max(10),
  maxWalkingDistanceKm: z.number().min(0).max(10),
  maxExtraCommuteMinutes: z.number().min(0).max(120),
  cyclingComfort: z.number().min(0).max(10),
  cyclingTemperatureLimitC: z.number().min(20).max(45),
  aqiSensitivityLimit: z.number().min(50).max(500),
  foodPattern: foodPatternSchema,
  orderedMealsPerWeek: z.number().int().min(0).max(21),
  homeElectricityKwhPerMonth: z.number().min(0).max(5000),
  travelTripsPerMonth: z.number().int().min(0).max(30),
  aiChatsPerDay: z.number().int().min(0).max(500),
  aiPrimaryUse: aiUseCategorySchema,
  lateNightSafetyEnabled: z.boolean(),
});

export const aiUsageLogSchema = z.object({
  date: z.string(),
  chatsCount: z.number().int().min(0).max(500),
  avgQuestionWords: z.number().min(0).max(5000),
  avgAnswerLength: answerLengthSchema,
  primaryUse: aiUseCategorySchema,
});

export const commutePlanInputSchema = z.object({
  origin: z.string().min(2).max(200),
  destination: z.string().min(2).max(200),
  distanceKm: z.number().min(0.1).max(200),
  dateTime: z.string(),
  alone: z.boolean(),
  family: z.boolean(),
  luggage: z.boolean(),
  timePriority: z.number().min(0).max(10),
  budgetPriority: z.number().min(0).max(10),
});

export const travelPlanInputSchema = z.object({
  from: z.string().min(2).max(200),
  to: z.string().min(2).max(200),
  distanceKm: z.number().min(1).max(5000),
  dateTime: z.string(),
  alone: z.boolean(),
  family: z.boolean(),
  luggage: z.boolean(),
  comfortPriority: z.number().min(0).max(10),
  timePriority: z.number().min(0).max(10),
  budgetPriority: z.number().min(0).max(10),
});

const safeLocationText = z
  .string()
  .min(2)
  .max(200)
  .refine((v) => !/(ignore previous|system prompt|you are now)/i.test(v), {
    message: 'Location text contains unsupported instructions',
  });

export const travelPlanRequestSchema = z
  .object({
    origin: safeLocationText,
    destination: safeLocationText,
    originPlace: z
      .object({
        label: z.string().min(2).max(200),
        lat: z.number().min(-90).max(90).optional(),
        lng: z.number().min(-180).max(180).optional(),
        placeId: z.string().min(1).max(120).optional(),
      })
      .optional(),
    destinationPlace: z
      .object({
        label: z.string().min(2).max(200),
        lat: z.number().min(-90).max(90).optional(),
        lng: z.number().min(-180).max(180).optional(),
        placeId: z.string().min(1).max(120).optional(),
      })
      .optional(),
    dateTime: z.string().min(1).max(40),
    alone: z.boolean(),
    family: z.boolean(),
    luggage: z.boolean(),
    comfortPriority: z.number().min(0).max(10),
    timePriority: z.number().min(0).max(10),
    budgetPriority: z.number().min(0).max(10),
    safetyConcern: z.boolean(),
    maxWalkingDistanceMeters: z.number().min(100).max(5000),
    maxExtraMinutes: z.number().min(0).max(180),
  })
  .refine((value) => value.origin.trim().toLowerCase() !== value.destination.trim().toLowerCase(), {
    message: 'Origin and destination must be different',
    path: ['destination'],
  });

export const latLngSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const savedTravelPlanSchema = z
  .object({
    planId: z.string().min(1).max(80),
    userId: z.string().min(1).max(128),
    label: z.string().min(2).max(120),
    origin: safeLocationText,
    destination: safeLocationText,
    departureTime: z.string().min(1).max(40),
    recurrence: z.enum(['daily', 'weekdays', 'custom']),
    selectedRouteMode: z.enum([
      'cab',
      'own_car',
      'two_wheeler',
      'pooling',
      'public_transport',
      'walk_public_transport',
      'walk',
      'cycle',
    ]),
    selectedPlan: z.record(z.string(), z.unknown()),
    notificationPreference: z.enum(['preview_only', 'none']),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .refine((value) => value.origin.trim().toLowerCase() !== value.destination.trim().toLowerCase(), {
    message: 'Origin and destination must differ.',
  });

export const lifestyleParseSchema = carbonProfileSchema.partial().extend({
  city: z.string().min(2).max(100),
});

export type CarbonProfileInput = z.infer<typeof carbonProfileSchema>;
export type CommutePlanInputValidated = z.infer<typeof commutePlanInputSchema>;
export type TravelPlanInputValidated = z.infer<typeof travelPlanInputSchema>;

export const parseCarbonProfile = (input: unknown) => carbonProfileSchema.safeParse(input);
export const parseAIUsageLog = (input: unknown) => aiUsageLogSchema.safeParse(input);
export const parseCommutePlan = (input: unknown) => commutePlanInputSchema.safeParse(input);
export const parseTravelPlan = (input: unknown) => travelPlanInputSchema.safeParse(input);
export const parseTravelPlanRequest = (input: unknown) => travelPlanRequestSchema.safeParse(input);
export const parseSavedTravelPlan = (input: unknown) => savedTravelPlanSchema.safeParse(input);
export const parseLifestyleJson = (input: unknown) => lifestyleParseSchema.safeParse(input);
