"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapRoutesFailure = exports.mapRoutesHttpStatus = void 0;
const mapRoutesHttpStatus = (status) => {
    if (status === 401 || status === 403)
        return 'ROUTES_API_DENIED';
    if (status === 429)
        return 'ROUTES_QUOTA';
    if (status === 400)
        return 'ROUTES_INVALID_REQUEST';
    return 'ROUTES_UNKNOWN';
};
exports.mapRoutesHttpStatus = mapRoutesHttpStatus;
const mapRoutesFailure = (status, travelMode, hasRoute) => {
    if (!hasRoute && travelMode === 'TRANSIT')
        return 'ROUTES_NO_TRANSIT';
    if (!hasRoute)
        return 'ROUTES_NO_ROUTE';
    return (0, exports.mapRoutesHttpStatus)(status);
};
exports.mapRoutesFailure = mapRoutesFailure;
