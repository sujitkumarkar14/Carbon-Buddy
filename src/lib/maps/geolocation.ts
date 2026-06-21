export type GeolocationStatus = 'idle' | 'loading' | 'denied' | 'unavailable' | 'success' | 'error';

export interface GeolocationResult {
  lat: number;
  lng: number;
  accuracyMeters: number;
}

export const requestHighAccuracyLocation = (): Promise<GeolocationResult> =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('unavailable'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracyMeters: Math.round(position.coords.accuracy),
        }),
      (error) => {
        if (error.code === error.PERMISSION_DENIED) reject(new Error('denied'));
        else reject(new Error('unavailable'));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  });

export const geolocationStatusMessage = (status: GeolocationStatus): string => {
  if (status === 'denied')
    return 'Location permission denied. Search for your origin or place the pin manually.';
  if (status === 'unavailable' || status === 'error') {
    return 'Current location is unavailable on this device/browser. Search or pick on map.';
  }
  return '';
};
