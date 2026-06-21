import { describe, expect, it } from 'vitest';
import { isRouteErrorCategory, ROUTE_ERROR_CATEGORIES } from '@shared/routeErrorCategories';

describe('routeErrorCategories', () => {
  it('lists stable server error categories', () => {
    expect(ROUTE_ERROR_CATEGORIES).toContain('ROUTES_NO_TRANSIT');
    expect(ROUTE_ERROR_CATEGORIES).toContain('AUTH_REQUIRED');
  });

  it('narrows unknown strings safely', () => {
    expect(isRouteErrorCategory('ROUTES_QUOTA')).toBe(true);
    expect(isRouteErrorCategory('NOT_A_REAL_CATEGORY')).toBe(false);
  });
});
