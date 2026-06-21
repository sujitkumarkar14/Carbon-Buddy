"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.communityInsightWithGemini = exports.weeklyNarrativeWithGemini = exports.explainAIFootprintWithGemini = exports.explainActionWithGemini = void 0;
const googleProxy_1 = require("./googleProxy");
const vertexClient_1 = require("./vertexClient");
const security_1 = require("./security");
const explainActionWithGemini = async (title, co2SavedGrams) => {
    if ((0, googleProxy_1.shouldUseMock)()) {
        throw new Error('Vertex AI is disabled (USE_MOCK_RESPONSES=true)');
    }
    const prompt = `Explain in 2 sentences why "${title}" saves ~${co2SavedGrams}g CO2e. ` +
        'Use deterministic facts only. Do not invent new numbers.';
    return (0, vertexClient_1.generateWithVertex)(prompt);
};
exports.explainActionWithGemini = explainActionWithGemini;
const explainAIFootprintWithGemini = async (payload) => {
    if ((0, googleProxy_1.shouldUseMock)()) {
        throw new Error('Vertex AI is disabled (USE_MOCK_RESPONSES=true)');
    }
    const prompt = 'You are a carbon coach. In 3 short sentences, comment on this daily AI usage footprint. ' +
        'Do not invent new numbers; only reference the values provided. ' +
        `Chats: ${payload.chatsCount}, words per question: ${payload.avgQuestionWords}, ` +
        `answer length: ${payload.avgAnswerLength}, primary use: ${payload.primaryUse}. ` +
        `Electricity ${payload.electricityWhMin}-${payload.electricityWhMax} Wh, ` +
        `CO2e ${payload.co2GramsMin}-${payload.co2GramsMax} g (India grid). ` +
        'Compare briefly to commute/AC when relevant.';
    return (0, vertexClient_1.generateWithVertex)(prompt);
};
exports.explainAIFootprintWithGemini = explainAIFootprintWithGemini;
const weeklyNarrativeWithGemini = async (payload) => {
    if ((0, googleProxy_1.shouldUseMock)()) {
        throw new Error('Vertex AI is disabled (USE_MOCK_RESPONSES=true)');
    }
    const prompt = 'Return ONLY JSON with keys bestDecisions (string array, max 3) and nextOpportunity (string). ' +
        'Summarize accepted climate actions for a weekly report. Do not invent CO2 numbers. ' +
        `CO2 avoided grams: ${payload.totalCo2AvoidedGrams}, money saved INR: ${payload.moneySavedInr}, ` +
        `extra time minutes: ${payload.extraTimeSpentMinutes}, accepted: ${payload.acceptedTitles.join(', ') || 'none yet'}.`;
    const raw = await (0, vertexClient_1.generateWithVertex)(prompt);
    const jsonText = raw.match(/\{[\s\S]*\}/)?.[0] ?? '{}';
    const parsed = (0, security_1.parseJsonSafely)(jsonText);
    if (!parsed) {
        return {
            bestDecisions: [],
            nextOpportunity: 'Pick one commute swap this week.',
        };
    }
    return {
        bestDecisions: Array.isArray(parsed.bestDecisions) ? parsed.bestDecisions.slice(0, 3) : [],
        nextOpportunity: typeof parsed.nextOpportunity === 'string'
            ? parsed.nextOpportunity.slice(0, 500)
            : 'Pick one commute swap this week.',
    };
};
exports.weeklyNarrativeWithGemini = weeklyNarrativeWithGemini;
const communityInsightWithGemini = async (payload) => {
    if ((0, googleProxy_1.shouldUseMock)()) {
        throw new Error('Vertex AI is disabled (USE_MOCK_RESPONSES=true)');
    }
    const prompt = 'In 2 sentences, explain what a community shift from solo petrol rides to public transit could mean ' +
        `near ${payload.city} with current AQI ${payload.aqi} (${payload.aqiCategory}). ` +
        `Scenario: ${payload.people} people skip one ${payload.rideKm} km petrol ride today. ` +
        `Deterministic estimates: ~${payload.co2AvoidedKg} kg CO2e and ~${payload.fuelAvoidedLiters} L fuel avoided. ` +
        'Mention that AQI change is not guaranteed.';
    return (0, vertexClient_1.generateWithVertex)(prompt);
};
exports.communityInsightWithGemini = communityInsightWithGemini;
