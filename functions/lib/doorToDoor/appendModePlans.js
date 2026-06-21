"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appendModePlans = void 0;
const buildPlans_1 = require("./buildPlans");
const MAX_WALK_METERS = 3000;
const appendModePlans = (plans, mode, route, originLabel, destinationLabel) => {
    if (mode === 'TRANSIT' && route.steps.length > 0) {
        plans.push((0, buildPlans_1.buildTransitPlan)(route, originLabel, destinationLabel));
        return;
    }
    if (mode === 'DRIVE') {
        plans.push(...(0, buildPlans_1.buildDrivePlans)(route, originLabel, destinationLabel));
        return;
    }
    if (mode === 'TWO_WHEELER') {
        plans.push((0, buildPlans_1.buildModePlan)('two_wheeler', 'two_wheeler', 'Two-wheeler', 'Faster than bus with moderate emissions', route, originLabel, destinationLabel));
        return;
    }
    if (mode === 'WALK' && route.distanceMeters <= MAX_WALK_METERS) {
        plans.push((0, buildPlans_1.buildModePlan)('walk', 'walk', 'Walk', 'Zero-emission if distance is short', route, originLabel, destinationLabel));
        return;
    }
    if (mode === 'BICYCLE') {
        plans.push((0, buildPlans_1.buildModePlan)('cycle', 'cycle', 'Cycle', 'Low-carbon if path quality allows', route, originLabel, destinationLabel));
    }
};
exports.appendModePlans = appendModePlans;
