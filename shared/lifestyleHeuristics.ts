/**
 * Offline NL parsing for lifestyle text. Vertex AI is preferred when available;
 * these regex heuristics recover city/commute when the model is down or returns
 * sentence-shaped garbage (e.g. raw user text used as a city name).
 */
const SENTENCE_MARKERS =
  /\b(commute|daily|vegetarian|non[- ]?vegetarian|drive|driving|car|metro|bus|cycle|walk|km|kilometer|chats?|coding|learning|ai|use|about|times?)\b/i;

const CITY_PATTERNS: RegExp[] = [
  /(?:live|living|based|located|stay)\s+in\s+([A-Za-z][A-Za-z\s.-]{0,38})/i,
  /(?:from|near)\s+([A-Za-z][A-Za-z\s.-]{0,38})/i,
  /\bin\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/,
];

const trimCityCandidate = (raw: string): string => {
  let city = raw.trim().replace(/[.,;:!?]+$/, '');
  city = city.split(/[,.]|(?:\s+and\s+)|(?:\s+commute\b)|(?:\s+daily\b)/i)[0]?.trim() ?? city;
  city = city.replace(/\s+/g, ' ');
  if (city.length > 40) city = city.slice(0, 40).trim();
  return city;
};

export const extractCityFromLifestyleText = (text: string): string | null => {
  for (const pattern of CITY_PATTERNS) {
    const match = text.match(pattern);
    if (!match?.[1]) continue;
    const city = trimCityCandidate(match[1]);
    if (city.length >= 2 && !SENTENCE_MARKERS.test(city)) return city;
  }
  return null;
};

export const extractCommuteKmFromLifestyleText = (text: string): number | null => {
  const match = text.match(/(\d{1,3})\s*(?:km|kilometers?)\b/i);
  if (!match?.[1]) return null;
  const km = Number(match[1]);
  return km >= 0 && km <= 200 ? km : null;
};

export const looksLikeSentenceCity = (city: string): boolean =>
  city.split(/\s+/).length > 3 || SENTENCE_MARKERS.test(city);

export const sanitizeCityName = (raw: string, sourceText = ''): string | null => {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (looksLikeSentenceCity(trimmed)) {
    const extracted = extractCityFromLifestyleText(trimmed) ?? extractCityFromLifestyleText(sourceText);
    return extracted;
  }

  const city = trimCityCandidate(trimmed.split(',')[0] ?? trimmed);
  if (city.length < 2 || looksLikeSentenceCity(city)) {
    return extractCityFromLifestyleText(sourceText);
  }
  return city;
};

export const heuristicLifestyleParse = (
  text: string,
  defaults: { city: string; commuteDistanceKm: number },
): { city: string; commuteDistanceKm: number } => {
  const city = extractCityFromLifestyleText(text) ?? defaults.city;
  const commuteDistanceKm = extractCommuteKmFromLifestyleText(text) ?? defaults.commuteDistanceKm;
  return { city, commuteDistanceKm };
};
