"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchComputeRoute = void 0;
const apiKeys_1 = require("../apiKeys");
const logger_1 = require("../logger");
const constants_1 = require("./constants");
const routeErrors_1 = require("./routeErrors");
const parseComputeRouteResponse_1 = require("./parseComputeRouteResponse");
const normalizeDepartureTime = (dateTime) => {
    if (!dateTime)
        return undefined;
    const when = new Date(dateTime);
    if (Number.isNaN(when.getTime()))
        return undefined;
    const now = Date.now();
    const effective = when.getTime() < now ? new Date(now + 60_000) : when;
    return effective.toISOString();
};
const buildRequestBody = (origin, destination, travelMode, departureTime) => {
    const body = {
        origin,
        destination,
        travelMode,
        languageCode: 'en-US',
    };
    if (travelMode === 'DRIVE' || travelMode === 'TWO_WHEELER') {
        body.routingPreference = 'TRAFFIC_AWARE';
    }
    if (travelMode === 'TRANSIT' || travelMode === 'DRIVE' || travelMode === 'TWO_WHEELER') {
        const normalized = normalizeDepartureTime(departureTime);
        if (normalized)
            body.departureTime = normalized;
    }
    return body;
};
const logRoutesFailure = (requestId, travelMode, status, detail) => {
    (0, logger_1.logStructured)({
        level: 'error',
        message: 'Routes API computeRoutes failed',
        context: { requestId, travelMode, status, detail: detail.slice(0, 200) },
    });
};
const fetchComputeRoute = async (origin, destination, travelMode, departureTime, requestId) => {
    const apiKey = (0, apiKeys_1.getRoutesKey)();
    if (!apiKey)
        return { ok: false, category: 'ROUTES_KEY_MISSING' };
    const response = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': apiKey,
            'X-Goog-FieldMask': constants_1.ROUTES_FIELD_MASK,
        },
        body: JSON.stringify(buildRequestBody(origin, destination, travelMode, departureTime)),
    });
    if (!response.ok) {
        const detail = await response.text().catch(() => '');
        logRoutesFailure(requestId, travelMode, response.status, detail);
        return { ok: false, category: (0, routeErrors_1.mapRoutesFailure)(response.status, travelMode, false) };
    }
    const data = (await response.json());
    const route = (0, parseComputeRouteResponse_1.parseComputeRouteResponse)(data);
    if (!route) {
        return { ok: false, category: (0, routeErrors_1.mapRoutesFailure)(response.status, travelMode, false) };
    }
    return { ok: true, route };
};
exports.fetchComputeRoute = fetchComputeRoute;
