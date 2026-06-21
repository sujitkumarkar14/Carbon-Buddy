"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computeDoorToDoorRoutes = void 0;
const apiKeys_1 = require("../apiKeys");
const googleProxy_1 = require("../googleProxy");
const buildWaypoint_1 = require("./buildWaypoint");
const constants_1 = require("./constants");
const fetchComputeRoute_1 = require("./fetchComputeRoute");
const buildPlans_1 = require("./buildPlans");
const MAX_WALK_METERS = 3000;
const computeDoorToDoorRoutes = async (input) => {
    if ((0, googleProxy_1.shouldUseMock)() || !(0, apiKeys_1.getRoutesKey)())
        return { plans: [], liveAvailable: false };
    const origin = (0, buildWaypoint_1.buildWaypoint)(input.origin);
    const destination = (0, buildWaypoint_1.buildWaypoint)(input.destination);
    const departureTime = input.dateTime;
    const results = await Promise.all(constants_1.DOOR_TO_DOOR_MODES.map(async (mode) => ({
        mode,
        route: await (0, fetchComputeRoute_1.fetchComputeRoute)(origin, destination, mode, departureTime),
    })));
    const plans = [];
    const { originLabel, destinationLabel } = input;
    for (const { mode, route } of results) {
        if (!route)
            continue;
        if (mode === 'TRANSIT' && route.steps.length > 0)
            plans.push((0, buildPlans_1.buildTransitPlan)(route, originLabel, destinationLabel));
        if (mode === 'DRIVE')
            plans.push(...(0, buildPlans_1.buildDrivePlans)(route, originLabel, destinationLabel));
        if (mode === 'TWO_WHEELER') {
            plans.push((0, buildPlans_1.buildModePlan)('two_wheeler', 'two_wheeler', 'Two-wheeler', 'Faster than bus with moderate emissions', route, originLabel, destinationLabel));
        }
        if (mode === 'WALK' && route.distanceMeters <= MAX_WALK_METERS) {
            plans.push((0, buildPlans_1.buildModePlan)('walk', 'walk', 'Walk', 'Zero-emission if distance is short', route, originLabel, destinationLabel));
        }
        if (mode === 'BICYCLE') {
            plans.push((0, buildPlans_1.buildModePlan)('cycle', 'cycle', 'Cycle', 'Low-carbon if path quality allows', route, originLabel, destinationLabel));
        }
    }
    return { plans, liveAvailable: plans.length > 0 };
};
exports.computeDoorToDoorRoutes = computeDoorToDoorRoutes;
