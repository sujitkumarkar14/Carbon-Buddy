"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DOOR_TO_DOOR_MODES = exports.ROUTES_FIELD_MASK = void 0;
exports.ROUTES_FIELD_MASK = [
    'routes.duration',
    'routes.distanceMeters',
    'routes.polyline.encodedPolyline',
    'routes.legs.steps.distanceMeters',
    'routes.legs.steps.staticDuration',
    'routes.legs.steps.travelMode',
    'routes.legs.steps.navigationInstruction',
    'routes.legs.steps.transitDetails',
].join(',');
exports.DOOR_TO_DOOR_MODES = ['TRANSIT', 'DRIVE', 'TWO_WHEELER', 'WALK', 'BICYCLE'];
