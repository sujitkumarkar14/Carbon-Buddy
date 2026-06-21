"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchRoutesLive = void 0;
const apiKeys_1 = require("./apiKeys");
const MODES = ['DRIVE', 'WALK', 'BICYCLE', 'TRANSIT'];
const MODE_MAP = {
    DRIVE: 'car',
    WALK: 'walk',
    BICYCLE: 'cycle',
    TRANSIT: 'metro',
};
const parseMinutes = (duration) => {
    if (!duration)
        return 0;
    const seconds = Number.parseInt(duration.replace('s', ''), 10);
    return Math.round(seconds / 60);
};
const fetchOneMode = async (origin, destination, travelMode, apiKey) => {
    const response = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': apiKey,
            'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters',
        },
        body: JSON.stringify({
            origin: { address: origin },
            destination: { address: destination },
            travelMode,
            languageCode: 'en-US',
        }),
    });
    if (!response.ok)
        return null;
    const data = (await response.json());
    const route = data.routes?.[0];
    if (!route)
        return null;
    return {
        mode: MODE_MAP[travelMode] ?? travelMode.toLowerCase(),
        estimatedMinutes: parseMinutes(route.duration),
        distanceKm: Math.round((route.distanceMeters ?? 0) / 100) / 10,
    };
};
const fetchRoutesLive = async (origin, destination) => {
    const apiKey = (0, apiKeys_1.getRoutesKey)();
    const results = await Promise.all(MODES.map((mode) => fetchOneMode(origin, destination, mode, apiKey)));
    const routes = results.filter((route) => route !== null);
    return { routes, isDemo: false };
};
exports.fetchRoutesLive = fetchRoutesLive;
