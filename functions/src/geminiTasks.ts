import { shouldUseMock } from './googleProxy';
import { generateWithVertex } from './vertexClient';
import { parseJsonSafely } from './security';

export const explainActionWithGemini = async (
  title: string,
  co2SavedGrams: number,
): Promise<string> => {
  if (shouldUseMock()) {
    throw new Error('Vertex AI is disabled (USE_MOCK_RESPONSES=true)');
  }
  const prompt =
    `Explain in 2 sentences why "${title}" saves ~${co2SavedGrams}g CO2e. ` +
    'Use deterministic facts only. Do not invent new numbers.';
  return generateWithVertex(prompt);
};

export const explainAIFootprintWithGemini = async (payload: {
  chatsCount: number;
  avgQuestionWords: number;
  avgAnswerLength: string;
  primaryUse: string;
  co2GramsMin: number;
  co2GramsMax: number;
  electricityWhMin: number;
  electricityWhMax: number;
}): Promise<string> => {
  if (shouldUseMock()) {
    throw new Error('Vertex AI is disabled (USE_MOCK_RESPONSES=true)');
  }
  const prompt =
    'You are a carbon coach. In 3 short sentences, comment on this daily AI usage footprint. ' +
    'Do not invent new numbers; only reference the values provided. ' +
    `Chats: ${payload.chatsCount}, words per question: ${payload.avgQuestionWords}, ` +
    `answer length: ${payload.avgAnswerLength}, primary use: ${payload.primaryUse}. ` +
    `Electricity ${payload.electricityWhMin}-${payload.electricityWhMax} Wh, ` +
    `CO2e ${payload.co2GramsMin}-${payload.co2GramsMax} g (India grid). ` +
    'Compare briefly to commute/AC when relevant.';
  return generateWithVertex(prompt);
};

export const weeklyNarrativeWithGemini = async (payload: {
  totalCo2AvoidedGrams: number;
  moneySavedInr: number;
  extraTimeSpentMinutes: number;
  acceptedTitles: string[];
}): Promise<{ bestDecisions: string[]; nextOpportunity: string }> => {
  if (shouldUseMock()) {
    throw new Error('Vertex AI is disabled (USE_MOCK_RESPONSES=true)');
  }
  const prompt =
    'Return ONLY JSON with keys bestDecisions (string array, max 3) and nextOpportunity (string). ' +
    'Summarize accepted climate actions for a weekly report. Do not invent CO2 numbers. ' +
    `CO2 avoided grams: ${payload.totalCo2AvoidedGrams}, money saved INR: ${payload.moneySavedInr}, ` +
    `extra time minutes: ${payload.extraTimeSpentMinutes}, accepted: ${payload.acceptedTitles.join(', ') || 'none yet'}.`;
  const raw = await generateWithVertex(prompt);
  const jsonText = raw.match(/\{[\s\S]*\}/)?.[0] ?? '{}';
  const parsed = parseJsonSafely<{ bestDecisions?: string[]; nextOpportunity?: string }>(jsonText);
  if (!parsed) {
    return {
      bestDecisions: [],
      nextOpportunity: 'Pick one commute swap this week.',
    };
  }
  return {
    bestDecisions: Array.isArray(parsed.bestDecisions) ? parsed.bestDecisions.slice(0, 3) : [],
    nextOpportunity:
      typeof parsed.nextOpportunity === 'string'
        ? parsed.nextOpportunity.slice(0, 500)
        : 'Pick one commute swap this week.',
  };
};

export const communityInsightWithGemini = async (payload: {
  city: string;
  aqi: number;
  aqiCategory: string;
  people: number;
  rideKm: number;
  co2AvoidedKg: number;
  fuelAvoidedLiters: number;
}): Promise<string> => {
  if (shouldUseMock()) {
    throw new Error('Vertex AI is disabled (USE_MOCK_RESPONSES=true)');
  }
  const prompt =
    'In 2 sentences, explain what a community shift from solo petrol rides to public transit could mean ' +
    `near ${payload.city} with current AQI ${payload.aqi} (${payload.aqiCategory}). ` +
    `Scenario: ${payload.people} people skip one ${payload.rideKm} km petrol ride today. ` +
    `Deterministic estimates: ~${payload.co2AvoidedKg} kg CO2e and ~${payload.fuelAvoidedLiters} L fuel avoided. ` +
    'Mention that AQI change is not guaranteed.';
  return generateWithVertex(prompt);
};
