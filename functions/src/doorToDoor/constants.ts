export const ROUTES_FIELD_MASK = [
  'routes.duration',
  'routes.distanceMeters',
  'routes.polyline.encodedPolyline',
  'routes.legs.steps.distanceMeters',
  'routes.legs.steps.staticDuration',
  'routes.legs.steps.travelMode',
  'routes.legs.steps.navigationInstruction',
  'routes.legs.steps.transitDetails',
].join(',');

export const DOOR_TO_DOOR_MODES = ['TRANSIT', 'DRIVE', 'TWO_WHEELER', 'WALK', 'BICYCLE'] as const;
