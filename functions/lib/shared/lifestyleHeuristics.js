"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.heuristicLifestyleParse = exports.sanitizeCityName = exports.looksLikeSentenceCity = exports.extractCommuteKmFromLifestyleText = exports.extractCityFromLifestyleText = void 0;
/**
 * Offline NL parsing for lifestyle text. Vertex AI is preferred when available;
 * these regex heuristics recover city/commute when the model is down or returns
 * sentence-shaped garbage (e.g. raw user text used as a city name).
 */
const SENTENCE_MARKERS = /\b(commute|daily|vegetarian|non[- ]?vegetarian|drive|driving|car|metro|bus|cycle|walk|km|kilometer|chats?|coding|learning|ai|use|about|times?)\b/i;
const CITY_PATTERNS = [
    /(?:live|living|based|located|stay)\s+in\s+([A-Za-z][A-Za-z\s.-]{0,38})/i,
    /(?:from|near)\s+([A-Za-z][A-Za-z\s.-]{0,38})/i,
    /\bin\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/,
];
const trimCityCandidate = (raw) => {
    let city = raw.trim().replace(/[.,;:!?]+$/, '');
    city = city.split(/[,.]|(?:\s+and\s+)|(?:\s+commute\b)|(?:\s+daily\b)/i)[0]?.trim() ?? city;
    city = city.replace(/\s+/g, ' ');
    if (city.length > 40)
        city = city.slice(0, 40).trim();
    return city;
};
const extractCityFromLifestyleText = (text) => {
    for (const pattern of CITY_PATTERNS) {
        const match = text.match(pattern);
        if (!match?.[1])
            continue;
        const city = trimCityCandidate(match[1]);
        if (city.length >= 2 && !SENTENCE_MARKERS.test(city))
            return city;
    }
    return null;
};
exports.extractCityFromLifestyleText = extractCityFromLifestyleText;
const extractCommuteKmFromLifestyleText = (text) => {
    const match = text.match(/(\d{1,3})\s*(?:km|kilometers?)\b/i);
    if (!match?.[1])
        return null;
    const km = Number(match[1]);
    return km >= 0 && km <= 200 ? km : null;
};
exports.extractCommuteKmFromLifestyleText = extractCommuteKmFromLifestyleText;
const looksLikeSentenceCity = (city) => city.split(/\s+/).length > 3 || SENTENCE_MARKERS.test(city);
exports.looksLikeSentenceCity = looksLikeSentenceCity;
const sanitizeCityName = (raw, sourceText = '') => {
    const trimmed = raw.trim();
    if (!trimmed)
        return null;
    if ((0, exports.looksLikeSentenceCity)(trimmed)) {
        const extracted = (0, exports.extractCityFromLifestyleText)(trimmed) ?? (0, exports.extractCityFromLifestyleText)(sourceText);
        return extracted;
    }
    const city = trimCityCandidate(trimmed.split(',')[0] ?? trimmed);
    if (city.length < 2 || (0, exports.looksLikeSentenceCity)(city)) {
        return (0, exports.extractCityFromLifestyleText)(sourceText);
    }
    return city;
};
exports.sanitizeCityName = sanitizeCityName;
const heuristicLifestyleParse = (text, defaults) => {
    const city = (0, exports.extractCityFromLifestyleText)(text) ?? defaults.city;
    const commuteDistanceKm = (0, exports.extractCommuteKmFromLifestyleText)(text) ?? defaults.commuteDistanceKm;
    return { city, commuteDistanceKm };
};
exports.heuristicLifestyleParse = heuristicLifestyleParse;
