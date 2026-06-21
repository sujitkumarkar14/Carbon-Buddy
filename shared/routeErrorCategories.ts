export const ROUTE_ERROR_CATEGORIES = [
  'AUTH_REQUIRED',
  'APP_CHECK_FAILED',
  'ROUTES_KEY_MISSING',
  'ROUTES_API_DENIED',
  'ROUTES_NO_ROUTE',
  'ROUTES_NO_TRANSIT',
  'ROUTES_QUOTA',
  'ROUTES_INVALID_REQUEST',
  'ROUTES_UNKNOWN',
] as const;

export type RouteErrorCategory = (typeof ROUTE_ERROR_CATEGORIES)[number];

export const isRouteErrorCategory = (value: string): value is RouteErrorCategory =>
  (ROUTE_ERROR_CATEGORIES as readonly string[]).includes(value);
