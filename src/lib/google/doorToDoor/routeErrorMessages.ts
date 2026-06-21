import type { RouteErrorCategory } from '@shared/routeErrorCategories';

const ROUTE_ERROR_MESSAGES: Record<RouteErrorCategory, string> = {
  AUTH_REQUIRED: 'Live route unavailable: sign-in is required. Showing fallback estimate.',
  APP_CHECK_FAILED: 'Live route unavailable: security check not ready. Showing fallback estimate.',
  ROUTES_KEY_MISSING:
    'Live route unavailable: route service is not configured. Showing fallback estimate.',
  ROUTES_API_DENIED: 'Live route unavailable: route API access denied. Showing fallback estimate.',
  ROUTES_NO_ROUTE: 'Live route unavailable: Google returned no route. Showing fallback estimate.',
  ROUTES_NO_TRANSIT:
    'Live route unavailable: Google returned no transit route. Showing fallback estimate.',
  ROUTES_QUOTA:
    'Live route unavailable: route quota or API config issue. Showing fallback estimate.',
  ROUTES_INVALID_REQUEST:
    'Live route unavailable: invalid route request. Showing fallback estimate.',
  ROUTES_UNKNOWN: 'Live route unavailable: route service error. Showing fallback estimate.',
};

export const routeErrorUserMessage = (category?: RouteErrorCategory): string => {
  if (!category) return ROUTE_ERROR_MESSAGES.ROUTES_UNKNOWN;
  return ROUTE_ERROR_MESSAGES[category];
};

export const mapCallableCodeToRouteCategory = (code?: string): RouteErrorCategory | undefined => {
  if (code === 'functions/unauthenticated') return 'AUTH_REQUIRED';
  if (code === 'functions/failed-precondition') return 'APP_CHECK_FAILED';
  if (code === 'functions/resource-exhausted') return 'ROUTES_QUOTA';
  if (code === 'functions/invalid-argument') return 'ROUTES_INVALID_REQUEST';
  return undefined;
};
