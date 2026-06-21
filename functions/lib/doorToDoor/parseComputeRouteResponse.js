"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseComputeRouteResponse = void 0;
const parseMinutes = (duration) => {
    if (!duration)
        return 0;
    const seconds = Number.parseInt(duration.replace('s', ''), 10);
    return Math.max(1, Math.round(seconds / 60));
};
const parseComputeRouteResponse = (data) => {
    const route = data.routes?.[0];
    if (!route)
        return null;
    const steps = route.legs?.flatMap((leg) => leg.steps ?? []) ?? [];
    return {
        distanceMeters: route.distanceMeters ?? 0,
        durationMinutes: parseMinutes(route.duration),
        encodedPolyline: route.polyline?.encodedPolyline,
        steps,
    };
};
exports.parseComputeRouteResponse = parseComputeRouteResponse;
