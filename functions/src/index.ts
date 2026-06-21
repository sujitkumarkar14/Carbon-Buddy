import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { callableOptions } from './callableOptions';
import {
  getAirQuality as fetchAqi,
  getDoorToDoorRoutes as fetchDoorToDoorRoutes,
  getNearbyTransit as fetchTransit,
  getRoutes as fetchRoutes,
} from './googleProxy';
import { parseDoorToDoorRequest } from './doorToDoor/validators';
import {
  communityInsightWithGemini,
  explainAIFootprintWithGemini,
  weeklyNarrativeWithGemini,
} from './geminiTasks';
import { explainRecommendation, parseLifestyleWithGemini } from './geminiProxy';
import { checkRateLimit } from './rateLimit';
import { requireAuth, requireBoundedNumber, requireString, requireStringArray } from './security';
import { resolvePlaceText, autocompletePlaceText, resolvePlaceById } from './placesResolve';
import { parseLifestylePayload } from './validators';

const assertRateLimit = async (uid: string, action: string): Promise<void> => {
  const allowed = await checkRateLimit(`${action}-${uid}`);
  if (!allowed) {
    throw new HttpsError('resource-exhausted', 'Rate limit exceeded. Try again in a minute.');
  }
};

export const parseLifestyle = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  await assertRateLimit(uid, 'parse');
  const text = requireString(request.data?.text, 'text', 2000, { sanitizePrompt: true });
  const parsed = await parseLifestyleWithGemini(text);
  const validated = parseLifestylePayload(parsed);
  if (!validated.success) throw new HttpsError('invalid-argument', 'Invalid parse result');
  return { ...validated.data, parseSource: parsed.parseSource };
});

export const explainRecommendationFn = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  await assertRateLimit(uid, 'explain');
  const title = requireString(request.data?.title, 'title', 200, { sanitizePrompt: true });
  const co2SavedGrams = requireBoundedNumber(
    request.data?.co2SavedGrams ?? 0,
    'co2SavedGrams',
    0,
    1_000_000,
  );
  try {
    const explanation = await explainRecommendation({ title, co2SavedGrams });
    return { explanation };
  } catch {
    throw new HttpsError('internal', 'AI explanation unavailable.');
  }
});

export const getRoutes = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  await assertRateLimit(uid, 'routes');
  const origin = requireString(request.data?.origin, 'origin', 200);
  const destination = requireString(request.data?.destination, 'destination', 200);
  const distanceKm = requireBoundedNumber(request.data?.distanceKm ?? 5, 'distanceKm', 0, 5000);
  return fetchRoutes(origin, destination, distanceKm);
});

export const getAirQuality = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  await assertRateLimit(uid, 'aq');
  const lat = requireBoundedNumber(request.data?.lat ?? 28.6139, 'lat', -90, 90);
  const lon = requireBoundedNumber(request.data?.lon ?? 77.209, 'lon', -180, 180);
  return fetchAqi(lat, lon);
});

export const explainAIFootprintFn = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  await assertRateLimit(uid, 'ai-footprint');
  const primaryUse = requireString(request.data?.primaryUse ?? 'coding', 'primaryUse', 40, {
    sanitizePrompt: true,
  });
  const avgAnswerLength = requireString(
    request.data?.avgAnswerLength ?? 'medium',
    'avgAnswerLength',
    20,
  );
  try {
    const insight = await explainAIFootprintWithGemini({
      chatsCount: requireBoundedNumber(request.data?.chatsCount ?? 0, 'chatsCount', 0, 500),
      avgQuestionWords: requireBoundedNumber(
        request.data?.avgQuestionWords ?? 0,
        'avgQuestionWords',
        0,
        5000,
      ),
      avgAnswerLength,
      primaryUse,
      co2GramsMin: requireBoundedNumber(
        request.data?.co2GramsMin ?? 0,
        'co2GramsMin',
        0,
        1_000_000,
      ),
      co2GramsMax: requireBoundedNumber(
        request.data?.co2GramsMax ?? 0,
        'co2GramsMax',
        0,
        1_000_000,
      ),
      electricityWhMin: requireBoundedNumber(
        request.data?.electricityWhMin ?? 0,
        'electricityWhMin',
        0,
        100_000,
      ),
      electricityWhMax: requireBoundedNumber(
        request.data?.electricityWhMax ?? 0,
        'electricityWhMax',
        0,
        100_000,
      ),
    });
    return { insight };
  } catch {
    throw new HttpsError('internal', 'AI footprint coaching unavailable.');
  }
});

