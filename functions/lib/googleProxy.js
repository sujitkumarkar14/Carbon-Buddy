"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDoorToDoorRoutes = exports.getNearbyTransit = exports.getAirQuality = exports.getRoutes = exports.fetchNearbyPlacesMock = exports.fetchAirQualityMock = exports.fetchRoutesMock = exports.shouldUseMock = void 0;
const aqiLive_1 = require("./aqiLive");
const getDoorToDoorRoutes_1 = require("./doorToDoor/getDoorToDoorRoutes");
const logger_1 = require("./logger");
const placesLive_1 = require("./placesLive");
const routesLive_1 = require("./routesLive");
const shouldUseMock = () => process.env.USE_MOCK_RESPONSES !== 'false';
exports.shouldUseMock = shouldUseMock;
const fetchRoutesMock = (distanceKm) => ({
    routes: [
        { mode: 'metro', estimatedMinutes: Math.round(distanceKm * 3), distanceKm },
        { mode: 'car', estimatedMinutes: Math.round(distanceKm * 2.5), distanceKm },
    ],
    isDemo: true,
});
exports.fetchRoutesMock = fetchRoutesMock;
const fetchAirQualityMock = () => ({
    aqi: 156,
    category: 'Unhealthy for sensitive groups',
    commuteImpact: 'Consider mask for long outdoor waits.',
    outdoorExertionAdvice: 'Short walks ok; avoid exercise cycling.',
    isDemo: true,
});
exports.fetchAirQualityMock = fetchAirQualityMock;
const fetchNearbyPlacesMock = () => ({
    places: ['Metro - 400m (demo)', 'Bus stop - 180m (demo)'],
    isDemo: true,
});
exports.fetchNearbyPlacesMock = fetchNearbyPlacesMock;
const getRoutes = async (origin, destination, distanceKm) => {
    if ((0, exports.shouldUseMock)() || !origin || !destination)
        return (0, exports.fetchRoutesMock)(distanceKm);
    try {
        return await (0, routesLive_1.fetchRoutesLive)(origin, destination);
    }
    catch {
        return (0, exports.fetchRoutesMock)(distanceKm);
    }
};
exports.getRoutes = getRoutes;
const getAirQuality = async (lat, lon) => {
    if ((0, exports.shouldUseMock)())
        return (0, exports.fetchAirQualityMock)();
    try {
        return await (0, aqiLive_1.fetchAirQualityLive)(lat, lon);
    }
    catch {
        return (0, exports.fetchAirQualityMock)();
    }
};
exports.getAirQuality = getAirQuality;
const getNearbyTransit = async (lat, lon) => {
    if ((0, exports.shouldUseMock)())
        return (0, exports.fetchNearbyPlacesMock)();
    try {
        return await (0, placesLive_1.fetchNearbyTransitLive)(lat, lon);
    }
    catch {
        return (0, exports.fetchNearbyPlacesMock)();
    }
};
exports.getNearbyTransit = getNearbyTransit;
const getDoorToDoorRoutes = async (input) => {
    const requestId = `d2d-${Date.now()}`;
    if ((0, exports.shouldUseMock)()) {
        return { plans: [], liveAvailable: false, requestId, errorCategory: 'ROUTES_KEY_MISSING' };
    }
    try {
        const result = await (0, getDoorToDoorRoutes_1.computeDoorToDoorRoutes)(input, requestId);
        return { ...result, requestId };
    }
    catch {
        (0, logger_1.logStructured)({
            level: 'error',
            message: 'getDoorToDoorRoutes failed',
            context: { requestId },
        });
        return {
            plans: [],
            liveAvailable: false,
            requestId,
            error: 'Live Google route unavailable.',
            errorCategory: 'ROUTES_UNKNOWN',
        };
    }
};
exports.getDoorToDoorRoutes = getDoorToDoorRoutes;
