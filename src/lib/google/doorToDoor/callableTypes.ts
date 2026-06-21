import type { PlaceSelection } from '@/types/doorToDoor';

export interface DoorToDoorCallablePlace {
  text?: string;
  placeId?: string;
  latLng?: { lat: number; lng: number };
}

export interface DoorToDoorCallableRequest {
  origin: DoorToDoorCallablePlace;
  destination: DoorToDoorCallablePlace;
  originLabel: string;
  destinationLabel: string;
  dateTime: string;
  maxWalkingDistanceMeters?: number;
}

import type { RouteErrorCategory } from '@shared/routeErrorCategories';

export interface DoorToDoorCallableResponse {
  plans: Array<Record<string, unknown>>;
  liveAvailable: boolean;
  requestId?: string;
  error?: string;
  errorCategory?: RouteErrorCategory;
}

export const toCallablePlace = (label: string, place?: PlaceSelection): DoorToDoorCallablePlace => {
  if (place?.lat !== undefined && place.lng !== undefined) {
    return { latLng: { lat: place.lat, lng: place.lng }, text: label };
  }
  if (place?.placeId) return { placeId: place.placeId, text: label };
  return { text: label };
};
