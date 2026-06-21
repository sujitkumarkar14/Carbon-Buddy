"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyCityCoordinates = exports.lookupCityCoordinates = exports.normalizeCityKey = void 0;
/** Known city centroids for weather/AQI when only a city name is available. */
const CITY_COORDINATES = {
    bengaluru: { latitude: 12.9716, longitude: 77.5946, label: 'Bengaluru' },
    bangalore: { latitude: 12.9716, longitude: 77.5946, label: 'Bengaluru' },
    delhi: { latitude: 28.6139, longitude: 77.209, label: 'Delhi' },
    'new delhi': { latitude: 28.6139, longitude: 77.209, label: 'Delhi' },
    mumbai: { latitude: 19.076, longitude: 72.8777, label: 'Mumbai' },
    bombay: { latitude: 19.076, longitude: 72.8777, label: 'Mumbai' },
    chennai: { latitude: 13.0827, longitude: 80.2707, label: 'Chennai' },
    madras: { latitude: 13.0827, longitude: 80.2707, label: 'Chennai' },
    hyderabad: { latitude: 17.385, longitude: 78.4867, label: 'Hyderabad' },
    kolkata: { latitude: 22.5726, longitude: 88.3639, label: 'Kolkata' },
    calcutta: { latitude: 22.5726, longitude: 88.3639, label: 'Kolkata' },
    pune: { latitude: 18.5204, longitude: 73.8567, label: 'Pune' },
    gurgaon: { latitude: 28.4595, longitude: 77.0266, label: 'Gurgaon' },
    gurugram: { latitude: 28.4595, longitude: 77.0266, label: 'Gurgaon' },
    noida: { latitude: 28.5355, longitude: 77.391, label: 'Noida' },
    jaipur: { latitude: 26.9124, longitude: 75.7873, label: 'Jaipur' },
    ahmedabad: { latitude: 23.0225, longitude: 72.5714, label: 'Ahmedabad' },
    kochi: { latitude: 9.9312, longitude: 76.2673, label: 'Kochi' },
    cochin: { latitude: 9.9312, longitude: 76.2673, label: 'Kochi' },
    mysuru: { latitude: 12.2958, longitude: 76.6394, label: 'Mysuru' },
    mysore: { latitude: 12.2958, longitude: 76.6394, label: 'Mysuru' },
    seattle: { latitude: 47.6062, longitude: -122.3321, label: 'Seattle' },
};
const normalizeCityKey = (city) => city.trim().toLowerCase().replace(/\s+/g, ' ');
exports.normalizeCityKey = normalizeCityKey;
const lookupCityCoordinates = (city) => {
    const key = (0, exports.normalizeCityKey)(city);
    if (!key)
        return null;
    return CITY_COORDINATES[key] ?? null;
};
exports.lookupCityCoordinates = lookupCityCoordinates;
const applyCityCoordinates = (profile) => {
    const match = (0, exports.lookupCityCoordinates)(profile.city);
    if (!match)
        return profile;
    return {
        ...profile,
        city: match.label,
        latitude: match.latitude,
        longitude: match.longitude,
    };
};
exports.applyCityCoordinates = applyCityCoordinates;
