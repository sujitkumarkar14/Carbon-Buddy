import type { PlaceSelection } from '@/types/doorToDoor';

export const DEFAULT_MAP_CENTER = { lat: 12.9716, lng: 77.5946 };

export const samePlace = (a: PlaceSelection, b: PlaceSelection): boolean =>
  a.label.trim().toLowerCase() === b.label.trim().toLowerCase() &&
  a.lat === b.lat &&
  a.lng === b.lng;

export const coordsLabel = (lat: number, lng: number): string =>
  `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