export const generateWeeklyNarrativeFn = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  await assertRateLimit(uid, 'weekly');
  const acceptedTitles = requireStringArray(
    request.data?.acceptedTitles,
    'acceptedTitles',
    10,
    120,
  );
  try {
    const narrative = await weeklyNarrativeWithGemini({
      totalCo2AvoidedGrams: requireBoundedNumber(
        request.data?.totalCo2AvoidedGrams ?? 0,
        'totalCo2AvoidedGrams',
        0,
        10_000_000,
      ),
      moneySavedInr: requireBoundedNumber(
        request.data?.moneySavedInr ?? 0,
        'moneySavedInr',
        0,
        10_000_000,
      ),
      extraTimeSpentMinutes: requireBoundedNumber(
        request.data?.extraTimeSpentMinutes ?? 0,
        'extraTimeSpentMinutes',
        0,
        100_000,
      ),
      acceptedTitles,
    });
    return narrative;
  } catch {
    throw new HttpsError('internal', 'Weekly narrative unavailable.');
  }
});

export const communityInsightFn = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  await assertRateLimit(uid, 'community');
  const city = requireString(request.data?.city ?? 'your city', 'city', 80, {
    sanitizePrompt: true,
  });
  const aqiCategory = requireString(request.data?.aqiCategory ?? '', 'aqiCategory', 80);
  try {
    const insight = await communityInsightWithGemini({
      city,
      aqi: requireBoundedNumber(request.data?.aqi ?? 0, 'aqi', 0, 500),
      aqiCategory,
      people: requireBoundedNumber(request.data?.people ?? 500, 'people', 1, 1_000_000),
      rideKm: requireBoundedNumber(request.data?.rideKm ?? 5, 'rideKm', 0, 500),
      co2AvoidedKg: requireBoundedNumber(
        request.data?.co2AvoidedKg ?? 0,
        'co2AvoidedKg',
        0,
        1_000_000,
      ),
      fuelAvoidedLiters: requireBoundedNumber(
        request.data?.fuelAvoidedLiters ?? 0,
        'fuelAvoidedLiters',
        0,
        1_000_000,
      ),
    });
    return { insight };
  } catch {
    throw new HttpsError('internal', 'Community insight unavailable.');
  }
});

export const getNearbyTransit = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  await assertRateLimit(uid, 'places');
  const lat = requireBoundedNumber(request.data?.lat ?? 28.6139, 'lat', -90, 90);
  const lon = requireBoundedNumber(request.data?.lon ?? 77.209, 'lon', -180, 180);
  return fetchTransit(lat, lon);
});

export const getDoorToDoorRoutes = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  await assertRateLimit(uid, 'd2d-routes');
  const parsed = parseDoorToDoorRequest(request.data);
  if (!parsed.success) {
    throw new HttpsError('invalid-argument', 'Invalid door-to-door route request.');
  }
  const { originLabel, destinationLabel } = parsed.data;
  if (originLabel.toLowerCase() === destinationLabel.toLowerCase()) {
    throw new HttpsError('invalid-argument', 'Origin and destination must differ.');
  }
  return fetchDoorToDoorRoutes(parsed.data);
});

export const resolvePlace = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  await assertRateLimit(uid, 'resolve-place');
  const text = requireString(request.data?.text, 'text', 200);
  const place = await resolvePlaceText(text);
  return { place };
});

export const autocompletePlaces = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  await assertRateLimit(uid, 'autocomplete-places');
  const input = requireString(request.data?.input, 'input', 200);
  const suggestions = await autocompletePlaceText(input);
  return { suggestions };
});

export const getPlaceDetails = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  await assertRateLimit(uid, 'place-details');
  const placeId = requireString(request.data?.placeId, 'placeId', 200);
  const label = requireString(request.data?.label ?? '', 'label', 200);
  const place = await resolvePlaceById(placeId, label);
  return { place };
});
