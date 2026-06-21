"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildModePlan = exports.buildDrivePlans = exports.buildTransitPlan = void 0;
const doorToDoorEmissions_1 = require("../shared/doorToDoorEmissions");
const doorToDoorParse_1 = require("../shared/doorToDoorParse");
const legCo2Cost = (mode, meters) => {
    if (mode === 'bus' || mode === 'transit')
        return { co2: (0, doorToDoorEmissions_1.transitCo2Kg)(meters), cost: (0, doorToDoorEmissions_1.transitCostInr)(meters) };
    if (mode === 'walk')
        return { co2: (0, doorToDoorEmissions_1.walkCo2Kg)(), cost: (0, doorToDoorEmissions_1.walkCostInr)() };
    return { co2: 0, cost: 0 };
};
const toSerializedLegs = (route, originLabel, destinationLabel) => {
    const parsed = (0, doorToDoorParse_1.parseGoogleSteps)(route.steps, originLabel, destinationLabel);
    return parsed.map((leg) => {
        const { co2, cost } = legCo2Cost(leg.mode, leg.distanceMeters);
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
const sumTotals = (legs) => {
    let totalDistanceMeters = 0;
    let totalDurationMinutes = 0;
    let totalCo2eKg = 0;
    let totalCostInr = 0;
    let totalWalkMeters = 0;
    for (const leg of legs) {
        totalDistanceMeters += leg.distanceMeters;
        totalDurationMinutes += leg.durationMinutes;
        totalCo2eKg += leg.co2eKg;
        totalCostInr += leg.costInr;
        if (leg.mode === 'walk')
            totalWalkMeters += leg.distanceMeters;
    }
    return {
        totalDistanceMeters,
        totalDurationMinutes,
        totalCo2eKg: Math.round(totalCo2eKg * 1000) / 1000,
        totalCostInr: Math.round(totalCostInr),
        totalWalkMeters,
    };
};
const singleLegPlan = (id, routeMode, title, summary, originLabel, destinationLabel, route, badges, assumptions) => {
    const meters = route.distanceMeters;
    const co2 = routeMode === 'cab'
        ? (0, doorToDoorEmissions_1.cabCo2Kg)(meters)
        : routeMode === 'own_car'
            ? (0, doorToDoorEmissions_1.ownCarCo2Kg)(meters)
            : routeMode === 'pooling'
                ? (0, doorToDoorEmissions_1.poolingCo2Kg)(meters)
                : routeMode === 'two_wheeler'
                    ? (0, doorToDoorEmissions_1.twoWheelerCo2Kg)(meters)
                    : routeMode === 'cycle'
                        ? (0, doorToDoorEmissions_1.cycleCo2Kg)()
                        : (0, doorToDoorEmissions_1.walkCo2Kg)();
    const cost = routeMode === 'cab'
        ? (0, doorToDoorEmissions_1.cabCostInr)(meters)
        : routeMode === 'own_car'
            ? (0, doorToDoorEmissions_1.ownCarCostInr)(meters)
            : routeMode === 'pooling'
                ? (0, doorToDoorEmissions_1.poolingCostInr)(meters)
                : routeMode === 'two_wheeler'
                    ? (0, doorToDoorEmissions_1.twoWheelerCostInr)(meters)
                    : routeMode === 'cycle'
                        ? (0, doorToDoorEmissions_1.cycleCostInr)()
                        : (0, doorToDoorEmissions_1.walkCostInr)();
    const instruction = routeMode === 'pooling'
        ? 'Pooling estimate based on drive route.'
        : `Estimated ${title.toLowerCase()} door-to-door`;
    const legs = [
        {
            id: `${id}-leg`,
            mode: routeMode,
            fromName: originLabel,
            toName: destinationLabel,
            distanceMeters: meters,
            durationMinutes: route.durationMinutes,
            co2eKg: co2,
            costInr: cost,
            instruction,
            isWeatherSafe: true,
            isAqiSafe: true,
            confidence: 'high',
            source: 'live',
        },
    ];
    return {
        id,
        title,
        summary,
        originLabel,
        destinationLabel,
        routeMode,
        ...sumTotals(legs),
        legs,
        badges,
        assumptions,
        confidence: 'high',
        source: 'live',
        encodedPolyline: route.encodedPolyline,
    };
};
const buildTransitPlan = (route, originLabel, destinationLabel) => {
    const legs = toSerializedLegs(route, originLabel, destinationLabel);
    return {
        id: 'public_transport',
        title: 'Public transport + walks',
        summary: 'Walk → transit → walk from Google Routes',
        originLabel,
        destinationLabel,
        routeMode: 'walk_public_transport',
        ...sumTotals(legs),
        legs,
        badges: ['Live Google route'],
        assumptions: ['Transit fare estimated; Google may not return fares.'],
        confidence: 'high',
        source: 'live',
        encodedPolyline: route.encodedPolyline,
    };
};
exports.buildTransitPlan = buildTransitPlan;
const buildDrivePlans = (route, originLabel, destinationLabel) => [
    singleLegPlan('cab', 'cab', 'Cab door-to-door', 'Fastest door-to-door option', originLabel, destinationLabel, route, ['Live Google route', 'Fastest'], ['Cab fare estimated from distance.']),
    singleLegPlan('own_car', 'own_car', 'Own car', 'Drive with parking assumption', originLabel, destinationLabel, route, ['Live Google route'], ['Fuel and parking estimated.']),
    singleLegPlan('pooling', 'pooling', 'Ride pooling', 'Shared ride lowers per-person cost', originLabel, destinationLabel, route, ['Pooling estimate', 'Live Google route'], ['Pooling estimate based on drive route.']),
];
exports.buildDrivePlans = buildDrivePlans;
const buildModePlan = (id, routeMode, title, summary, route, originLabel, destinationLabel) => singleLegPlan(id, routeMode, title, summary, originLabel, destinationLabel, route, ['Live Google route'], []);
exports.buildModePlan = buildModePlan;
