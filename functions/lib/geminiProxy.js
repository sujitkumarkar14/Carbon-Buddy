"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.explainRecommendation = exports.parseLifestyleWithGemini = void 0;
const validators_1 = require("./validators");
const googleProxy_1 = require("./googleProxy");
const vertexClient_1 = require("./vertexClient");
const security_1 = require("./security");
const lifestyleHeuristics_1 = require("./shared/lifestyleHeuristics");
const explainLive_1 = require("./explainLive");
const DEFAULTS = { city: 'Delhi', commuteDistanceKm: 10 };
const buildResult = (city, commuteDistanceKm, parseSource) => ({
    city,
    commuteDistanceKm,
    parseSource,
});
const heuristicParse = (text) => {
    const parsed = (0, lifestyleHeuristics_1.heuristicLifestyleParse)(text, DEFAULTS);
    const validated = (0, validators_1.parseLifestylePayload)(parsed);
    if (!validated.success) {
        return buildResult(DEFAULTS.city, DEFAULTS.commuteDistanceKm, 'heuristic');
    }
    return buildResult(validated.data.city, validated.data.commuteDistanceKm, 'heuristic');
};
const normalizeVertexPayload = (raw, sourceText) => {
    if (!raw)
        return null;
    const rawCity = typeof raw.city === 'string' ? raw.city : '';
    const city = (0, lifestyleHeuristics_1.sanitizeCityName)(rawCity, sourceText);
    if (!city)
        return null;
    const commuteDistanceKm = typeof raw.commuteDistanceKm === 'number' ? raw.commuteDistanceKm : undefined;
    const validated = (0, validators_1.parseLifestylePayload)({ city, commuteDistanceKm });
    if (!validated.success)
        return null;
    return validated.data;
};
const LIFESTYLE_PARSE_PROMPT = (text) => [
    'Extract lifestyle fields from the user text. Return ONLY valid JSON with:',
    '- city: just the city name (e.g. "Bangalore", "Delhi", "Mumbai") — never a full sentence',
    '- commuteDistanceKm: number (optional)',
    'Example input: "I live in Bangalore, commute 18km by car daily, vegetarian"',
    'Example output: {"city":"Bangalore","commuteDistanceKm":18}',
    `User text: ${text.slice(0, 1500)}`,
].join('\n');
const parseLifestyleWithGemini = async (text) => {
    if ((0, googleProxy_1.shouldUseMock)())
        return heuristicParse(text);
    try {
        const rawText = await (0, vertexClient_1.generateWithVertex)(LIFESTYLE_PARSE_PROMPT(text));
        const jsonText = rawText.match(/\{[\s\S]*\}/)?.[0] ?? '{}';
        const normalized = normalizeVertexPayload((0, security_1.parseJsonSafely)(jsonText), text);
        if (normalized) {
            return buildResult(normalized.city, normalized.commuteDistanceKm, 'vertex');
        }
    }
    catch {
        // fall through to heuristics
    }
    return heuristicParse(text);
};
exports.parseLifestyleWithGemini = parseLifestyleWithGemini;
const explainRecommendation = async (payload) => (0, explainLive_1.explainWithGemini)(payload.title, payload.co2SavedGrams);
exports.explainRecommendation = explainRecommendation;
