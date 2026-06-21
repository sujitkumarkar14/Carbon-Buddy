"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSingleLegPlan = void 0;
const modeCostCo2_1 = require("./modeCostCo2");
const planTotals_1 = require("./planTotals");
const buildSingleLegPlan = (id, routeMode, title, summary, originLabel, destinationLabel, route, badges, assumptions) => {
    const meters = route.distanceMeters;
    const { co2, cost } = (0, modeCostCo2_1.singleModeCo2Cost)(routeMode, meters);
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
        ...(0, planTotals_1.sumPlanTotals)(legs),
        legs,
        badges,
        assumptions,
        confidence: 'high',
        source: 'live',
        encodedPolyline: route.encodedPolyline,
    };
};
exports.buildSingleLegPlan = buildSingleLegPlan;
