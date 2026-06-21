export const INDIA_GRID_KG_CO2_PER_KWH = 0.727;
export const WORDS_PER_TOKEN = 0.75;

export const VEHICLE_GRAMS_PER_KM: Record<string, number> = {
  petrol: 192,
  diesel: 171,
  cng: 145,
  ev: 45,
  none: 0,
};

export const TRANSIT_GRAMS_PER_KM: Record<string, number> = {
  walk: 0,
  cycle: 0,
  metro: 28,
  bus: 68,
  car: 192,
  cab: 210,
  two_wheeler: 95,
  walk_metro: 28,
  bike_metro: 28,
  train: 41,
  flight: 255,
};

export const FOOD_KG_CO2_PER_MEAL: Record<string, number> = {
  vegetarian: 0.5,
  mixed: 1.2,
  non_vegetarian: 2.0,
};

export const AI_WH_PER_QUERY: Record<string, { min: number; max: number }> = {
  short: { min: 0.24, max: 0.34 },
  medium: { min: 0.35, max: 0.55 },
  long: { min: 0.56, max: 0.9 },
};

export const CAB_COST_PER_KM_INR = 18;
export const METRO_COST_PER_KM_INR = 3;
export const BUS_COST_PER_KM_INR = 2;
export const TRAIN_COST_PER_KM_INR = 1.5;
export const FLIGHT_COST_PER_KM_INR = 8;

export const getTransitFactor = (mode: string): number => TRANSIT_GRAMS_PER_KM[mode] ?? 120;

export const getVehicleFactor = (fuel: string): number => VEHICLE_GRAMS_PER_KM[fuel] ?? 192;
