import { parseLifestylePayload } from './validators';
import { shouldUseMock } from './googleProxy';
import { generateWithVertex } from './vertexClient';
import { parseJsonSafely } from './security';
import { heuristicLifestyleParse, sanitizeCityName } from './shared/lifestyleHeuristics';
import { explainWithGemini } from './explainLive';

const DEFAULTS = { city: 'Delhi', commuteDistanceKm: 10 };

export type LifestyleParseResult = {
  city: string;
  commuteDistanceKm?: number;
  parseSource: 'vertex' | 'heuristic';
};

const buildResult = (
  city: string,
  commuteDistanceKm: number | undefined,
  parseSource: 'vertex' | 'heuristic',
): LifestyleParseResult => ({
  city,
  commuteDistanceKm,
  parseSource,
});

const heuristicParse = (text: string): LifestyleParseResult => {
  const parsed = heuristicLifestyleParse(text, DEFAULTS);
  const validated = parseLifestylePayload(parsed);
  if (!validated.success) {
    return buildResult(DEFAULTS.city, DEFAULTS.commuteDistanceKm, 'heuristic');
  }
  return buildResult(validated.data.city, validated.data.commuteDistanceKm, 'heuristic');
};

const normalizeVertexPayload = (
  raw: Record<string, unknown> | null,
  sourceText: string,
): { city: string; commuteDistanceKm?: number } | null => {
  if (!raw) return null;
  const rawCity = typeof raw.city === 'string' ? raw.city : '';
  const city = sanitizeCityName(rawCity, sourceText);
  if (!city) return null;
  const commuteDistanceKm =
    typeof raw.commuteDistanceKm === 'number' ? raw.commuteDistanceKm : undefined;
  const validated = parseLifestylePayload({ city, commuteDistanceKm });
  if (!validated.success) return null;
  return validated.data;
};

const LIFESTYLE_PARSE_PROMPT = (text: string): string =>
  [
    'Extract lifestyle fields from the user text. Return ONLY valid JSON with:',
    '- city: just the city name (e.g. "Bangalore", "Delhi", "Mumbai") — never a full sentence',
    '- commuteDistanceKm: number (optional)',
    'Example input: "I live in Bangalore, commute 18km by car daily, vegetarian"',
    'Example output: {"city":"Bangalore","commuteDistanceKm":18}',
    `User text: ${text.slice(0, 1500)}`,
  ].join('\n');

export const parseLifestyleWithGemini = async (text: string): Promise<LifestyleParseResult> => {
  if (shouldUseMock()) return heuristicParse(text);
  try {
    const rawText = await generateWithVertex(LIFESTYLE_PARSE_PROMPT(text));
    const jsonText = rawText.match(/\{[\s\S]*\}/)?.[0] ?? '{}';
    const normalized = normalizeVertexPayload(
      parseJsonSafely<Record<string, unknown>>(jsonText),
      text,
    );
    if (normalized) {
      return buildResult(normalized.city, normalized.commuteDistanceKm, 'vertex');
    }
  } catch {
    // fall through to heuristics
  }
  return heuristicParse(text);
};

export const explainRecommendation = async (payload: {
  title: string;
  co2SavedGrams: number;
}): Promise<string> => explainWithGemini(payload.title, payload.co2SavedGrams);
