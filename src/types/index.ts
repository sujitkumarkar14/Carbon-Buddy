export type CommuteMode =
  | 'walk'
  | 'cycle'
  | 'metro'
  | 'bus'
  | 'car'
  | 'cab'
  | 'two_wheeler'
  | 'walk_metro'
  | 'bike_metro'
  | 'train'
  | 'flight';

export type FuelType = 'petrol' | 'diesel' | 'cng' | 'ev' | 'none';

export type FoodPattern = 'vegetarian' | 'mixed' | 'non_vegetarian';

export type AIUseCategory =
  | 'work'
  | 'coding'
  | 'learning'
  | 'writing'
  | 'weather'
  | 'search'
  | 'random';

export type AnswerLength = 'short' | 'medium' | 'long';

export type RejectionReason =
  | 'too_slow'
  | 'too_expensive'
  | 'unsafe'
  | 'too_much_walking'
  | 'too_hot'
  | 'aqi_too_poor'
  | 'carrying_luggage'
  | 'not_reliable'
  | 'not_interested';

export type EmissionCategory =
  | 'commute'
  | 'travel'
  | 'home_energy'
  | 'food'
  | 'ai_usage'
  | 'shopping';

export type EffortLevel = 'low' | 'medium' | 'high';

export type RecommendationStatus = 'recommended' | 'acceptable' | 'not_recommended';

export interface VehicleProfile {
  ownsVehicle: boolean;
  fuelType: FuelType;
}

export interface CarbonProfile {
  city: string;
  latitude: number;
  longitude: number;
  commuteDistanceKm: number;
  commuteDaysPerWeek: number;
  commuteMode: CommuteMode;
  vehicle: VehicleProfile;
  publicTransportComfort: number;
  maxWalkingDistanceKm: number;
  maxExtraCommuteMinutes: number;
  cyclingComfort: number;
  cyclingTemperatureLimitC: number;
  aqiSensitivityLimit: number;
  foodPattern: FoodPattern;
  orderedMealsPerWeek: number;
  homeElectricityKwhPerMonth: number;
  travelTripsPerMonth: number;
  aiChatsPerDay: number;
  aiPrimaryUse: AIUseCategory;
  lateNightSafetyEnabled: boolean;
}

export interface WeatherSnapshot {
  temperatureC: number;
  feelsLikeC: number;
  rainProbabilityPercent: number;
  windSpeedKmh: number;
  forecastWindows: ForecastWindow[];
  isDemo: boolean;
  fetchedAt: string;
}

export interface ForecastWindow {
  label: string;
  temperatureC: number;
  rainProbabilityPercent: number;
  commuteSuitability: RecommendationStatus;
}

export interface AQISnapshot {
  aqi: number;
  category: string;
  commuteImpact: string;
  outdoorExertionAdvice: string;
  isDemo: boolean;
  fetchedAt: string;
}

export interface AIUsageLog {
  date: string;
  chatsCount: number;
  avgQuestionWords: number;
  avgAnswerLength: AnswerLength;
  primaryUse: AIUseCategory;
}

export interface CarbonAction {
  id: string;
  title: string;
  category: EmissionCategory;
  co2SavedGrams: number;
  moneySavedInr: number;
  timeImpactMinutes: number;
  effort: EffortLevel;
  confidence: number;
  weatherReason?: string;
  aqiReason?: string;
  whyRecommended: string;
  mode?: CommuteMode;
  hardRejected: boolean;
  isDemo: boolean;
}

export interface RecommendationScore {
  actionId: string;
  totalScore: number;
  co2Score: number;
  moneyScore: number;
  timeScore: number;
  weatherScore: number;
  aqiScore: number;
  preferenceScore: number;
  repeatabilityScore: number;
  toolScore: number;
}

export interface TravelPlanInput {
  from: string;
  to: string;
  distanceKm: number;
  dateTime: string;
  alone: boolean;
  family: boolean;
  luggage: boolean;
  comfortPriority: number;
  timePriority: number;
  budgetPriority: number;
}

export interface RouteOption {
  mode: CommuteMode;
  estimatedMinutes: number;
  estimatedCostInr: number;
  estimatedCo2Grams: number;
  weatherSuitability: RecommendationStatus;
  aqiSuitability: RecommendationStatus;
  recommendationStatus: RecommendationStatus;
  notes: string;
  isDemo: boolean;
}

export interface WeeklyReport {
  weekStart: string;
  totalCo2AvoidedGrams: number;
  moneySavedInr: number;
  extraTimeSpentMinutes: number;
  aiComputeAvoidedWh: number;
  bestDecisions: string[];
  nextOpportunity: string;
}

export interface FootprintBreakdown {
  totalWeeklyCo2Grams: number;
  avoidableCo2Grams: number;
  biggestCategory: EmissionCategory;
  byCategory: Record<EmissionCategory, number>;
}

export interface AIFootprintEstimate {
  inputWords: number;
  inputTokens: number;
  outputWords: number;
  outputTokens: number;
  electricityWhMin: number;
  electricityWhMax: number;
  co2GramsMin: number;
  co2GramsMax: number;
  isReasonableUse: boolean;
  advice: string;
}

export interface PreferenceWeights {
  cycling: number;
  walking: number;
  publicTransit: number;
  costSensitivity: number;
  timeSensitivity: number;
}

export interface AppContext {
  weather: WeatherSnapshot;
  aqi: AQISnapshot;
  profile: CarbonProfile;
  preferenceWeights: PreferenceWeights;
}

export interface CommutePlanInput {
  origin: string;
  destination: string;
  distanceKm: number;
  dateTime: string;
  alone: boolean;
  family: boolean;
  luggage: boolean;
  timePriority: number;
  budgetPriority: number;
}

export interface StoredActionRecord {
  actionId: string;
  status: 'accepted' | 'rejected' | 'alternative';
  rejectionReason?: RejectionReason;
  timestamp: string;
}
