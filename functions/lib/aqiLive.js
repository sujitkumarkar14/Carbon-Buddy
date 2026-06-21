"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchAirQualityLive = void 0;
const apiKeys_1 = require("./apiKeys");
const exertionAdvice = (aqi) => {
    if (aqi >= 200)
        return 'Avoid outdoor exertion.';
    if (aqi >= 100)
        return 'Short walks ok; avoid exercise cycling.';
    return 'Good air quality for walking and cycling.';
};
const fetchAirQualityLive = async (lat, lon) => {
    const key = (0, apiKeys_1.getAqiKey)();
    const url = `https://airquality.googleapis.com/v1/currentConditions:lookup?key=${key}`;
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: { latitude: lat, longitude: lon } }),
    });
    if (!response.ok)
        throw new Error(`Air Quality API error: ${response.status}`);
    const data = (await response.json());
    const index = data.indexes?.[0];
    const aqi = index?.aqi ?? 0;
    const category = index?.displayName ?? 'Unknown';
    return {
        aqi,
        category,
        commuteImpact: aqi >= 150 ? 'Consider mask for long outdoor waits.' : 'Air quality acceptable for commute.',
        outdoorExertionAdvice: exertionAdvice(aqi),
        isDemo: false,
    };
};
exports.fetchAirQualityLive = fetchAirQualityLive;
