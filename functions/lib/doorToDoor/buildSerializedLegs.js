"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toSerializedLegs = void 0;
const doorToDoorParse_1 = require("../shared/doorToDoorParse");
const modeCostCo2_1 = require("./modeCostCo2");
const toSerializedLegs = (route, originLabel, destinationLabel) => {
    const parsed = (0, doorToDoorParse_1.parseGoogleSteps)(route.steps, originLabel, destinationLabel);
    return parsed.map((leg) => {
        const { co2, cost } = (0, modeCostCo2_1.legTransitCo2Cost)(leg.mode, leg.distanceMeters);
        return {
            ...leg,
            co2eKg: co2,
            costInr: cost,
            isWeatherSafe: true,
            isAqiSafe: true,
            confidence: 'high',
            source: 'live',
            transit: leg.mode === 'bus'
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
exports.toSerializedLegs = toSerializedLegs;
