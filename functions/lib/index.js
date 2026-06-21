"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPlaceDetails = exports.autocompletePlaces = exports.resolvePlace = exports.getDoorToDoorRoutes = exports.getNearbyTransit = exports.communityInsightFn = exports.generateWeeklyNarrativeFn = exports.explainAIFootprintFn = exports.getAirQuality = exports.getRoutes = exports.explainRecommendationFn = exports.parseLifestyle = void 0;
const https_1 = require("firebase-functions/v2/https");
const callableOptions_1 = require("./callableOptions");
const googleProxy_1 = require("./googleProxy");
const validators_1 = require("./doorToDoor/validators");
const geminiTasks_1 = require("./geminiTasks");
const geminiProxy_1 = require("./geminiProxy");
const rateLimit_1 = require("./rateLimit");
const security_1 = require("./security");
const placesResolve_1 = require("./placesResolve");
const validators_2 = require("./validators");
const assertRateLimit = async (uid, action) => {
    const allowed = await (0, rateLimit_1.checkRateLimit)(`${action}-${uid}`);
    if (!allowed) {
        throw new https_1.HttpsError('resource-exhausted', 'Rate limit exceeded. Try again in a minute.');
    }
};
exports.parseLifestyle = (0, https_1.onCall)(callableOptions_1.callableOptions, async (request) => {
    const uid = (0, security_1.requireAuth)(request);
    await assertRateLimit(uid, 'parse');
    const text = (0, security_1.requireString)(request.data?.text, 'text', 2000, { sanitizePrompt: true });
    const parsed = await (0, geminiProxy_1.parseLifestyleWithGemini)(text);
    const validated = (0, validators_2.parseLifestylePayload)(parsed);
    if (!validated.success)
        throw new https_1.HttpsError('invalid-argument', 'Invalid parse result');
    return { ...validated.data, parseSource: parsed.parseSource };
});
exports.explainRecommendationFn = (0, https_1.onCall)(callableOptions_1.callableOptions, async (request) => {
    const uid = (0, security_1.requireAuth)(request);
    await assertRateLimit(uid, 'explain');
    const title = (0, security_1.requireString)(request.data?.title, 'title', 200, { sanitizePrompt: true });
    const co2SavedGrams = (0, security_1.requireBoundedNumber)(request.data?.co2SavedGrams ?? 0, 'co2SavedGrams', 0, 1_000_000);
    try {
        const explanation = await (0, geminiProxy_1.explainRecommendation)({ title, co2SavedGrams });
        return { explanation };
    }
    catch {
        throw new https_1.HttpsError('internal', 'AI explanation unavailable.');
    }
});
exports.getRoutes = (0, https_1.onCall)(callableOptions_1.callableOptions, async (request) => {
    const uid = (0, security_1.requireAuth)(request);
    await assertRateLimit(uid, 'routes');
    const origin = (0, security_1.requireString)(request.data?.origin, 'origin', 200);
    const destination = (0, security_1.requireString)(request.data?.destination, 'destination', 200);
    const distanceKm = (0, security_1.requireBoundedNumber)(request.data?.distanceKm ?? 5, 'distanceKm', 0, 5000);
    return (0, googleProxy_1.getRoutes)(origin, destination, distanceKm);
});
exports.getAirQuality = (0, https_1.onCall)(callableOptions_1.callableOptions, async (request) => {
    const uid = (0, security_1.requireAuth)(request);
    await assertRateLimit(uid, 'aq');
    const lat = (0, security_1.requireBoundedNumber)(request.data?.lat ?? 28.6139, 'lat', -90, 90);
    const lon = (0, security_1.requireBoundedNumber)(request.data?.lon ?? 77.209, 'lon', -180, 180);
    return (0, googleProxy_1.getAirQuality)(lat, lon);
});
exports.explainAIFootprintFn = (0, https_1.onCall)(callableOptions_1.callableOptions, async (request) => {
    const uid = (0, security_1.requireAuth)(request);
    await assertRateLimit(uid, 'ai-footprint');
    const primaryUse = (0, security_1.requireString)(request.data?.primaryUse ?? 'coding', 'primaryUse', 40, {
        sanitizePrompt: true,
    });
    const avgAnswerLength = (0, security_1.requireString)(request.data?.avgAnswerLength ?? 'medium', 'avgAnswerLength', 20);
    try {
        const insight = await (0, geminiTasks_1.explainAIFootprintWithGemini)({
            chatsCount: (0, security_1.requireBoundedNumber)(request.data?.chatsCount ?? 0, 'chatsCount', 0, 500),
            avgQuestionWords: (0, security_1.requireBoundedNumber)(request.data?.avgQuestionWords ?? 0, 'avgQuestionWords', 0, 5000),
            avgAnswerLength,
            primaryUse,
            co2GramsMin: (0, security_1.requireBoundedNumber)(request.data?.co2GramsMin ?? 0, 'co2GramsMin', 0, 1_000_000),
            co2GramsMax: (0, security_1.requireBoundedNumber)(request.data?.co2GramsMax ?? 0, 'co2GramsMax', 0, 1_000_000),
            electricityWhMin: (0, security_1.requireBoundedNumber)(request.data?.electricityWhMin ?? 0, 'electricityWhMin', 0, 100_000),
            electricityWhMax: (0, security_1.requireBoundedNumber)(request.data?.electricityWhMax ?? 0, 'electricityWhMax', 0, 100_000),
        });
        return { insight };
    }
    catch {
        throw new https_1.HttpsError('internal', 'AI footprint coaching unavailable.');
    }
});
exports.generateWeeklyNarrativeFn = (0, https_1.onCall)(callableOptions_1.callableOptions, async (request) => {
    const uid = (0, security_1.requireAuth)(request);
    await assertRateLimit(uid, 'weekly');
    const acceptedTitles = (0, security_1.requireStringArray)(request.data?.acceptedTitles, 'acceptedTitles', 10, 120);
    try {
        const narrative = await (0, geminiTasks_1.weeklyNarrativeWithGemini)({
            totalCo2AvoidedGrams: (0, security_1.requireBoundedNumber)(request.data?.totalCo2AvoidedGrams ?? 0, 'totalCo2AvoidedGrams', 0, 10_000_000),
            moneySavedInr: (0, security_1.requireBoundedNumber)(request.data?.moneySavedInr ?? 0, 'moneySavedInr', 0, 10_000_000),
            extraTimeSpentMinutes: (0, security_1.requireBoundedNumber)(request.data?.extraTimeSpentMinutes ?? 0, 'extraTimeSpentMinutes', 0, 100_000),
            acceptedTitles,
        });
        return narrative;
    }
    catch {
        throw new https_1.HttpsError('internal', 'Weekly narrative unavailable.');
    }
});
exports.communityInsightFn = (0, https_1.onCall)(callableOptions_1.callableOptions, async (request) => {
    const uid = (0, security_1.requireAuth)(request);
    await assertRateLimit(uid, 'community');
    const city = (0, security_1.requireString)(request.data?.city ?? 'your city', 'city', 80, {
        sanitizePrompt: true,
    });
    const aqiCategory = (0, security_1.requireString)(request.data?.aqiCategory ?? '', 'aqiCategory', 80);
    try {
        const insight = await (0, geminiTasks_1.communityInsightWithGemini)({
            city,
            aqi: (0, security_1.requireBoundedNumber)(request.data?.aqi ?? 0, 'aqi', 0, 500),
            aqiCategory,
            people: (0, security_1.requireBoundedNumber)(request.data?.people ?? 500, 'people', 1, 1_000_000),
            rideKm: (0, security_1.requireBoundedNumber)(request.data?.rideKm ?? 5, 'rideKm', 0, 500),
            co2AvoidedKg: (0, security_1.requireBoundedNumber)(request.data?.co2AvoidedKg ?? 0, 'co2AvoidedKg', 0, 1_000_000),
            fuelAvoidedLiters: (0, security_1.requireBoundedNumber)(request.data?.fuelAvoidedLiters ?? 0, 'fuelAvoidedLiters', 0, 1_000_000),
        });
        return { insight };
    }
    catch {
        throw new https_1.HttpsError('internal', 'Community insight unavailable.');
    }
});
exports.getNearbyTransit = (0, https_1.onCall)(callableOptions_1.callableOptions, async (request) => {
    const uid = (0, security_1.requireAuth)(request);
    await assertRateLimit(uid, 'places');
    const lat = (0, security_1.requireBoundedNumber)(request.data?.lat ?? 28.6139, 'lat', -90, 90);
    const lon = (0, security_1.requireBoundedNumber)(request.data?.lon ?? 77.209, 'lon', -180, 180);
    return (0, googleProxy_1.getNearbyTransit)(lat, lon);
});
exports.getDoorToDoorRoutes = (0, https_1.onCall)(callableOptions_1.callableOptions, async (request) => {
    const uid = (0, security_1.requireAuth)(request);
    await assertRateLimit(uid, 'd2d-routes');
    const parsed = (0, validators_1.parseDoorToDoorRequest)(request.data);
    if (!parsed.success) {
        throw new https_1.HttpsError('invalid-argument', 'Invalid door-to-door route request.');
    }
    const { originLabel, destinationLabel } = parsed.data;
    if (originLabel.toLowerCase() === destinationLabel.toLowerCase()) {
        throw new https_1.HttpsError('invalid-argument', 'Origin and destination must differ.');
    }
    return (0, googleProxy_1.getDoorToDoorRoutes)(parsed.data);
});
exports.resolvePlace = (0, https_1.onCall)(callableOptions_1.callableOptions, async (request) => {
    const uid = (0, security_1.requireAuth)(request);
    await assertRateLimit(uid, 'resolve-place');
    const text = (0, security_1.requireString)(request.data?.text, 'text', 200);
    const place = await (0, placesResolve_1.resolvePlaceText)(text);
    return { place };
});
exports.autocompletePlaces = (0, https_1.onCall)(callableOptions_1.callableOptions, async (request) => {
    const uid = (0, security_1.requireAuth)(request);
    await assertRateLimit(uid, 'autocomplete-places');
    const input = (0, security_1.requireString)(request.data?.input, 'input', 200);
    const suggestions = await (0, placesResolve_1.autocompletePlaceText)(input);
    return { suggestions };
});
exports.getPlaceDetails = (0, https_1.onCall)(callableOptions_1.callableOptions, async (request) => {
    const uid = (0, security_1.requireAuth)(request);
    await assertRateLimit(uid, 'place-details');
    const placeId = (0, security_1.requireString)(request.data?.placeId, 'placeId', 200);
    const label = (0, security_1.requireString)(request.data?.label ?? '', 'label', 200);
    const place = await (0, placesResolve_1.resolvePlaceById)(placeId, label);
    return { place };
});
