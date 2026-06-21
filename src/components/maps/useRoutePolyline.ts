import { useEffect } from 'react';

export const useRoutePolyline = (
  mapInstance: React.RefObject<google.maps.Map | null>,
  routeLineRef: React.RefObject<google.maps.Polyline | null>,
  encodedPolyline: string | undefined,
  mapReady: boolean,
): void => {
  useEffect(() => {
    if (!window.google?.maps) return;
    if (!routeLineRef.current) {
      routeLineRef.current = new google.maps.Polyline({ strokeColor: '#16a34a', strokeWeight: 4 });
    }
    if (!encodedPolyline || !mapInstance.current || !window.google.maps.geometry?.encoding) {
      routeLineRef.current.setMap(null);
      return;
    }
    const path = google.maps.geometry.encoding.decodePath(encodedPolyline);
    routeLineRef.current.setPath(path);
    routeLineRef.current.setMap(mapInstance.current);
  }, [encodedPolyline, mapInstance, mapReady, routeLineRef]);
};
