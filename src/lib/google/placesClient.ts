import { callFunction } from '@/lib/firebase/callable';
import { config } from '@/lib/config/config';
import type { PlaceSelection } from '@/types/doorToDoor';

export interface PlaceSuggestion {
  placeId: string;
  label: string;
}

interface AutocompleteCallableResponse {
  suggestions: PlaceSuggestion[];
}

interface ResolvePlaceCallableResponse {
  place: PlaceSelection | null;
}

export const fetchPlaceSuggestions = async (input: string): Promise<PlaceSuggestion[]> => {
  if (!config.isFirebaseConfigured() || config.useMockProviders) return [];
  const response = await callFunction<{ input: string }, AutocompleteCallableResponse>(
    'autocompletePlaces',
    { input },
  );
  return response.suggestions;
};

export const resolvePlaceById = async (
  placeId: string,
  label: string,
): Promise<PlaceSelection | null> => {
  if (!config.isFirebaseConfigured() || config.useMockProviders) return null;
  const response = await callFunction<
    { placeId: string; label: string },
    ResolvePlaceCallableResponse
  >('getPlaceDetails', { placeId, label });
  return response.place;
};

export const resolvePlaceText = async (text: string): Promise<PlaceSelection | null> => {
  if (!config.isFirebaseConfigured() || config.useMockProviders) return null;
  const response = await callFunction<{ text: string }, ResolvePlaceCallableResponse>(
    'resolvePlace',
    { text },
  );
  return response.place;
};

export const ensurePlaceCoordinates = async (place: PlaceSelection): Promise<PlaceSelection> => {
  if (place.lat !== undefined && place.lng !== undefined) return place;
  const geocoded = await resolvePlaceText(place.label);
  return geocoded ?? place;
};
