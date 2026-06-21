import { getPlacesKey } from './apiKeys';

interface PlaceResult {
  places?: Array<{ displayName?: { text?: string }; formattedAddress?: string }>;
}

export const fetchNearbyTransitLive = async (
  lat: number,
  lon: number,
): Promise<{ places: string[]; isDemo: boolean }> => {
  const apiKey = getPlacesKey();
  const response = await fetch('https://places.googleapis.com/v1/places:searchNearby', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.displayName,places.formattedAddress',
    },
    body: JSON.stringify({
      includedTypes: ['transit_station', 'bus_stop', 'subway_station'],
      maxResultCount: 5,
      locationRestriction: {
        circle: { center: { latitude: lat, longitude: lon }, radius: 2000 },
      },
    }),
  });
  if (!response.ok) throw new Error(`Places API error: ${response.status}`);
  const data = (await response.json()) as PlaceResult;
  const places = (data.places ?? []).map(
    (place) => place.displayName?.text ?? place.formattedAddress ?? 'Transit stop',
  );
  return { places, isDemo: false };
};
