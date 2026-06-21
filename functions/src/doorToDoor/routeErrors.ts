import type { RouteErrorCategory } from '../shared/routeErrorCategories';

export const mapRoutesHttpStatus = (status: number): RouteErrorCategory => {
  if (status === 401 || status === 403) return 'ROUTES_API_DENIED';
  if (status === 429) return 'ROUTES_QUOTA';
  if (status === 400) return 'ROUTES_INVALID_REQUEST';
  return 'ROUTES_UNKNOWN';
};

export const mapRoutesFailure = (
  status: number,
  travelMode: string,
  hasRoute: boolean,
): RouteErrorCategory => {
  if (!hasRoute && travelMode === 'TRANSIT') return 'ROUTES_NO_TRANSIT';
  if (!hasRoute) return 'ROUTES_NO_ROUTE';
  return mapRoutesHttpStatus(status);
};
