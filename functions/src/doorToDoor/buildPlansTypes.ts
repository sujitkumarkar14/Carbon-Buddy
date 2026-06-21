export interface SerializedRouteLeg {
  id: string;
  mode: string;
  fromName: string;
  toName: string;
  distanceMeters: number;
  durationMinutes: number;
  co2eKg: number;
  costInr: number;
  instruction: string;
  isWeatherSafe: boolean;
  isAqiSafe: boolean;
  confidence: string;
  source: string;
  transit?: {
    stopName: string;
    routeShortName?: string;
    busNumber?: string;
    headsign?: string;
    agencyName?: string;
    departureTime?: string;
    arrivalTime?: string;
    isDemoRoute?: boolean;
  };
}

export interface SerializedDoorToDoorPlan {
  id: string;
  title: string;
  summary: string;
  originLabel: string;
  destinationLabel: string;
  routeMode: string;
  totalDistanceMeters: number;
  totalDurationMinutes: number;
  totalCo2eKg: number;
  totalCostInr: number;
  totalWalkMeters: number;
  legs: SerializedRouteLeg[];
  badges: string[];
  assumptions: string[];
  confidence: string;
  source: string;
  encodedPolyline?: string;
}
