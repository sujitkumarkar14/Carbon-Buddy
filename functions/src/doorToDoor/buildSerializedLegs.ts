import { parseGoogleSteps } from '../shared/doorToDoorParse';
import type { ComputeRouteResult } from './fetchComputeRoute';
import type { SerializedRouteLeg } from './buildPlansTypes';
import { legTransitCo2Cost } from './modeCostCo2';

export const toSerializedLegs = (
  route: ComputeRouteResult,
  originLabel: string,
  destinationLabel: string,
): SerializedRouteLeg[] => {
  const parsed = parseGoogleSteps(route.steps, originLabel, destinationLabel);
  return parsed.map((leg) => {
    const { co2, cost } = legTransitCo2Cost(leg.mode, leg.distanceMeters);
    return {
      ...leg,
      co2eKg: co2,
      costInr: cost,
      isWeatherSafe: true,
      isAqiSafe: true,
      confidence: 'high',
      source: 'live',
      transit:
        leg.mode === 'bus'
          ? {
              stopName: leg.fromName,
              routeShortName: leg.busNumber ?? leg.transitLine,
              busNumber: leg.busNumber,
              headsign: leg.headsign,
              agencyName: leg.agencyName,
              departureTime: leg.departureTime,
              arrivalTime: leg.arrivalTime,
              isDemoRoute: false,
            }
          : undefined,
    };
  });
};
