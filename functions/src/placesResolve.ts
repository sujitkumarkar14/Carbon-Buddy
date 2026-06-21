import { getPlacesKey } from './apiKeys';

interface SearchTextResponse {
  places?: Array<{
    id?: string;
    displayName?: { text?: string };
    formattedAddress?: string;
    location?: { latitude?: number; longitude?: number };
  }>;
}

interface AutocompleteResponse {
  suggestions?: Array<{
    placePrediction?: {
      placeId?: string;
      text?: { text?: string };
      structuredFormat?: {
        mainText?: { text?: string };
        secondaryText?: { text?: string };
      };
    };
  }>;
}

export interface ResolvedPlace {
  label: string;
  lat: number;
  lng: number;
  placeId?: string;
}

export interface PlaceSuggestion {
  placeId: string;
  label: string;
}

export const resolvePlaceText = async (text: string): Promise<ResolvedPlace | null> => {
  const apiKey = getPlacesKey();
  if (!apiKey) return null;
  const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location',
    },
    body: JSON.stringify({
      textQuery: text,
      maxResultCount: 1,
      regionCode: 'IN',
    }),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as SearchTextResponse;
  const place = data.places?.[0];
  if (!place) return null;
  const lat = place.location?.latitude;
  const lng = place.location?.longitude;
  if (lat === undefined || lng === undefined) return null;
  return {
    label: place.formattedAddress ?? place.displayName?.text ?? text,
    lat,
    lng,
    placeId: place.id,
  };
};

export const autocompletePlaceText = async (input: string): Promise<PlaceSuggestion[]> => {
  const trimmed = input.trim();
  if (trimmed.length < 2) return [];
  const apiKey = getPlacesKey();
  if (!apiKey) return [];
  const response = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask':
        'suggestions.placePrediction.placeId,suggestions.placePrediction.text,suggestions.placePrediction.structuredFormat',
    },
    body: JSON.stringify({
      input: trimmed,
      includedRegionCodes: ['IN'],
    }),
  });
  if (!response.ok) return [];
  const data = (await response.json()) as AutocompleteResponse;
  return (data.suggestions ?? [])
    .map((item) => item.placePrediction)
    .filter((prediction): prediction is NonNullable<typeof prediction> =>
      Boolean(prediction?.placeId),
    )
    .map((prediction) => ({
      placeId: prediction.placeId!,
      label:
        prediction.text?.text ??
        [
          prediction.structuredFormat?.mainText?.text,
          prediction.structuredFormat?.secondaryText?.text,
        ]
          .filter(Boolean)
          .join(', '),
    }))
    .filter((item) => item.label.length > 0)
    .slice(0, 6);
};

export const resolvePlaceById = async (
  placeId: string,
  fallbackLabel: string,
): Promise<ResolvedPlace | null> => {
  const apiKey = getPlacesKey();
  if (!apiKey) return null;
  const response = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
    {
      method: 'GET',
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'id,displayName,formattedAddress,location',
      },
    },
  );
  if (!response.ok) return resolvePlaceText(fallbackLabel);
  const place = (await response.json()) as {
    id?: string;
    displayName?: { text?: string };
    formattedAddress?: string;
    location?: { latitude?: number; longitude?: number };
  };
  const lat = place.location?.latitude;
  const lng = place.location?.longitude;
  if (lat === undefined || lng === undefined) return resolvePlaceText(fallbackLabel);
  return {
    label: place.formattedAddress ?? place.displayName?.text ?? fallbackLabel,
    lat,
    lng,
    placeId: place.id ?? placeId,
  };
};
