import type { DoorToDoorRequest } from './validators';

export interface RouteWaypoint {
  address?: string;
  placeId?: string;
  location?: { latLng: { latitude: number; longitude: number } };
}

export const buildWaypoint = (place: DoorToDoorRequest['origin']): RouteWaypoint => {
  if (place.latLng) {
    return { location: { latLng: { latitude: place.latLng.lat, longitude: place.latLng.lng } } };
  }
  if (place.placeId) return { placeId: place.placeId };
  if (place.text) return { address: place.text };
  return {};
};
