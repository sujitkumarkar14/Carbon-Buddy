"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.singleModeCo2Cost = exports.legTransitCo2Cost = void 0;
const doorToDoorEmissions_1 = require("../shared/doorToDoorEmissions");
const DRIVE_MODE_CO2 = {
    cab: doorToDoorEmissions_1.cabCo2Kg,
    own_car: doorToDoorEmissions_1.ownCarCo2Kg,
    pooling: doorToDoorEmissions_1.poolingCo2Kg,
    two_wheeler: doorToDoorEmissions_1.twoWheelerCo2Kg,
    cycle: () => (0, doorToDoorEmissions_1.cycleCo2Kg)(),
    walk: () => (0, doorToDoorEmissions_1.walkCo2Kg)(),
};
const DRIVE_MODE_COST = {
    cab: doorToDoorEmissions_1.cabCostInr,
    own_car: doorToDoorEmissions_1.ownCarCostInr,
    pooling: doorToDoorEmissions_1.poolingCostInr,
    two_wheeler: doorToDoorEmissions_1.twoWheelerCostInr,
    cycle: () => (0, doorToDoorEmissions_1.cycleCostInr)(),
    walk: () => (0, doorToDoorEmissions_1.walkCostInr)(),
};
const legTransitCo2Cost = (mode, meters) => {
    if (mode === 'bus' || mode === 'transit') {
        return { co2: (0, doorToDoorEmissions_1.transitCo2Kg)(meters), cost: (0, doorToDoorEmissions_1.transitCostInr)(meters) };
    }
    if (mode === 'walk')
        return { co2: (0, doorToDoorEmissions_1.walkCo2Kg)(), cost: (0, doorToDoorEmissions_1.walkCostInr)() };
    return { co2: 0, cost: 0 };
};
exports.legTransitCo2Cost = legTransitCo2Cost;
const singleModeCo2Cost = (routeMode, meters) => {
    const co2Fn = DRIVE_MODE_CO2[routeMode];
    const costFn = DRIVE_MODE_COST[routeMode];
    if (!co2Fn || !costFn)
        return { co2: (0, doorToDoorEmissions_1.walkCo2Kg)(), cost: (0, doorToDoorEmissions_1.walkCostInr)() };
    return { co2: co2Fn(meters), cost: costFn(meters) };
};
exports.singleModeCo2Cost = singleModeCo2Cost;
