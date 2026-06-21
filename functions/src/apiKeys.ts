export const getRoutesKey = (): string => process.env.GOOGLE_ROUTES_API_KEY ?? '';
export const getPlacesKey = (): string => process.env.GOOGLE_PLACES_API_KEY ?? '';
export const getAqiKey = (): string => process.env.GOOGLE_AIR_QUALITY_API_KEY ?? '';

export const hasLiveMapsKeys = (): boolean =>
  Boolean(getRoutesKey() && getPlacesKey() && getAqiKey());
