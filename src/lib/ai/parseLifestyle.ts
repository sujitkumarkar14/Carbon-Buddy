import { applyCityCoordinates } from '@shared/cityCoordinates';
import { config } from '@/lib/config/config';
import { callFunction } from '@/lib/firebase/callable';
import { heuristicLifestyleParse } from '@shared/lifestyleHeuristics';
import { mapUserFacingError } from '@/lib/firebase/callableErrors';
import { parseLifestyleJson } from '@/lib/validation/validators';
import { defaultProfile } from '@/stores/carbonStore';
import type { CarbonProfile } from '@/types';

interface LifestyleResponse {
  city: string;
  commuteDistanceKm?: number;
  parseSource?: 'vertex' | 'heuristic';
}

export type ParseLifestyleResult =
  | { ok: true; profile: CarbonProfile; parseSource: 'vertex' | 'heuristic' }
  | { ok: false; error: string; profile: CarbonProfile };

const mergeProfile = (base: CarbonProfile, parsed: LifestyleResponse): CarbonProfile => {
  const validated = parseLifestyleJson({ ...base, ...parsed });
  if (validated.success) {
    return applyCityCoordinates({
      ...base,
      ...validated.data,
      city: validated.data.city ?? parsed.city,
    });
  }
  return applyCityCoordinates({
    ...base,
    city: parsed.city || base.city,
    commuteDistanceKm: parsed.commuteDistanceKm ?? base.commuteDistanceKm,
  });
};

const offlineHeuristicProfile = (text: string): CarbonProfile => {
  const base = defaultProfile();
  const hints = heuristicLifestyleParse(text, {
    city: base.city,
    commuteDistanceKm: base.commuteDistanceKm,
  });
  return mergeProfile(base, hints);
};

export const parseLifestyleRemote = async (text: string): Promise<ParseLifestyleResult> => {
  const base = defaultProfile();
  if (!config.isFirebaseConfigured() || config.useMockProviders) {
    return {
      ok: false,
      error: 'Live parsing requires Firebase. Use the structured form or enable Firebase.',
      profile: offlineHeuristicProfile(text),
    };
  }
  try {
    const parsed = await callFunction<{ text: string }, LifestyleResponse>('parseLifestyle', {
      text,
    });
    const parseSource = parsed.parseSource ?? 'vertex';
    return {
      ok: true,
      profile: mergeProfile(base, parsed),
      parseSource,
    };
  } catch (error) {
    const profile = offlineHeuristicProfile(text);
    const gotCity =
      profile.city !== base.city || profile.commuteDistanceKm !== base.commuteDistanceKm;
    return {
      ok: false,
      error: mapUserFacingError(
        error,
        gotCity
          ? "Couldn't reach the server. We guessed from your text — check your city on the dashboard."
          : 'Couldn\'t make sense of that. Use the form, or mention your city (e.g. "I live in Bangalore").',
      ),
      profile,
    };
  }
};
