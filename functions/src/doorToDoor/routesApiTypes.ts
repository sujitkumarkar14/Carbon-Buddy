export interface RoutesApiResponse {
  routes?: Array<{
    duration?: string;
    distanceMeters?: number;
    polyline?: { encodedPolyline?: string };
    legs?: Array<{ steps?: Array<Record<string, unknown>> }>;
  }>;
}
