"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildTransitPlan = void 0;
const buildSerializedLegs_1 = require("./buildSerializedLegs");
const planTotals_1 = require("./planTotals");
const buildTransitPlan = (route, originLabel, destinationLabel) => {
    const legs = (0, buildSerializedLegs_1.toSerializedLegs)(route, originLabel, destinationLabel);
    return {
        id: 'public_transport',
        title: 'Public transport + walks',
        summary: 'Walk → transit → walk from Google Routes',
        originLabel,
        destinationLabel,
        routeMode: 'walk_public_transport',
        ...(0, planTotals_1.sumPlanTotals)(legs),
        legs,
        badges: ['Live Google route'],
        assumptions: ['Transit fare estimated; Google may not return fares.'],
        confidence: 'high',
        source: 'live',
        encodedPolyline: route.encodedPolyline,
    };
};
exports.buildTransitPlan = buildTransitPlan;
