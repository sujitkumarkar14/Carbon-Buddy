"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isRouteErrorCategory = exports.ROUTE_ERROR_CATEGORIES = void 0;
exports.ROUTE_ERROR_CATEGORIES = [
    'AUTH_REQUIRED',
    'APP_CHECK_FAILED',
    'ROUTES_KEY_MISSING',
    'ROUTES_API_DENIED',
    'ROUTES_NO_ROUTE',
    'ROUTES_NO_TRANSIT',
    'ROUTES_QUOTA',
    'ROUTES_INVALID_REQUEST',
    'ROUTES_UNKNOWN',
];
const isRouteErrorCategory = (value) => exports.ROUTE_ERROR_CATEGORIES.includes(value);
exports.isRouteErrorCategory = isRouteErrorCategory;
