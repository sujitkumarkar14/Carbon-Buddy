import { applyCityCoordinates } from '@shared/cityCoordinates';
import type { CarbonProfile } from '@/types';

export const withResolvedCityCoordinates = (profile: CarbonProfile): CarbonProfile =>
  applyCityCoordinates(profile);

export const withDeviceCoordinates = (
  profile: CarbonProfile,
  lat: number,
  lng: number,
  label = 'Current location',
): CarbonProfile => ({
  ...profile,
  city: label,
  latitude: lat,
  longitude: lng,
});
