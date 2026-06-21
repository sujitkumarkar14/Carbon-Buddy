"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sumPlanTotals = void 0;
const sumPlanTotals = (legs) => {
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
exports.sumPlanTotals = sumPlanTotals;
