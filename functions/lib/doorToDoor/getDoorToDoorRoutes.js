"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computeDoorToDoorRoutes = void 0;
const apiKeys_1 = require("../apiKeys");
const googleProxy_1 = require("../googleProxy");
const buildWaypoint_1 = require("./buildWaypoint");
const constants_1 = require("./constants");
const fetchComputeRoute_1 = require("./fetchComputeRoute");
const appendModePlans_1 = require("./appendModePlans");
const computeDoorToDoorRoutes = async (input, requestId) => {
    if ((0, googleProxy_1.shouldUseMock)() || !(0, apiKeys_1.getRoutesKey)()) {
        return { plans: [], liveAvailable: false, errorCategory: 'ROUTES_KEY_MISSING' };
    }
    const origin = (0, buildWaypoint_1.buildWaypoint)(input.origin);
    const destination = (0, buildWaypoint_1.buildWaypoint)(input.destination);
    const { originLabel, destinationLabel } = input;
    const plans = [];
    let lastCategory;
    for (const mode of constants_1.DOOR_TO_DOOR_MODES) {
        const result = await (0, fetchComputeRoute_1.fetchComputeRoute)(origin, destination, mode, input.dateTime, requestId);
        if (!result.ok) {
            lastCategory = result.category;
            continue;
        }
        (0, appendModePlans_1.appendModePlans)(plans, mode, result.route, originLabel, destinationLabel);
    }
    return {
        plans,
        liveAvailable: plans.length > 0,
        errorCategory: plans.length > 0 ? undefined : (lastCategory ?? 'ROUTES_NO_ROUTE'),
    };
};
exports.computeDoorToDoorRoutes = computeDoorToDoorRoutes;
