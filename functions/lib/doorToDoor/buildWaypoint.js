"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildWaypoint = void 0;
const buildWaypoint = (place) => {
    if (place.latLng) {
        return { location: { latLng: { latitude: place.latLng.lat, longitude: place.latLng.lng } } };
    }
    if (place.placeId)
        return { placeId: place.placeId };
    if (place.text)
        return { address: place.text };
    return {};
};
exports.buildWaypoint = buildWaypoint;
